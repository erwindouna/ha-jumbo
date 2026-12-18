"""Tests for the Jumbo calendar."""

from datetime import timedelta
from decimal import Decimal
from typing import Any
from unittest.mock import MagicMock, patch

from aiojumbo import (
    FulfilmentType,
    JumboConnectionError,
    Money,
    Order,
    OrderItem,
    OrderPage,
    OrderReservation,
    OrderStatus,
    OrderStatusCategory,
    OrderSummary,
)
from freezegun.api import FrozenDateTimeFactory
from homeassistant.components.calendar import DOMAIN as CALENDAR_DOMAIN
from homeassistant.const import ATTR_ENTITY_ID, STATE_OFF, STATE_ON, Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    snapshot_platform,
)
from syrupy.assertion import SnapshotAssertion

from . import setup_integration

CALENDAR = "calendar.jumbo_deliveries"
PROCESSING_ORDER_ID = "1234560"
OPEN_ORDER_ID = "1234567"

pytestmark = [
    pytest.mark.freeze_time("2026-12-18 12:00:00+00:00"),
    pytest.mark.usefixtures("mock_jumbo"),
]


def _order(
    order_id: str,
    day: str,
    status: OrderStatus = OrderStatus.COMPLETED,
    fulfilment_type: FulfilmentType = FulfilmentType.HOME_DELIVERY,
) -> OrderSummary:
    return OrderSummary(
        order_id=order_id,
        delivery_date=f"{day}T00:00:00.000Z",
        reservation=OrderReservation(
            start_date_time=f"{day}T17:00:00.000Z",
            end_date_time=f"{day}T18:00:00.000Z",
        ),
        fulfilment_type=fulfilment_type,
        status=status,
        total_to_pay=Money(amount=Decimal("42.50"), currency="EUR"),
    )


CLOSED_ORDERS = [
    _order("1234550", "2026-12-15", fulfilment_type=FulfilmentType.COLLECTION),
    _order("1234540", "2026-12-12", OrderStatus.CANCELLED),
    _order("1234530", "2026-12-08"),
    _order("1234520", "2026-12-04", OrderStatus.REJECTED),
    _order("1234510", "2026-12-01"),
    _order("1234500", "2026-11-24"),
    _order("1234490", "2026-11-10"),
]


def _get_orders(
    orders: dict[OrderStatusCategory, OrderPage], closed: list[OrderSummary]
) -> Any:
    async def get_orders(
        status_category: OrderStatusCategory, *, offset: int = 0, limit: int = 5
    ) -> OrderPage:
        if status_category is not OrderStatusCategory.CLOSED:
            return orders[status_category]
        page = closed[offset : offset + limit]
        return OrderPage(orders=page, has_next=offset + limit < len(closed))

    return get_orders


@pytest.fixture
def mock_closed_orders(
    mock_jumbo: MagicMock, orders: dict[OrderStatusCategory, OrderPage]
) -> MagicMock:
    """Return more closed orders than the coordinator fetches, a page at a time."""
    mock_jumbo.get_orders.side_effect = _get_orders(orders, CLOSED_ORDERS)
    mock_jumbo.get_order.side_effect = lambda order_id: Order(
        order_id=order_id,
        items=[OrderItem(sku="305425PAK"), OrderItem(sku="498518PAK")],
    )
    return mock_jumbo


async def _get_events(hass: HomeAssistant, start: str, end: str) -> list[Any]:
    response = await hass.services.async_call(
        CALENDAR_DOMAIN,
        "get_events",
        {"start_date_time": start, "end_date_time": end},
        target={ATTR_ENTITY_ID: CALENDAR},
        blocking=True,
        return_response=True,
    )
    return response[CALENDAR]["events"]


async def _poll_orders(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.tick(timedelta(minutes=30))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_calendar(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    entity_registry: er.EntityRegistry,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the calendar, which shows the next delivery."""
    with patch("custom_components.jumbo.PLATFORMS", [Platform.CALENDAR]):
        await setup_integration(hass, mock_config_entry)

    await snapshot_platform(hass, entity_registry, snapshot, mock_config_entry.entry_id)


async def test_calendar_on_during_delivery(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that the calendar is on during the delivery slot and moves on after."""
    await setup_integration(hass, mock_config_entry)
    assert hass.states.get(CALENDAR).state == STATE_OFF

    freezer.move_to("2026-12-18 17:30:00+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    state = hass.states.get(CALENDAR)
    assert state.state == STATE_ON
    assert state.attributes["message"] == "Jumbo delivery"

    freezer.move_to("2026-12-18 18:30:00+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    state = hass.states.get(CALENDAR)
    assert state.state == STATE_OFF
    assert state.attributes["start_time"] == "2026-12-20 09:00:00"


async def test_no_next_delivery(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    orders: dict[OrderStatusCategory, OrderPage],
) -> None:
    """Test the calendar without an order to come."""
    orders[OrderStatusCategory.OPEN] = OrderPage()
    orders[OrderStatusCategory.PROCESSING] = OrderPage()
    orders[OrderStatusCategory.CLOSED] = OrderPage()
    await setup_integration(hass, mock_config_entry)

    state = hass.states.get(CALENDAR)
    assert state.state == STATE_OFF
    assert "message" not in state.attributes


@pytest.mark.usefixtures("mock_closed_orders")
async def test_get_events(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the deliveries of a period, without cancelled or rejected orders."""
    await setup_integration(hass, mock_config_entry)

    assert (
        await _get_events(hass, "2026-12-01 00:00:00", "2027-01-01 00:00:00")
        == snapshot
    )


async def test_get_events_loads_history(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_closed_orders: MagicMock,
) -> None:
    """Test that older closed orders are loaded once, a page at a time."""
    with patch("custom_components.jumbo.calendar.HISTORY_PAGE_SIZE", 3):
        await setup_integration(hass, mock_config_entry)
        mock_closed_orders.get_orders.reset_mock()

        events = await _get_events(hass, "2026-11-01 00:00:00", "2026-11-30 00:00:00")
        assert [event["start"] for event in events] == [
            "2026-11-10T09:00:00-08:00",
            "2026-11-24T09:00:00-08:00",
        ]
        assert [
            call.kwargs["offset"]
            for call in mock_closed_orders.get_orders.call_args_list
        ] == [0, 3, 6]

        await _get_events(hass, "2026-10-01 00:00:00", "2026-10-31 00:00:00")
        assert mock_closed_orders.get_orders.call_count == 3


async def test_get_events_stops_at_start(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_closed_orders: MagicMock,
) -> None:
    """Test that closed orders are only loaded back to the start of the period."""
    with patch("custom_components.jumbo.calendar.HISTORY_PAGE_SIZE", 3):
        await setup_integration(hass, mock_config_entry)
        mock_closed_orders.get_orders.reset_mock()

        await _get_events(hass, "2026-11-25 00:00:00", "2026-11-30 00:00:00")
        assert mock_closed_orders.get_orders.call_count == 2

        await _get_events(hass, "2026-11-25 00:00:00", "2026-11-30 00:00:00")
        assert mock_closed_orders.get_orders.call_count == 2


async def test_get_events_without_more_history(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that no history is loaded when the coordinator has all closed orders."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_orders.reset_mock()

    await _get_events(hass, "2026-01-01 00:00:00", "2026-11-30 00:00:00")

    mock_jumbo.get_orders.assert_not_called()


async def test_get_events_history_error(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_closed_orders: MagicMock,
) -> None:
    """Test a translated error when older orders cannot be loaded."""
    await setup_integration(hass, mock_config_entry)
    mock_closed_orders.get_orders.side_effect = JumboConnectionError

    with pytest.raises(HomeAssistantError) as err:
        await _get_events(hass, "2026-11-01 00:00:00", "2026-11-30 00:00:00")
    assert err.value.translation_key == "cannot_connect"


async def test_line_counts_cached(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_closed_orders: MagicMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that products of closed orders are loaded once, others per update."""
    await setup_integration(hass, mock_config_entry)
    # The coordinator loads the last completed order for its missing products
    mock_closed_orders.get_order.reset_mock()

    await _get_events(hass, "2026-12-15 00:00:00", "2026-12-21 00:00:00")
    loaded = [call.args[0] for call in mock_closed_orders.get_order.call_args_list]
    assert sorted(loaded) == ["1234550", PROCESSING_ORDER_ID, OPEN_ORDER_ID]

    await _get_events(hass, "2026-12-15 00:00:00", "2026-12-21 00:00:00")
    assert mock_closed_orders.get_order.call_count == 3

    await _poll_orders(hass, freezer)
    mock_closed_orders.get_order.reset_mock()
    events = await _get_events(hass, "2026-12-15 00:00:00", "2026-12-21 00:00:00")
    loaded = [call.args[0] for call in mock_closed_orders.get_order.call_args_list]
    assert sorted(loaded) == [PROCESSING_ORDER_ID, OPEN_ORDER_ID]
    assert all("Products: 2" in event["description"] for event in events)


async def test_line_count_unavailable(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    orders: dict[OrderStatusCategory, OrderPage],
    mock_jumbo: MagicMock,
) -> None:
    """Test that events are shown without products when an order cannot be loaded."""
    orders[OrderStatusCategory.CLOSED] = OrderPage()
    mock_jumbo.get_order.side_effect = [None, JumboConnectionError]
    await setup_integration(hass, mock_config_entry)

    events = await _get_events(hass, "2026-12-18 00:00:00", "2026-12-21 00:00:00")

    assert len(events) == 2
    assert not any("Products" in event["description"] for event in events)


async def test_order_without_slot(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    orders: dict[OrderStatusCategory, OrderPage],
    mock_jumbo: MagicMock,
) -> None:
    """Test an all-day event without a slot, and no event without any date."""
    mock_jumbo.get_order.return_value = None
    orders[OrderStatusCategory.CLOSED] = OrderPage()
    order = orders[OrderStatusCategory.OPEN].orders[0]
    order.reservation = None
    orders[OrderStatusCategory.OPEN].orders.append(
        OrderSummary(order_id="1234599", status=OrderStatus.OPEN)
    )
    await setup_integration(hass, mock_config_entry)

    events = await _get_events(hass, "2026-12-19 00:00:00", "2026-12-22 00:00:00")

    assert [(event["start"], event["end"]) for event in events] == [
        ("2026-12-20", "2026-12-21")
    ]
