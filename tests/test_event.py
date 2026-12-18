"""Tests for the Jumbo events."""

from datetime import timedelta
from unittest.mock import MagicMock, patch

from aiojumbo import (
    FulfilmentType,
    Order,
    OrderPage,
    OrderStatus,
    OrderStatusCategory,
    OrderSummary,
)
from freezegun.api import FrozenDateTimeFactory
from homeassistant.const import STATE_UNKNOWN, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    snapshot_platform,
)
from syrupy.assertion import SnapshotAssertion

from . import load_fixture, setup_integration

ORDER_EVENT = "event.jumbo_order"
PROCESSING_ORDER_ID = "1234560"

pytestmark = [
    pytest.mark.freeze_time("2026-12-18 12:00:00+00:00"),
    pytest.mark.usefixtures("mock_jumbo"),
]


async def _poll_orders(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.tick(timedelta(minutes=30))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_event(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    entity_registry: er.EntityRegistry,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the order event, which does not fire for the orders found at setup."""
    with patch("custom_components.jumbo.PLATFORMS", [Platform.EVENT]):
        await setup_integration(hass, mock_config_entry)

    await snapshot_platform(hass, entity_registry, snapshot, mock_config_entry.entry_id)


@pytest.mark.parametrize(
    ("status", "fulfilment_type", "event_type"),
    [
        pytest.param(
            OrderStatus.ALLOCATED_TO_VAN,
            FulfilmentType.HOME_DELIVERY,
            "processing",
            id="processing",
        ),
        pytest.param(
            OrderStatus.READY_FOR_DELIVERY,
            FulfilmentType.COLLECTION,
            "ready_for_collection",
            id="ready_for_collection",
        ),
        pytest.param(
            OrderStatus.COMPLETED,
            FulfilmentType.HOME_DELIVERY,
            "delivered",
            id="delivered",
        ),
        pytest.param(
            OrderStatus.COMPLETED,
            FulfilmentType.COLLECTION,
            "collected",
            id="collected",
        ),
        pytest.param(
            OrderStatus.CANCELLED,
            FulfilmentType.HOME_DELIVERY,
            "cancelled",
            id="cancelled",
        ),
        pytest.param(
            OrderStatus.REJECTED,
            FulfilmentType.HOME_DELIVERY,
            "not_delivered",
            id="not_delivered",
        ),
        pytest.param(
            OrderStatus.UNCOLLECTED,
            FulfilmentType.COLLECTION,
            "not_collected",
            id="not_collected",
        ),
    ],
)
async def test_event_on_stage_change(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    orders: dict[OrderStatusCategory, OrderPage],
    freezer: FrozenDateTimeFactory,
    status: OrderStatus,
    fulfilment_type: FulfilmentType,
    event_type: str,
) -> None:
    """Test that the event fires when an order moves to another stage."""
    await setup_integration(hass, mock_config_entry)
    order = orders[OrderStatusCategory.PROCESSING].orders[0]
    order.status = status
    order.fulfilment_type = fulfilment_type

    await _poll_orders(hass, freezer)

    state = hass.states.get(ORDER_EVENT)
    assert state.state == "2026-12-18T12:30:00.000+00:00"
    assert state.attributes["event_type"] == event_type
    assert state.attributes["order_id"] == PROCESSING_ORDER_ID
    assert state.attributes["status"] == status.lower()


@pytest.mark.parametrize(
    "status",
    [
        pytest.param(OrderStatus.WAITING_CUSTOMER, id="same_stage"),
        pytest.param(OrderStatus.UNKNOWN, id="unknown"),
    ],
)
async def test_no_event_within_stage(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    orders: dict[OrderStatusCategory, OrderPage],
    freezer: FrozenDateTimeFactory,
    status: OrderStatus,
) -> None:
    """Test that the event does not fire for a status in the same or no stage."""
    await setup_integration(hass, mock_config_entry)
    orders[OrderStatusCategory.PROCESSING].orders[0].status = status

    await _poll_orders(hass, freezer)

    assert hass.states.get(ORDER_EVENT).state == STATE_UNKNOWN


async def test_event_for_new_order(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    orders: dict[OrderStatusCategory, OrderPage],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that the event fires for an order that is placed."""
    await setup_integration(hass, mock_config_entry)
    orders[OrderStatusCategory.OPEN].orders.append(
        OrderSummary(order_id="1234599", status=OrderStatus.OPEN)
    )

    await _poll_orders(hass, freezer)

    state = hass.states.get(ORDER_EVENT)
    assert state.attributes["event_type"] == "open"
    assert state.attributes["order_id"] == "1234599"


async def test_event_fires_once_per_stage(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    orders: dict[OrderStatusCategory, OrderPage],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that the event fires once when an order stays in its new stage."""
    await setup_integration(hass, mock_config_entry)
    orders[OrderStatusCategory.PROCESSING].orders[0].status = OrderStatus.COMPLETED
    await _poll_orders(hass, freezer)
    fired = hass.states.get(ORDER_EVENT).state

    await _poll_orders(hass, freezer)

    assert hass.states.get(ORDER_EVENT).state == fired


async def test_delivered_event_lists_missing_products(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
    freezer: FrozenDateTimeFactory,
    snapshot: SnapshotAssertion,
) -> None:
    """Test that the delivered event lists what was missing, fetched once."""
    await setup_integration(hass, mock_config_entry)
    order = orders[OrderStatusCategory.PROCESSING].orders.pop()
    order.status = OrderStatus.COMPLETED
    orders[OrderStatusCategory.CLOSED].orders.insert(0, order)
    mock_jumbo.get_order.return_value = Order.from_dict(
        {**load_fixture("order.json"), "orderId": PROCESSING_ORDER_ID}
    )
    mock_jumbo.get_order.reset_mock()

    await _poll_orders(hass, freezer)
    await _poll_orders(hass, freezer)

    state = hass.states.get(ORDER_EVENT)
    assert state.attributes["event_type"] == "delivered"
    assert {
        key: state.attributes[key]
        for key in ("order_id", "missing_products", "substituted_products")
    } == snapshot
    mock_jumbo.get_order.assert_awaited_once_with(PROCESSING_ORDER_ID)
