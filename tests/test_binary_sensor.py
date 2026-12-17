"""Tests for the Jumbo binary sensors."""

from unittest.mock import MagicMock, patch

from aiojumbo import Basket
from homeassistant.const import STATE_UNKNOWN, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    snapshot_platform,
)
from syrupy.assertion import SnapshotAssertion

from . import setup_integration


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
