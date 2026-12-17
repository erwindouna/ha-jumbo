"""Tests for setting up the Jumbo integration."""

from pathlib import Path
from unittest.mock import MagicMock, patch

from aiojumbo import (
    JumboAuthenticationError,
    JumboConnectionError,
    JumboResponseError,
    Tokens,
)
from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
from homeassistant.config_entries import SOURCE_REAUTH, ConfigEntryState
from homeassistant.const import CONF_TOKEN
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import ClientSessionGenerator

from custom_components.jumbo.const import DOMAIN

from . import setup_integration
from .conftest import CUSTOMER_ID, TOKENS


@pytest.mark.usefixtures("mock_jumbo")
async def test_setup_and_unload(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo_class: MagicMock
) -> None:
    """Test setting up and unloading the entry."""
    await setup_integration(hass, mock_config_entry)

    assert mock_config_entry.state is ConfigEntryState.LOADED
    assert mock_jumbo_class.call_args.args == (TOKENS,)
    assert mock_jumbo_class.call_args.kwargs["session"] is async_get_clientsession(hass)

    await hass.config_entries.async_unload(mock_config_entry.entry_id)
    await hass.async_block_till_done()

    assert mock_config_entry.state is ConfigEntryState.NOT_LOADED


@pytest.mark.usefixtures("mock_jumbo")
async def test_refreshed_tokens_are_stored(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo_class: MagicMock
) -> None:
    """Test that the tokens of a refresh end up in the config entry."""
    await setup_integration(hass, mock_config_entry)
    new_tokens = Tokens(
        access_token="access-2",
        refresh_token="refresh-2",
        expires_at=1797600000.0,
        customer_id=CUSTOMER_ID,
    )

    await mock_jumbo_class.call_args.kwargs["token_update_callback"](new_tokens)

    assert mock_config_entry.data == {CONF_TOKEN: new_tokens.to_dict()}


@pytest.mark.parametrize("method", ["get_basket", "get_orders", "get_shopping_list"])
@pytest.mark.parametrize(
    ("side_effect", "state"),
    [
        pytest.param(
            JumboConnectionError, ConfigEntryState.SETUP_RETRY, id="connection"
        ),
        pytest.param(
            JumboResponseError("Unexpected"),
            ConfigEntryState.SETUP_RETRY,
            id="response",
        ),
        pytest.param(
            JumboAuthenticationError, ConfigEntryState.SETUP_ERROR, id="authentication"
        ),
    ],
)
async def test_setup_errors(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    method: str,
    side_effect: type[Exception] | Exception,
    state: ConfigEntryState,
) -> None:
    """Test the errors of the first refresh."""
    getattr(mock_jumbo, method).side_effect = side_effect

    await setup_integration(hass, mock_config_entry)

    assert mock_config_entry.state is state


async def test_setup_authentication_error_starts_reauth(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that a rejected login asks the user to log in again."""
    mock_jumbo.get_basket.side_effect = JumboAuthenticationError

    await setup_integration(hass, mock_config_entry)

    flows = hass.config_entries.flow.async_progress_by_handler(DOMAIN)
    assert [flow["context"]["source"] for flow in flows] == [SOURCE_REAUTH]


@pytest.mark.usefixtures("mock_jumbo")
async def test_card_is_served_and_loaded(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_client: ClientSessionGenerator,
    tmp_path: Path,
) -> None:
    """Test that the card bundle is served and loaded by the frontend."""
    card = tmp_path / "jumbo-card.js"
    card.write_text("// card")

    with patch("custom_components.jumbo.card.CARD_PATH", card):
        await setup_integration(hass, mock_config_entry)

    assert "/jumbo/jumbo-card.js?v=0.1.0" in hass.data[DATA_EXTRA_MODULE_URL].urls
    client = await hass_client()
    response = await client.get("/jumbo/jumbo-card.js?v=0.1.0")
    assert response.status == 200
    assert await response.text() == "// card"


@pytest.mark.usefixtures("mock_jumbo")
async def test_card_missing(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    caplog: pytest.LogCaptureFixture,
    tmp_path: Path,
) -> None:
    """Test that setup goes on without the card bundle."""
    with patch("custom_components.jumbo.card.CARD_PATH", tmp_path / "jumbo-card.js"):
        await setup_integration(hass, mock_config_entry)

    assert mock_config_entry.state is ConfigEntryState.LOADED
    assert "The Jumbo card is not available" in caplog.text
    assert not hass.data[DATA_EXTRA_MODULE_URL].urls
