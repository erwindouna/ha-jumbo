"""The Jumbo integration."""

from aiojumbo import Jumbo, Tokens
from homeassistant.const import CONF_TOKEN, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.typing import ConfigType

from .card import async_setup_card
from .const import (
    CONF_DELIVERY_SLOTS,
    CONF_PRICE_POLL,
    CONF_PRICE_TRACKING,
    CONF_STORE,
    CONF_TRACK_FAVOURITES,
    DEFAULT_DELIVERY_SLOTS,
    DEFAULT_PRICE_POLL,
    DEFAULT_PRICE_TRACKING,
    DEFAULT_TRACK_FAVOURITES,
    DOMAIN,
    EARLIER_BOUGHT_UPDATE_INTERVAL,
    PRICE_POLL_INTERVALS,
    PricePoll,
)
from .coordinator import (
    JumboBasketCoordinator,
    JumboConfigEntry,
    JumboData,
    JumboDeliverySlotsCoordinator,
    JumboEarlierBoughtCoordinator,
    JumboOrdersCoordinator,
    JumboRestockCoordinator,
    JumboShoppingListCoordinator,
    JumboSpendingCoordinator,
    restock_store,
)
from .llm_api import async_register_llm_api
from .meal_plan import JumboMealPlan, meal_plan_store
from .panel import async_setup_panel, async_update_panel
from .prices import JumboPriceCoordinator, price_store
from .services import async_setup_services
from .store import JumboStoreCoordinator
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
    restock = JumboRestockCoordinator(hass, entry, client)
    spending = JumboSpendingCoordinator(hass, entry, client, restock)
    await basket.async_config_entry_first_refresh()
    await orders.async_config_entry_first_refresh()
    await earlier_bought.async_config_entry_first_refresh()
    await shopping_list.async_config_entry_first_refresh()
    # The spending per department comes from the orders read before
    await restock.async_load()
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

    # The favourites the prices are tracked for come from the stored orders
    await restock.async_load()
    prices: JumboPriceCoordinator | None = None
    if entry.options.get(CONF_PRICE_TRACKING, DEFAULT_PRICE_TRACKING):
        prices = JumboPriceCoordinator(
            hass,
            entry,
            client,
            basket=basket,
            earlier_bought=earlier_bought,
            restock=restock,
            interval=PRICE_POLL_INTERVALS[
                PricePoll(entry.options.get(CONF_PRICE_POLL, DEFAULT_PRICE_POLL))
            ],
            track_favourites=entry.options.get(
                CONF_TRACK_FAVOURITES, DEFAULT_TRACK_FAVOURITES
            ),
        )
        await prices.async_load()
        # Price tracking is optional: a failed poll leaves the rest working and is
        # tried again after an hour
        await prices.async_refresh()

    # The prediction is optional: a failed update leaves the rest working
    await restock.async_refresh()

    meal_plan = JumboMealPlan(hass, entry.entry_id)
    await meal_plan.async_load()

    delivery_slots: JumboDeliverySlotsCoordinator | None = None
    if entry.options.get(CONF_DELIVERY_SLOTS, DEFAULT_DELIVERY_SLOTS):
        delivery_slots = JumboDeliverySlotsCoordinator(hass, entry, client)
        # Not needed for the rest of the integration, so a failure does not stop it
        await delivery_slots.async_refresh()

    store: JumboStoreCoordinator | None = None
    if store_id := entry.options.get(CONF_STORE):
        store = JumboStoreCoordinator(hass, entry, client, store_id)
        # Opening hours are extra: a failure leaves the rest working
        await store.async_refresh()

    entry.runtime_data = JumboData(
        client=client,
        basket=basket,
        spending=spending,
        orders=orders,
        earlier_bought=earlier_bought,
        shopping_list=shopping_list,
        prices=prices,
        restock=restock,
        meal_plan=meal_plan,
        delivery_slots=delivery_slots,
        store=store,
    )
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(async_register_llm_api(hass, entry))
    await async_update_panel(hass, entry, loaded=True)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: JumboConfigEntry) -> bool:
    """Unload a config entry."""
    if unload_ok := await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        await async_update_panel(hass, entry, loaded=False)
    return unload_ok


async def async_remove_entry(hass: HomeAssistant, entry: JumboConfigEntry) -> None:
    """Remove what was kept for an entry; its statistics stay."""
    await price_store(hass, entry.entry_id).async_remove()
    await restock_store(hass, entry.entry_id).async_remove()
    await meal_plan_store(hass, entry.entry_id).async_remove()
