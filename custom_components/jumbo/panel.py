"""Serve the Jumbo sidebar panel and show it while an entry wants it."""

from dataclasses import dataclass, field
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration
from homeassistant.util.hass_dict import HassKey

from .const import CONF_SHOW_IN_SIDEBAR, DEFAULT_SHOW_IN_SIDEBAR, DOMAIN, LOGGER
from .coordinator import JumboConfigEntry

PANEL_FILENAME = "jumbo-panel.js"
PANEL_URL = f"/{DOMAIN}/{PANEL_FILENAME}"
PANEL_PATH = Path(__file__).parent / "frontend" / PANEL_FILENAME
PANEL_URL_PATH = DOMAIN
PANEL_ELEMENT = "jumbo-panel"
PANEL_ICON = "mdi:cart"
PANEL_TITLE = "Jumbo"


@dataclass(kw_only=True)
class JumboPanel:
    """The served panel and the loaded entries that want it in the sidebar."""

    module_url: str
    entry_ids: set[str] = field(default_factory=set)


DATA_PANEL: HassKey[JumboPanel] = HassKey(f"{DOMAIN}_panel")


async def async_setup_panel(hass: HomeAssistant) -> None:
    """Serve the panel bundle; the panel itself is added by the entries."""
    if not await hass.async_add_executor_job(PANEL_PATH.is_file):
        LOGGER.warning(
            "The Jumbo panel is not available: %s does not exist", PANEL_PATH
        )
        return

    await hass.http.async_register_static_paths(
        [StaticPathConfig(PANEL_URL, str(PANEL_PATH), cache_headers=True)]
    )
    integration = await async_get_integration(hass, DOMAIN)
    hass.data[DATA_PANEL] = JumboPanel(
        module_url=f"{PANEL_URL}?v={integration.version}"
    )


async def async_update_panel(
    hass: HomeAssistant, entry: JumboConfigEntry, *, loaded: bool
) -> None:
    """Show the panel while a loaded entry wants it, and remove it after the last."""
    if (panel := hass.data.get(DATA_PANEL)) is None:
        return
    shown = bool(panel.entry_ids)
    if loaded and entry.options.get(CONF_SHOW_IN_SIDEBAR, DEFAULT_SHOW_IN_SIDEBAR):
        panel.entry_ids.add(entry.entry_id)
    else:
        panel.entry_ids.discard(entry.entry_id)

    if panel.entry_ids and not shown:
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=PANEL_URL_PATH,
            webcomponent_name=PANEL_ELEMENT,
            sidebar_title=PANEL_TITLE,
            sidebar_icon=PANEL_ICON,
            module_url=panel.module_url,
            embed_iframe=False,
            require_admin=True,
        )
    elif shown and not panel.entry_ids:
        frontend.async_remove_panel(hass, PANEL_URL_PATH, warn_if_unknown=False)
