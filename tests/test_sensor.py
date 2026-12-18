"""Tests for the Jumbo sensors."""

from dataclasses import replace
from datetime import timedelta
from unittest.mock import MagicMock, patch

from aiojumbo import (
    EtaState,
    JumboAuthenticationError,
    JumboConnectionError,
    JumboResponseError,
    OrderEta,
    OrderPage,
    OrderReservation,
    OrderStatus,
    OrderStatusCategory,
)
from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import SOURCE_REAUTH
from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    snapshot_platform,
)
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import DOMAIN

from . import setup_integration

SLOT = OrderReservation(
    start_date_time="2026-12-18T17:00:00.000Z",
    end_date_time="2026-12-18T18:00:00.000Z",
)
ORDER_SENSORS = [
    "sensor.jumbo_order_changeable_until",
    "sensor.jumbo_next_order_status",
    "sensor.jumbo_next_order_delivery_start",
    "sensor.jumbo_next_order_delivery_end",
    "sensor.jumbo_next_order_total",
    "sensor.jumbo_next_order_expected_arrival_from",
    "sensor.jumbo_next_order_expected_arrival_until",
    "sensor.jumbo_next_order_stops_ahead",
    "sensor.jumbo_last_order_date",
    "sensor.jumbo_last_order_total",
    "sensor.jumbo_missing_products_last_order",
]


@pytest.mark.freeze_time("2026-12-17 12:00:00+00:00")
@pytest.mark.usefixtures("mock_jumbo")
async def test_sensors(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    entity_registry: er.EntityRegistry,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the sensors with an order on its way."""
    with patch("custom_components.jumbo.PLATFORMS", [Platform.SENSOR]):
        await setup_integration(hass, mock_config_entry)

    await snapshot_platform(hass, entity_registry, snapshot, mock_config_entry.entry_id)


async def test_sensors_open_order(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
) -> None:
    """Test that an order that can still be changed is the next order."""
    orders[OrderStatusCategory.PROCESSING] = OrderPage()

    await setup_integration(hass, mock_config_entry)

    assert hass.states.get("sensor.jumbo_next_order_status").state == "open"
    assert hass.states.get("sensor.jumbo_next_order_total").state == "54.31"
    assert (
        hass.states.get("sensor.jumbo_next_order_expected_arrival_from").state
        == STATE_UNKNOWN
    )
    mock_jumbo.get_order_eta.assert_not_awaited()


async def test_sensors_earliest_processing_order(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
) -> None:
    """Test that the processing order delivered first is the next order."""
    earliest = orders[OrderStatusCategory.PROCESSING].orders[0]
    later = replace(
        earliest,
        order_id=1234561,
        total_to_pay=replace(earliest.total_to_pay, amount="12.34"),
    )
    orders[OrderStatusCategory.PROCESSING] = OrderPage(
        orders=[later, earliest], total_count=2
    )

    await setup_integration(hass, mock_config_entry)

    assert hass.states.get("sensor.jumbo_next_order_total").state == "87.45"
    mock_jumbo.get_order_eta.assert_awaited_once_with(earliest.order_id)


@pytest.mark.parametrize("entity_id", ORDER_SENSORS)
async def test_sensors_without_orders(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
    entity_id: str,
) -> None:
    """Test the order sensors when there are no orders."""
    orders.update(dict.fromkeys(OrderStatusCategory, OrderPage()))

    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(entity_id).state == STATE_UNKNOWN


@pytest.mark.parametrize(
    ("empty_categories", "status", "eta", "reservation", "now", "interval"),
    [
        pytest.param(
            [],
            OrderStatus.READY_FOR_DELIVERY,
            None,
            SLOT,
            "2026-12-18 12:00:00+00:00",
            timedelta(minutes=1),
            id="out_for_delivery",
        ),
        pytest.param(
            [],
            OrderStatus.PLACED,
            OrderEta(state=EtaState.ALMOST_THERE),
            SLOT,
            "2026-12-18 12:00:00+00:00",
            timedelta(minutes=1),
            id="almost_there",
        ),
        pytest.param(
            [],
            OrderStatus.PLACED,
            None,
            SLOT,
            "2026-12-18 17:10:00+00:00",
            timedelta(minutes=1),
            id="delivery_slot",
        ),
        pytest.param(
            [],
            OrderStatus.PLACED,
            OrderEta(state=EtaState.PLANNED),
            SLOT,
            "2026-12-18 12:00:00+00:00",
            timedelta(minutes=5),
            id="processing",
        ),
        pytest.param(
            [],
            OrderStatus.PLACED,
            None,
            None,
            "2026-12-18 17:10:00+00:00",
            timedelta(minutes=5),
            id="processing_without_slot",
        ),
        pytest.param(
            [OrderStatusCategory.PROCESSING],
            OrderStatus.PLACED,
            None,
            SLOT,
            "2026-12-18 12:00:00+00:00",
            timedelta(minutes=15),
            id="open",
        ),
        pytest.param(
            [OrderStatusCategory.PROCESSING, OrderStatusCategory.OPEN],
            OrderStatus.PLACED,
            None,
            SLOT,
            "2026-12-18 12:00:00+00:00",
            timedelta(minutes=30),
            id="no_order",
        ),
    ],
)
async def test_orders_update_interval(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
    freezer: FrozenDateTimeFactory,
    empty_categories: list[OrderStatusCategory],
    status: OrderStatus,
    eta: OrderEta | None,
    reservation: OrderReservation | None,
    now: str,
    interval: timedelta,
) -> None:
    """Test that the orders are read more often while an order is coming."""
    freezer.move_to(now)
    order = orders[OrderStatusCategory.PROCESSING].orders[0]
    order.status = status
    order.reservation = reservation
    orders.update(dict.fromkeys(empty_categories, OrderPage()))
    mock_jumbo.get_order_eta.return_value = eta
    await setup_integration(hass, mock_config_entry)
    # The first refresh ran with the default interval, the next one with the new one
    freezer.tick(timedelta(minutes=30))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    mock_jumbo.get_orders.reset_mock()

    freezer.tick(interval - timedelta(seconds=30))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    mock_jumbo.get_orders.assert_not_awaited()

    freezer.tick(timedelta(seconds=30))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    mock_jumbo.get_orders.assert_awaited()


@pytest.mark.parametrize(
    "side_effect",
    [
        pytest.param(JumboConnectionError, id="connection"),
        pytest.param(JumboResponseError("Unexpected"), id="response"),
    ],
)
async def test_update_failure_and_recovery(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    freezer: FrozenDateTimeFactory,
    side_effect: type[Exception] | Exception,
) -> None:
    """Test that the sensors become unavailable on an error and come back."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_basket.side_effect = side_effect

    freezer.tick(timedelta(minutes=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass.states.get("sensor.jumbo_basket_total").state == STATE_UNAVAILABLE
    assert (
        hass.states.get("sensor.jumbo_next_order_status").state == "ready_for_delivery"
    )

    mock_jumbo.get_basket.side_effect = None
    freezer.tick(timedelta(minutes=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass.states.get("sensor.jumbo_basket_total").state == "10.69"


async def test_update_authentication_error_starts_reauth(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that a rejected login during an update asks the user to log in again."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_basket.side_effect = JumboAuthenticationError

    freezer.tick(timedelta(minutes=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass.states.get("sensor.jumbo_basket_total").state == STATE_UNAVAILABLE
    flows = hass.config_entries.flow.async_progress_by_handler(DOMAIN)
    assert [flow["context"]["source"] for flow in flows] == [SOURCE_REAUTH]


@pytest.mark.parametrize(
    ("status", "get_order_calls"),
    [
        pytest.param(OrderStatus.UNCOLLECTED, 0, id="not_completed"),
        # The running-out prediction reads the completed order too
        pytest.param(OrderStatus.COMPLETED, 2, id="order_not_found"),
    ],
)
async def test_missing_products_unknown(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
    status: OrderStatus,
    get_order_calls: int,
) -> None:
    """Test the missing products sensor without the products of a completed order."""
    orders[OrderStatusCategory.CLOSED].orders[-1].status = status
    mock_jumbo.get_order.return_value = None

    await setup_integration(hass, mock_config_entry)

    state = hass.states.get("sensor.jumbo_missing_products_last_order")
    assert state.state == STATE_UNKNOWN
    assert "missing_products" not in state.attributes
    assert mock_jumbo.get_order.await_count == get_order_calls
