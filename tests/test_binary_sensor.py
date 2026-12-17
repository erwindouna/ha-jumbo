"""Tests for the Jumbo binary sensors."""

from datetime import timedelta
from unittest.mock import MagicMock, patch

from aiojumbo import (
    Basket,
    OrderPage,
    OrderReservation,
    OrderStatus,
    OrderStatusCategory,
)
from freezegun.api import FrozenDateTimeFactory
from homeassistant.const import STATE_OFF, STATE_ON, STATE_UNKNOWN, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    snapshot_platform,
)
from syrupy.assertion import SnapshotAssertion

from . import setup_integration

ORDER_EDITABLE = "binary_sensor.jumbo_order_changeable"


@pytest.mark.freeze_time("2026-12-18 12:00:00+00:00")
@pytest.mark.usefixtures("mock_jumbo")
async def test_binary_sensors(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    entity_registry: er.EntityRegistry,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the binary sensors."""
    with patch("custom_components.jumbo.PLATFORMS", [Platform.BINARY_SENSOR]):
        await setup_integration(hass, mock_config_entry)

    await snapshot_platform(hass, entity_registry, snapshot, mock_config_entry.entry_id)


async def test_basket_without_calculation(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test a basket Jumbo sends without a calculation."""
    mock_jumbo.get_basket.return_value = Basket(id="basket-1")

    await setup_integration(hass, mock_config_entry)

    assert (
        hass.states.get("binary_sensor.jumbo_minimum_order_amount_reached").state
        == STATE_UNKNOWN
    )
    assert hass.states.get("sensor.jumbo_basket_total").state == STATE_UNKNOWN
    assert hass.states.get("sensor.jumbo_basket_products").state == "0"


@pytest.mark.usefixtures("mock_jumbo")
async def test_order_editable_until_cutoff(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    orders: dict[OrderStatusCategory, OrderPage],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that the order is no longer changeable at the cutoff, between updates."""
    orders[OrderStatusCategory.PROCESSING] = OrderPage()
    freezer.move_to("2026-12-19 21:58:00+00:00")
    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(ORDER_EDITABLE).state == STATE_ON

    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass.states.get(ORDER_EDITABLE).state == STATE_OFF


@pytest.mark.freeze_time("2026-12-18 12:00:00+00:00")
@pytest.mark.parametrize(
    ("status", "reservation"),
    [
        pytest.param(
            OrderStatus.PLACED,
            OrderReservation(cutoff_date_time="2026-12-19T22:00:00.000Z"),
            id="placed",
        ),
        pytest.param(OrderStatus.OPEN, OrderReservation(), id="no_cutoff"),
        pytest.param(
            OrderStatus.OPEN,
            OrderReservation(cutoff_date_time="2026-12-18T11:00:00.000Z"),
            id="cutoff_passed",
        ),
    ],
)
@pytest.mark.usefixtures("mock_jumbo")
async def test_order_not_editable(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    orders: dict[OrderStatusCategory, OrderPage],
    status: OrderStatus,
    reservation: OrderReservation,
) -> None:
    """Test an open order that can no longer be changed."""
    order = orders[OrderStatusCategory.OPEN].orders[0]
    order.status = status
    order.reservation = reservation

    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(ORDER_EDITABLE).state == STATE_OFF


@pytest.mark.freeze_time("2026-12-18 12:00:00+00:00")
@pytest.mark.usefixtures("mock_jumbo")
async def test_order_editable_follows_updates(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    orders: dict[OrderStatusCategory, OrderPage],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that the sensor follows a new open order and its cutoff."""
    open_orders = orders[OrderStatusCategory.OPEN]
    orders[OrderStatusCategory.OPEN] = OrderPage()
    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(ORDER_EDITABLE).state == STATE_OFF

    orders[OrderStatusCategory.OPEN] = open_orders
    freezer.tick(timedelta(minutes=30))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass.states.get(ORDER_EDITABLE).state == STATE_ON

    freezer.move_to("2026-12-19 22:00:00+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass.states.get(ORDER_EDITABLE).state == STATE_OFF
