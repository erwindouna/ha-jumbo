"""Tests for the Jumbo sidebar panel."""

from pathlib import Path
from unittest.mock import patch

from homeassistant.components.frontend import DATA_PANELS
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import ClientSessionGenerator

from custom_components.jumbo.const import CONF_SHOW_IN_SIDEBAR, DOMAIN

from . import setup_integration
from .conftest import TOKENS

PANEL = "jumbo"


@pytest.fixture(autouse=True)
def mock_panel_bundle(tmp_path: Path) -> Path:
    """Serve a stand-in for the panel bundle."""
    bundle = tmp_path / "jumbo-panel.js"
    bundle.write_text("// panel")
    with patch("custom_components.jumbo.panel.PANEL_PATH", bundle):
        yield bundle


@pytest.mark.usefixtures("mock_jumbo")
async def test_panel_is_registered_and_removed(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_client: ClientSessionGenerator,
) -> None:
    """Test that the panel shows while the entry is loaded, for admins only."""
    await setup_integration(hass, mock_config_entry)

    integration = await async_get_integration(hass, DOMAIN)
    url = f"/jumbo/jumbo-panel.js?v={integration.version}"
    panel = hass.data[DATA_PANELS][PANEL]
    assert panel.to_response() == {
        "component_name": "custom",
        "icon": "mdi:cart",
        "title": "Jumbo",
        "default_visible": True,
        "config": {
            "_panel_custom": {
                "name": "jumbo-panel",
                "embed_iframe": False,
                "trust_external": False,
                "handle_safe_area": False,
                "module_url": url,
            }
        },
        "url_path": PANEL,
        "require_admin": True,
        "config_panel_domain": None,
        "show_in_sidebar": True,
    }
    client = await hass_client()
    response = await client.get(url)
    assert response.status == 200
    assert await response.text() == "// panel"

    await hass.config_entries.async_unload(mock_config_entry.entry_id)
    await hass.async_block_till_done()

    assert PANEL not in hass.data[DATA_PANELS]


@pytest.mark.usefixtures("mock_jumbo")
async def test_panel_option(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test that the sidebar option adds and removes the panel without a reload."""
    mock_config_entry.add_to_hass(hass)
    hass.config_entries.async_update_entry(
        mock_config_entry, options={CONF_SHOW_IN_SIDEBAR: False}
    )
    await setup_integration(hass, mock_config_entry)

    assert PANEL not in hass.data[DATA_PANELS]

    hass.config_entries.async_update_entry(
        mock_config_entry, options={CONF_SHOW_IN_SIDEBAR: True}
    )
    await hass.async_block_till_done()

    assert PANEL in hass.data[DATA_PANELS]

    hass.config_entries.async_update_entry(
        mock_config_entry, options={CONF_SHOW_IN_SIDEBAR: False}
    )
    await hass.async_block_till_done()

    assert PANEL not in hass.data[DATA_PANELS]
    assert mock_config_entry.state is ConfigEntryState.LOADED


@pytest.mark.usefixtures("mock_jumbo")
async def test_panel_stays_until_last_entry(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test that the panel stays while another entry still wants it."""
    second = MockConfigEntry(
        domain=DOMAIN,
        title="Jumbo 2",
        unique_id="67890",
        data={"token": TOKENS.to_dict()},
    )
    await setup_integration(hass, mock_config_entry)
    await setup_integration(hass, second)

    await hass.config_entries.async_unload(mock_config_entry.entry_id)
    await hass.async_block_till_done()

    assert PANEL in hass.data[DATA_PANELS]

    await hass.config_entries.async_unload(second.entry_id)
    await hass.async_block_till_done()

    assert PANEL not in hass.data[DATA_PANELS]


@pytest.mark.usefixtures("mock_jumbo")
async def test_panel_missing(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    caplog: pytest.LogCaptureFixture,
    tmp_path: Path,
) -> None:
    """Test that setup goes on without the panel bundle."""
    with patch("custom_components.jumbo.panel.PANEL_PATH", tmp_path / "missing.js"):
        await setup_integration(hass, mock_config_entry)

    assert mock_config_entry.state is ConfigEntryState.LOADED
    assert "The Jumbo panel is not available" in caplog.text
    assert PANEL not in hass.data[DATA_PANELS]
