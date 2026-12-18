"""The Jumbo integration."""

from aiojumbo import Jumbo, Tokens
from homeassistant.const import CONF_TOKEN, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.typing import ConfigType

from .card import async_setup_card
from .const import DOMAIN, EARLIER_BOUGHT_UPDATE_INTERVAL
from .coordinator import (
    JumboBasketCoordinator,
    JumboConfigEntry,
    JumboData,
    JumboEarlierBoughtCoordinator,
    JumboOrdersCoordinator,
    JumboShoppingListCoordinator,
    JumboSpendingCoordinator,
)
from .llm_api import async_register_llm_api
from .panel import async_setup_panel, async_update_panel
from .services import async_setup_services
from .websocket_api import async_setup_websocket_api

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

PLATFORMS = [
    Platform.BINARY_SENSOR,
    Platform.CALENDAR,
    Platform.EVENT,
    Platform.SENSOR,
    Platform.TODO,
]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up the actions, the websocket commands and the card."""
    async_setup_services(hass)
    async_setup_websocket_api(hass)
    await async_setup_card(hass)
    await async_setup_panel(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: JumboConfigEntry) -> bool:
    """Set up Jumbo from a config entry."""

    async def async_store_tokens(tokens: Tokens) -> None:
        # Jumbo replaces the refresh token on every refresh
        hass.config_entries.async_update_entry(
            entry, data={**entry.data, CONF_TOKEN: tokens.to_dict()}
        )

    client = Jumbo(
        Tokens.from_dict(entry.data[CONF_TOKEN]),
        session=async_get_clientsession(hass),
        token_update_callback=async_store_tokens,
    )
    basket = JumboBasketCoordinator(hass, entry, client)
    orders = JumboOrdersCoordinator(hass, entry, client)
    earlier_bought = JumboEarlierBoughtCoordinator(hass, entry, client)
    shopping_list = JumboShoppingListCoordinator(hass, entry, client)
    spending = JumboSpendingCoordinator(hass, entry, client)
    await basket.async_config_entry_first_refresh()
    await orders.async_config_entry_first_refresh()
    await earlier_bought.async_config_entry_first_refresh()
    await shopping_list.async_config_entry_first_refresh()
    await spending.async_config_entry_first_refresh()
    entry.async_on_unload(
        async_track_time_interval(
            hass,
            earlier_bought.async_scheduled_refresh,
            EARLIER_BOUGHT_UPDATE_INTERVAL,
            name="Jumbo products bought before refresh",
            cancel_on_shutdown=True,
        )
    )

    entry.runtime_data = JumboData(
        client=client,
        basket=basket,
        spending=spending,
        orders=orders,
        earlier_bought=earlier_bought,
        shopping_list=shopping_list,
    )
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(async_register_llm_api(hass, entry))
    entry.async_on_unload(entry.add_update_listener(_async_entry_updated))
    await async_update_panel(hass, entry, loaded=True)
    return True


async def _async_entry_updated(hass: HomeAssistant, entry: JumboConfigEntry) -> None:
    """Follow the sidebar option without reloading the entry."""
    await async_update_panel(hass, entry, loaded=True)


async def async_unload_entry(hass: HomeAssistant, entry: JumboConfigEntry) -> bool:
    """Unload a config entry."""
    if unload_ok := await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        await async_update_panel(hass, entry, loaded=False)
    return unload_ok
