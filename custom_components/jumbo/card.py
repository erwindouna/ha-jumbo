"""Serve the Jumbo dashboard card and load it in the frontend."""

from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from .const import DOMAIN, LOGGER

CARD_FILENAME = "jumbo-card.js"
CARD_URL = f"/{DOMAIN}/{CARD_FILENAME}"
CARD_PATH = Path(__file__).parent / "frontend" / CARD_FILENAME


async def async_setup_card(hass: HomeAssistant) -> None:
    """Serve the card bundle and let the frontend load it."""
    if not await hass.async_add_executor_job(CARD_PATH.is_file):
        LOGGER.warning("The Jumbo card is not available: %s does not exist", CARD_PATH)
        return

    await hass.http.async_register_static_paths(
        [StaticPathConfig(CARD_URL, str(CARD_PATH), cache_headers=True)]
    )
    integration = await async_get_integration(hass, DOMAIN)
    add_extra_js_url(hass, f"{CARD_URL}?v={integration.version}")
