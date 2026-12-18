"""Tests for the store and its opening hours."""

from dataclasses import replace
from typing import Any
from unittest.mock import MagicMock

from aiojumbo import (
    Customer,
    FoundAddress,
    JumboConnectionError,
    JumboResponseError,
)
from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import (
    CONF_TOKEN,
    STATE_OFF,
    STATE_ON,
    STATE_UNAVAILABLE,
    STATE_UNKNOWN,
    Platform,
)
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResult, FlowResultType
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.typing import WebSocketGenerator
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import CONF_STORE, DOMAIN

from . import setup_integration
from .conftest import CUSTOMER_ID, TOKENS

pytestmark = pytest.mark.freeze_time("2026-12-18 12:00:00+00:00")

STORE_ID = "4735"
STORE_OPEN = "binary_sensor.jumbo_store_open"
STORE_OPENS = "sensor.jumbo_store_opens"
STORE_CLOSES = "sensor.jumbo_store_closes"
STORE_URL = "https://www.jumbo.com/winkel/utrecht/jumbo-utrecht-rijnkade"


@pytest.fixture
def mock_config_entry() -> MockConfigEntry:
    """Return a Jumbo config entry with a store."""
    return MockConfigEntry(
        domain=DOMAIN,
        title="Jumbo",
        unique_id=CUSTOMER_ID,
        data={CONF_TOKEN: TOKENS.to_dict()},
        entry_id="01JUMBO0000000000000000000",
        options={CONF_STORE: STORE_ID},
    )


@pytest.fixture
def entry_without_store() -> MockConfigEntry:
    """Return a Jumbo config entry with the default options."""
    return MockConfigEntry(
        domain=DOMAIN,
        title="Jumbo",
        unique_id=CUSTOMER_ID,
        data={CONF_TOKEN: TOKENS.to_dict()},
        entry_id="01JUMBO0000000000000000000",
    )


def _suggested_store(result: FlowResult) -> Any:
    return next(
        key.description["suggested_value"]
        for key in result["data_schema"].schema
        if key == CONF_STORE
    )


def _store_options(result: FlowResult) -> list[dict[str, str]]:
    schema = result["data_schema"].schema
    return next(value for key, value in schema.items() if key == CONF_STORE).config[
        "options"
    ]


@pytest.mark.usefixtures("mock_jumbo")
async def test_entities(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    entity_registry: er.EntityRegistry,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the opening hours of today, and the special hours in the attributes."""
    await setup_integration(hass, mock_config_entry)

    for platform in (Platform.SENSOR, Platform.BINARY_SENSOR):
        entity_ids = [
            entry.entity_id
            for entry in er.async_entries_for_config_entry(
                entity_registry, mock_config_entry.entry_id
            )
            if entry.domain == platform and "store" in entry.entity_id
        ]
        assert len(entity_ids) == (2 if platform == Platform.SENSOR else 1)
        for entity_id in entity_ids:
            assert entity_registry.async_get(entity_id) == snapshot(
                name=f"{entity_id}-entry"
            )
            assert hass.states.get(entity_id) == snapshot(name=f"{entity_id}-state")


@pytest.mark.usefixtures("mock_jumbo")
async def test_no_store_no_entities(
    hass: HomeAssistant, entry_without_store: MockConfigEntry
) -> None:
    """Test that there are no store entities without a store."""
    await setup_integration(hass, entry_without_store)

    assert hass.states.get(STORE_OPEN) is None
    assert hass.states.get(STORE_OPENS) is None


@pytest.mark.usefixtures("mock_jumbo")
async def test_store_closes_and_next_day(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that the store closes without a refresh and the next day starts at midnight."""
    await setup_integration(hass, mock_config_entry)
    assert hass.states.get(STORE_OPEN).state == STATE_ON
    assert hass.states.get(STORE_OPENS).state == "2026-12-18T07:00:00+00:00"

    freezer.move_to("2026-12-18 20:00:01+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass.states.get(STORE_OPEN).state == STATE_OFF
    assert hass.states.get(STORE_OPENS).state == "2026-12-18T07:00:00+00:00"

    freezer.move_to("2026-12-18 23:00:01+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass.states.get(STORE_OPENS).state == "2026-12-19T07:00:00+00:00"
    assert hass.states.get(STORE_CLOSES).state == "2026-12-19T20:00:00+00:00"
    assert hass.states.get(STORE_OPEN).state == STATE_OFF

    freezer.move_to("2026-12-19 07:00:01+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass.states.get(STORE_OPEN).state == STATE_ON


@pytest.mark.freeze_time("2026-12-25 10:00:00+00:00")
@pytest.mark.usefixtures("mock_jumbo")
async def test_closed_on_holiday(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test a day the store is closed."""
    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(STORE_OPEN).state == STATE_OFF
    assert hass.states.get(STORE_OPENS).state == STATE_UNKNOWN
    assert hass.states.get(STORE_CLOSES).state == STATE_UNKNOWN
    special = hass.states.get(STORE_OPEN).attributes["special_hours"]
    assert special[0] == {
        "date": "2026-12-25",
        "opens_at": None,
        "closes_at": None,
        "closed": True,
        "special": True,
        "reason": "1e Kerstdag",
    }


async def test_store_not_found(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
) -> None:
    """Test that the store entities are unavailable when Jumbo no longer knows the store."""
    mock_jumbo.get_store.return_value = None

    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(STORE_OPEN).state == STATE_UNAVAILABLE
    assert hass.states.get(STORE_OPENS).state == STATE_UNAVAILABLE
    assert mock_config_entry.state is ConfigEntryState.LOADED


async def test_daily_refresh(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that the store is read again after a day."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_store.reset_mock()

    freezer.move_to("2026-12-19 12:00:01+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    mock_jumbo.get_store.assert_awaited_once_with(STORE_ID)


@pytest.mark.usefixtures("mock_jumbo")
async def test_ws_store(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the store with its week and special hours."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/store", "entry_id": mock_config_entry.entry_id}
    )
    response = await client.receive_json()

    assert response["success"]
    assert response["result"] == snapshot


@pytest.mark.usefixtures("mock_jumbo")
async def test_ws_no_store(
    hass: HomeAssistant,
    entry_without_store: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test the store command without a store."""
    await setup_integration(hass, entry_without_store)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/store", "entry_id": entry_without_store.entry_id}
    )
    response = await client.receive_json()

    assert response["error"]["code"] == "no_store"


async def test_ws_store_not_read(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test the store command when the store could not be read."""
    mock_jumbo.get_store.side_effect = JumboConnectionError
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/store", "entry_id": mock_config_entry.entry_id}
    )
    response = await client.receive_json()

    assert response["error"]["code"] == "unavailable"


@pytest.mark.usefixtures("mock_jumbo")
async def test_ws_store_unknown_entry(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test the store command for an unknown entry."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id({"type": "jumbo/store", "entry_id": "unknown"})
    response = await client.receive_json()

    assert response["error"]["code"] == "not_found"


async def test_options_suggest_favourite(
    hass: HomeAssistant, entry_without_store: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that the favourite store of the account is suggested, also when it is not nearby."""
    mock_jumbo.get_favorite_store_id.return_value = "9999"
    mock_jumbo.get_store.return_value = replace(
        mock_jumbo.get_store.return_value, store_id="9999"
    )
    await setup_integration(hass, entry_without_store)

    result = await hass.config_entries.options.async_init(entry_without_store.entry_id)

    assert result["type"] is FlowResultType.FORM
    assert _suggested_store(result) == "9999"
    mock_jumbo.get_store.assert_awaited_once_with("9999")
    assert [option["value"] for option in _store_options(result)] == [
        "9999",
        STORE_ID,
        "8041",
    ]
    mock_jumbo.search_stores.assert_awaited_once_with(
        hass.config.latitude, hass.config.longitude, size=10
    )

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_STORE: "9999"}
    )
    await hass.async_block_till_done()

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry_without_store.options[CONF_STORE] == "9999"
    assert hass.states.get(STORE_OPEN) is not None


async def test_options_suggest_home_store(
    hass: HomeAssistant, entry_without_store: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that the nearby store that matches the home store of the account is suggested."""
    mock_jumbo.get_customer.return_value = Customer.from_dict(
        {"customerPreference": {"store": {"homeStore": {"complexNumber": "32417"}}}}
    )
    await setup_integration(hass, entry_without_store)

    result = await hass.config_entries.options.async_init(entry_without_store.entry_id)

    assert _suggested_store(result) == "8041"
    assert _store_options(result)[0] == {
        "value": STORE_ID,
        "label": "Jumbo Utrecht Rijnkade - Rijnkade 6, Utrecht (0.4 km)",
    }


async def test_options_lists_fail(
    hass: HomeAssistant, entry_without_store: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that the options still open when the stores cannot be read."""
    await setup_integration(hass, entry_without_store)
    mock_jumbo.search_stores.side_effect = JumboConnectionError
    mock_jumbo.get_favorite_store_id.side_effect = JumboConnectionError
    mock_jumbo.get_customer.side_effect = JumboConnectionError

    result = await hass.config_entries.options.async_init(entry_without_store.entry_id)

    assert result["type"] is FlowResultType.FORM
    assert _store_options(result) == []
    assert _suggested_store(result) is None


async def test_options_keep_current_store(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that the current store is listed and suggested, also when it is not nearby."""
    mock_config_entry.add_to_hass(hass)
    mock_jumbo.search_stores.return_value.stores = []

    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)

    assert _suggested_store(result) == STORE_ID
    assert [option["value"] for option in _store_options(result)] == [STORE_ID]
    mock_jumbo.get_favorite_store_id.assert_not_awaited()


@pytest.mark.parametrize(
    ("chosen", "method", "argument"),
    [
        pytest.param(STORE_URL, "get_store_by_slug", STORE_URL, id="url"),
        pytest.param("3456", "get_store", "3456", id="store_id"),
    ],
)
async def test_options_store_not_listed(
    hass: HomeAssistant,
    entry_without_store: MockConfigEntry,
    mock_jumbo: MagicMock,
    chosen: str,
    method: str,
    argument: str,
) -> None:
    """Test choosing a store by its page on jumbo.com or by its id."""
    entry_without_store.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry_without_store.entry_id)

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_STORE: chosen}
    )
    await hass.async_block_till_done()

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry_without_store.options[CONF_STORE] == STORE_ID
    getattr(mock_jumbo, method).assert_any_await(argument)


@pytest.mark.parametrize(
    ("side_effect", "return_value", "errors"),
    [
        pytest.param(None, None, {CONF_STORE: "store_not_found"}, id="not_found"),
        pytest.param(
            JumboConnectionError, None, {"base": "cannot_connect"}, id="connection"
        ),
        pytest.param(
            JumboResponseError("refused"), None, {"base": "unknown"}, id="unknown"
        ),
    ],
)
async def test_options_store_errors(
    hass: HomeAssistant,
    entry_without_store: MockConfigEntry,
    mock_jumbo: MagicMock,
    side_effect: Exception | None,
    return_value: None,
    errors: dict[str, str],
) -> None:
    """Test a store that cannot be found, and a failing lookup, and then a good one."""
    entry_without_store.add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry_without_store.entry_id)
    store = mock_jumbo.get_store_by_slug.return_value
    mock_jumbo.get_store_by_slug.side_effect = side_effect
    mock_jumbo.get_store_by_slug.return_value = return_value

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_STORE: STORE_URL}
    )

    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == errors

    mock_jumbo.get_store_by_slug.side_effect = None
    mock_jumbo.get_store_by_slug.return_value = store
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_STORE: STORE_URL}
    )
    await hass.async_block_till_done()

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry_without_store.options[CONF_STORE] == STORE_ID


async def test_options_postal_code(
    hass: HomeAssistant, entry_without_store: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test listing the stores near a postal code, with the nearest one suggested."""
    entry_without_store.add_to_hass(hass)
    mock_jumbo.search_address.return_value = [
        FoundAddress(postal_code="3511LC", house_number="6", latitude=52.1, longitude=5.1)
    ]
    result = await hass.config_entries.options.async_init(entry_without_store.entry_id)

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_STORE: "3511 lc 6"}
    )

    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {}
    assert _suggested_store(result) == STORE_ID
    mock_jumbo.search_address.assert_awaited_once_with("3511LC", 6)
    mock_jumbo.search_stores.assert_awaited_with(52.1, 5.1, size=10)

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_STORE: "8041"}
    )
    await hass.async_block_till_done()

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry_without_store.options[CONF_STORE] == "8041"


@pytest.mark.parametrize(
    ("side_effect", "return_value", "errors"),
    [
        pytest.param(None, [], {CONF_STORE: "address_not_found"}, id="not_found"),
        pytest.param(
            None,
            [FoundAddress(postal_code="3511LC")],
            {CONF_STORE: "address_not_found"},
            id="no_location",
        ),
        pytest.param(
            JumboConnectionError, [], {"base": "cannot_connect"}, id="connection"
        ),
        pytest.param(
            JumboResponseError("refused"), [], {"base": "unknown"}, id="unknown"
        ),
    ],
)
async def test_options_postal_code_errors(
    hass: HomeAssistant,
    entry_without_store: MockConfigEntry,
    mock_jumbo: MagicMock,
    side_effect: Exception | None,
    return_value: list[FoundAddress],
    errors: dict[str, str],
) -> None:
    """Test a postal code Jumbo does not know, and a failing lookup."""
    entry_without_store.add_to_hass(hass)
    mock_jumbo.search_address.side_effect = side_effect
    mock_jumbo.search_address.return_value = return_value
    result = await hass.config_entries.options.async_init(entry_without_store.entry_id)

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_STORE: "3511LC 6"}
    )

    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == errors
    assert _suggested_store(result) == "3511LC 6"


@pytest.mark.usefixtures("mock_jumbo")
async def test_options_remove_store(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test that leaving the store empty removes it, with its entities."""
    await setup_integration(hass, mock_config_entry)

    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    result = await hass.config_entries.options.async_configure(result["flow_id"], {})
    await hass.async_block_till_done()

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert CONF_STORE not in mock_config_entry.options
    assert hass.states.get(STORE_OPENS).state == STATE_UNAVAILABLE



async def test_store_without_opening_hours(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test a store Jumbo has no opening hours for, which counts as closed."""
    mock_jumbo.get_store.return_value = replace(
        mock_jumbo.get_store.return_value, opening_hours=None
    )
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/store", "entry_id": mock_config_entry.entry_id}
    )
    response = await client.receive_json()

    assert response["result"]["special_hours"] == []
    assert response["result"]["open_now"] is False
    state = hass.states.get(STORE_OPEN)
    assert state.state == STATE_OFF
    assert state.attributes["special_hours"] == []
