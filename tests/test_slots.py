"""Tests for the delivery slots."""

from unittest.mock import MagicMock

from aiojumbo import JumboConnectionError
from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import CONF_TOKEN, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.typing import WebSocketGenerator
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import CONF_DELIVERY_SLOTS, DOMAIN

from . import setup_integration
from .conftest import CUSTOMER_ID, TOKENS

pytestmark = pytest.mark.freeze_time("2026-12-17 12:00:00+00:00")

NEXT_SLOT = "sensor.jumbo_next_available_delivery_slot"
CHEAPEST_SLOT = "sensor.jumbo_cheapest_delivery_slot"


@pytest.fixture
def mock_config_entry() -> MockConfigEntry:
    """Return a Jumbo config entry that watches the delivery slots."""
    return MockConfigEntry(
        domain=DOMAIN,
        title="Jumbo",
        unique_id=CUSTOMER_ID,
        data={CONF_TOKEN: TOKENS.to_dict()},
        entry_id="01JUMBO0000000000000000000",
        options={CONF_DELIVERY_SLOTS: True},
    )


@pytest.fixture
def entry_without_slots() -> MockConfigEntry:
    """Return a Jumbo config entry with the default options."""
    return MockConfigEntry(
        domain=DOMAIN,
        title="Jumbo",
        unique_id=CUSTOMER_ID,
        data={CONF_TOKEN: TOKENS.to_dict()},
    )


@pytest.mark.usefixtures("mock_jumbo")
async def test_sensors(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the next available slot and the cheapest slot within a week."""
    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(NEXT_SLOT) == snapshot(name="next")
    assert hass.states.get(CHEAPEST_SLOT) == snapshot(name="cheapest")


async def test_no_slots(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
) -> None:
    """Test the sensors without a slot that can be chosen."""
    mock_jumbo.get_delivery_periods.return_value = []

    await setup_integration(hass, mock_config_entry)

    for entity_id in (NEXT_SLOT, CHEAPEST_SLOT):
        state = hass.states.get(entity_id)
        assert state is not None
        assert state.state == STATE_UNKNOWN
        assert state.attributes["price"] is None


async def test_slot_passes(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that a slot is no longer offered after its deadline, and polling."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_delivery_periods.reset_mock()

    freezer.move_to("2026-12-17 22:30:00+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    mock_jumbo.get_delivery_periods.assert_awaited_once()
    state = hass.states.get(NEXT_SLOT)
    assert state is not None
    assert state.state == "2026-12-23T09:00:00+00:00"


async def test_off_by_default(
    hass: HomeAssistant,
    entry_without_slots: MockConfigEntry,
    mock_jumbo: MagicMock,
) -> None:
    """Test that the slots are not watched unless the option is on."""
    await setup_integration(hass, entry_without_slots)

    assert hass.states.get(NEXT_SLOT) is None
    assert hass.states.get(CHEAPEST_SLOT) is None
    mock_jumbo.get_delivery_periods.assert_not_awaited()


async def test_error_keeps_integration(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
) -> None:
    """Test that the rest of the integration works when the slots cannot be read."""
    mock_jumbo.get_delivery_periods.side_effect = JumboConnectionError

    await setup_integration(hass, mock_config_entry)

    assert mock_config_entry.state is ConfigEntryState.LOADED
    state = hass.states.get(NEXT_SLOT)
    assert state is not None
    assert state.state == STATE_UNAVAILABLE


@pytest.mark.usefixtures("mock_jumbo")
async def test_get_delivery_slots(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the slots of the coming days as response data."""
    await setup_integration(hass, mock_config_entry)

    response = await hass.services.async_call(
        DOMAIN,
        "get_delivery_slots",
        {"config_entry_id": mock_config_entry.entry_id, "days": 2},
        blocking=True,
        return_response=True,
    )

    assert response == snapshot


async def test_get_delivery_slots_error(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
) -> None:
    """Test that an error of Jumbo is raised as a translated error."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_delivery_periods.side_effect = JumboConnectionError

    with pytest.raises(HomeAssistantError) as err:
        await hass.services.async_call(
            DOMAIN,
            "get_delivery_slots",
            {"config_entry_id": mock_config_entry.entry_id},
            blocking=True,
            return_response=True,
        )

    assert err.value.translation_key == "cannot_connect"


@pytest.mark.usefixtures("mock_jumbo")
async def test_websocket(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test the websocket command for the panel."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/delivery_slots", "entry_id": mock_config_entry.entry_id}
    )
    response = await client.receive_json()

    assert response["success"]
    result = response["result"]
    assert [slot["start"] for slot in result["slots"]] == [
        "2026-12-18T07:00:00+00:00",
        "2026-12-18T17:00:00+00:00",
        "2026-12-23T09:00:00+00:00",
    ]
    assert result["next_available"]["start"] == "2026-12-18T17:00:00+00:00"
    assert result["cheapest"]["price"] == 3.95


async def test_option_adds_sensors(
    hass: HomeAssistant,
    entry_without_slots: MockConfigEntry,
    mock_jumbo: MagicMock,
) -> None:
    """Test that turning the option on reloads the entry with the sensors."""
    entry = entry_without_slots
    await setup_integration(hass, entry)
    assert hass.states.get(NEXT_SLOT) is None

    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_DELIVERY_SLOTS: True}
    )
    await hass.async_block_till_done()

    assert hass.states.get(NEXT_SLOT) is not None
    mock_jumbo.get_delivery_periods.assert_awaited_once()
