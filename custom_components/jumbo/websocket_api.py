"""Websocket commands for the Jumbo dashboard card and sidebar panel."""

from collections.abc import Callable, Coroutine
from functools import wraps
from typing import Any

from aiojumbo import JumboAuthenticationError, JumboConnectionError, JumboError
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import VolDictType
from homeassistant.util import dt as dt_util
import probatio

from .const import DELIVERY_SLOTS_DAYS, DOMAIN, RESTOCK_DAYS_AHEAD
from .coordinator import SPENDING_MONTHS, JumboConfigEntry
from .helpers import (
    basket_to_json,
    monthly_budget,
    orders_to_json,
    product_detail_to_json,
    product_to_json,
    promotion_to_json,
    restock_suggestions,
)
from .meal_plan import meal_plan_period
from .prices import HISTORY_DAYS, price_overview_to_json, product_prices_to_json
from .recipes import recipe_summary_to_json, recipe_to_json
from .slots import delivery_slots, slots_response
from .store import store_to_json

ERR_AUTH_FAILED = "auth_failed"
ERR_INVALID = "invalid"
ERR_NOT_FOUND = "not_found"
ERR_PRICE_TRACKING_DISABLED = "price_tracking_disabled"
ERR_PRODUCT_NOT_FOUND = "product_not_found"
ERR_RECIPE_NOT_FOUND = "recipe_not_found"
ERR_NO_STORE = "no_store"
ERR_UNAVAILABLE = "unavailable"

DEFAULT_PAGE_SIZE = 24
MAX_PAGE_SIZE = 100

PAGE_SCHEMA: VolDictType = {
    probatio.Optional("offset", default=0): probatio.All(int, probatio.Range(min=0)),
    probatio.Optional("limit", default=DEFAULT_PAGE_SIZE): probatio.All(
        int, probatio.Range(min=1, max=MAX_PAGE_SIZE)
    ),
}

type JumboCommandHandler = Callable[
    [HomeAssistant, websocket_api.ActiveConnection, dict[str, Any], JumboConfigEntry],
    Coroutine[Any, Any, None],
]


@callback
def _async_get_entry(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> JumboConfigEntry | None:
    """Return the loaded config entry of a command, or answer with an error."""
    entry: JumboConfigEntry | None = hass.config_entries.async_get_entry(
        msg["entry_id"]
    )
    if entry is None or entry.domain != DOMAIN:
        connection.send_error(msg["id"], ERR_NOT_FOUND, "Config entry not found")
        return None
    if entry.state is not ConfigEntryState.LOADED:
        connection.send_error(msg["id"], ERR_UNAVAILABLE, "Config entry not loaded")
        return None
    return entry


def _with_entry(
    func: JumboCommandHandler,
) -> Callable[
    [HomeAssistant, websocket_api.ActiveConnection, dict[str, Any]],
    Coroutine[Any, Any, None],
]:
    """Pass the config entry to a command and answer the errors of Jumbo."""

    @wraps(func)
    async def wrapper(
        hass: HomeAssistant,
        connection: websocket_api.ActiveConnection,
        msg: dict[str, Any],
    ) -> None:
        if (entry := _async_get_entry(hass, connection, msg)) is None:
            return
        try:
            await func(hass, connection, msg, entry)
        except JumboAuthenticationError:
            entry.async_start_reauth(hass)
            connection.send_error(
                msg["id"], ERR_AUTH_FAILED, "Jumbo no longer accepts the login"
            )
        except JumboConnectionError:
            connection.send_error(msg["id"], ERR_UNAVAILABLE, "Jumbo is not reachable")
        except JumboError as err:
            connection.send_error(msg["id"], ERR_INVALID, str(err))

    return wrapper


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/search",
        probatio.Required("entry_id"): cv.string,
        probatio.Required("query"): cv.string,
        **PAGE_SCHEMA,
    }
)
@websocket_api.async_response
@_with_entry
async def ws_search(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
    entry: JumboConfigEntry,
) -> None:
    """Search products."""
    result = await entry.runtime_data.client.search(
        msg["query"], offset=msg["offset"], limit=msg["limit"]
    )
    connection.send_result(
        msg["id"],
        {
            "products": [product_to_json(product) for product in result.products],
            "total": result.count,
        },
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/suggestions",
        probatio.Required("entry_id"): cv.string,
        probatio.Required("query"): cv.string,
    }
)
@websocket_api.async_response
@_with_entry
async def ws_suggestions(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
    entry: JumboConfigEntry,
) -> None:
    """Suggest search terms."""
    result = await entry.runtime_data.client.get_search_suggestions(msg["query"])
    connection.send_result(
        msg["id"], {"suggestions": [keyword.query for keyword in result.keywords]}
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/product",
        probatio.Required("entry_id"): cv.string,
        probatio.Required("sku"): cv.string,
    }
)
@websocket_api.async_response
@_with_entry
async def ws_product(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
    entry: JumboConfigEntry,
) -> None:
    """Return a product with its details."""
    if (product := await entry.runtime_data.client.get_product(msg["sku"])) is None:
        connection.send_error(msg["id"], ERR_PRODUCT_NOT_FOUND, "Product not found")
        return
    connection.send_result(msg["id"], product_detail_to_json(product))


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/basket/subscribe",
        probatio.Required("entry_id"): cv.string,
    }
)
@callback
def ws_basket_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send the basket now and on every change."""
    if (entry := _async_get_entry(hass, connection, msg)) is None:
        return
    coordinator = entry.runtime_data.basket

    @callback
    def send_basket() -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], basket_to_json(coordinator.data))
        )

    connection.subscriptions[msg["id"]] = coordinator.async_add_listener(send_basket)
    connection.send_result(msg["id"])
    send_basket()


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/basket/set_quantity",
        probatio.Required("entry_id"): cv.string,
        probatio.Required("sku"): cv.string,
        probatio.Required("quantity"): probatio.All(int, probatio.Range(min=0, max=99)),
    }
)
@websocket_api.async_response
@_with_entry
async def ws_basket_set_quantity(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
    entry: JumboConfigEntry,
) -> None:
    """Set how many of a product are in the basket."""
    basket = await entry.runtime_data.basket.async_set_quantity(
        msg["sku"], msg["quantity"]
    )
    connection.send_result(msg["id"], basket_to_json(basket))


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/earlier_bought",
        probatio.Required("entry_id"): cv.string,
        **PAGE_SCHEMA,
    }
)
@websocket_api.async_response
@_with_entry
async def ws_earlier_bought(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
    entry: JumboConfigEntry,
) -> None:
    """Return the products the customer bought before."""
    result = await entry.runtime_data.client.get_earlier_bought_products(
        offset=msg["offset"], limit=msg["limit"]
    )
    connection.send_result(
        msg["id"],
        {
            "products": [product_to_json(product) for product in result.products],
            "total": (
                len(result.products)
                if result.products_count is None
                else result.products_count
            ),
        },
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/lists",
        probatio.Required("entry_id"): cv.string,
    }
)
@websocket_api.async_response
@_with_entry
async def ws_lists(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
    entry: JumboConfigEntry,
) -> None:
    """Return the product lists of the customer, favourites first."""
    result = await entry.runtime_data.client.get_product_lists()
    connection.send_result(
        msg["id"],
        {
            "lists": [
                {
                    "id": product_list.id,
                    "title": product_list.title,
                    "product_count": product_list.products_count,
                }
                for product_list in (
                    *result.favourite_lists.items,
                    *result.customer_lists.items,
                )
            ]
        },
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/list",
        probatio.Required("entry_id"): cv.string,
        probatio.Required("list_id"): cv.string,
        **PAGE_SCHEMA,
    }
)
@websocket_api.async_response
@_with_entry
async def ws_list(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
    entry: JumboConfigEntry,
) -> None:
    """Return a page of the products on a product list."""
    result = await entry.runtime_data.client.get_product_list(
        msg["list_id"], offset=msg["offset"], limit=msg["limit"]
    )
    products = [product_to_json(item.product) for item in result.items if item.product]
    connection.send_result(
        msg["id"],
        {
            "title": result.title,
            "products": products,
            "total": (
                len(products)
                if result.products_count is None
                else result.products_count
            ),
        },
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/price_history",
        probatio.Required("entry_id"): cv.string,
        probatio.Optional("sku"): cv.string,
        probatio.Optional("days", default=30): probatio.All(
            int, probatio.Range(min=1, max=HISTORY_DAYS)
        ),
    }
)
@callback
def ws_price_history(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return the prices of the tracked products, or the history of one."""
    if (entry := _async_get_entry(hass, connection, msg)) is None:
        return
    if (prices := entry.runtime_data.prices) is None:
        connection.send_error(
            msg["id"], ERR_PRICE_TRACKING_DISABLED, "Price tracking is off"
        )
        return
    data = prices.data
    if "sku" not in msg:
        connection.send_result(msg["id"], price_overview_to_json(data, msg["days"]))
    elif (product := data.products.get(msg["sku"])) is None:
        connection.send_error(msg["id"], ERR_PRODUCT_NOT_FOUND, "Product not tracked")
    else:
        connection.send_result(
            msg["id"],
            product_prices_to_json(data, product, msg["days"], history=True),
        )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/orders/subscribe",
        probatio.Required("entry_id"): cv.string,
    }
)
@callback
def ws_orders_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send the orders now and on every update."""
    if (entry := _async_get_entry(hass, connection, msg)) is None:
        return
    coordinator = entry.runtime_data.orders

    @callback
    def send_orders() -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], orders_to_json(coordinator.data))
        )

    connection.subscriptions[msg["id"]] = coordinator.async_add_listener(send_orders)
    connection.send_result(msg["id"])
    send_orders()


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/promotions",
        probatio.Required("entry_id"): cv.string,
    }
)
@websocket_api.async_response
@_with_entry
async def ws_promotions(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
    entry: JumboConfigEntry,
) -> None:
    """Return the active personal promotions of the customer."""
    promotions = await entry.runtime_data.client.get_promotions()
    connection.send_result(
        msg["id"],
        {
            "promotions": [
                promotion_to_json(promotion)
                for promotion in promotions
                if promotion.active is not False
            ]
        },
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/restock",
        probatio.Required("entry_id"): cv.string,
        probatio.Optional("days", default=RESTOCK_DAYS_AHEAD): probatio.All(
            int, probatio.Range(min=1, max=60)
        ),
    }
)
@callback
def ws_restock(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return the products that are expected to run out."""
    if (entry := _async_get_entry(hass, connection, msg)) is None:
        return
    connection.send_result(
        msg["id"], {"products": restock_suggestions(entry, msg["days"])}
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/delivery_slots",
        probatio.Required("entry_id"): cv.string,
        probatio.Optional("days", default=DELIVERY_SLOTS_DAYS): probatio.All(
            int, probatio.Range(min=1, max=14)
        ),
    }
)
@websocket_api.async_response
@_with_entry
async def ws_delivery_slots(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
    entry: JumboConfigEntry,
) -> None:
    """Return the delivery slots that can be chosen at checkout."""
    days = await entry.runtime_data.client.get_delivery_periods()
    connection.send_result(
        msg["id"], slots_response(delivery_slots(days), dt_util.utcnow(), msg["days"])
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/recipe/search",
        probatio.Required("entry_id"): cv.string,
        probatio.Required("query"): cv.string,
        **PAGE_SCHEMA,
    }
)
@websocket_api.async_response
@_with_entry
async def ws_recipe_search(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
    entry: JumboConfigEntry,
) -> None:
    """Search recipes."""
    result = await entry.runtime_data.client.search_recipes(
        msg["query"], offset=msg["offset"], limit=msg["limit"]
    )
    connection.send_result(
        msg["id"],
        {
            "recipes": [recipe_summary_to_json(recipe) for recipe in result.recipes],
            "total": result.count,
        },
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/recipe",
        probatio.Required("entry_id"): cv.string,
        probatio.Required("recipe_id"): cv.string,
        probatio.Optional("portions"): probatio.All(int, probatio.Range(min=1, max=20)),
    }
)
@websocket_api.async_response
@_with_entry
async def ws_recipe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
    entry: JumboConfigEntry,
) -> None:
    """Return a recipe with its ingredients and their products."""
    recipe = await entry.runtime_data.client.get_recipe(
        msg["recipe_id"], msg.get("portions")
    )
    if recipe is None:
        connection.send_error(msg["id"], ERR_RECIPE_NOT_FOUND, "Recipe not found")
        return
    connection.send_result(msg["id"], recipe_to_json(recipe))


MEAL_PLAN_SCHEMA: VolDictType = {
    probatio.Required("entry_id"): cv.string,
    probatio.Optional("start_date"): cv.date,
    probatio.Optional("end_date"): cv.date,
}


@callback
def _async_meal_plan_sender(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> tuple[JumboConfigEntry, Callable[[], dict[str, Any]]] | None:
    """Return the entry and how to read the meals of a command's period."""
    if (entry := _async_get_entry(hass, connection, msg)) is None:
        return None
    try:
        start, end = meal_plan_period(msg.get("start_date"), msg.get("end_date"))
    except ServiceValidationError:
        connection.send_error(msg["id"], ERR_INVALID, "The end is before the start")
        return None
    meal_plan = entry.runtime_data.meal_plan

    def meals() -> dict[str, Any]:
        return {
            "start_date": start.isoformat(),
            "end_date": end.isoformat(),
            "meals": [meal.as_dict() for meal in meal_plan.between(start, end)],
        }

    return entry, meals


@websocket_api.websocket_command(
    {probatio.Required("type"): "jumbo/meal_plan", **MEAL_PLAN_SCHEMA}
)
@callback
def ws_meal_plan(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return the meals planned in a period; by default the coming week."""
    if (sender := _async_meal_plan_sender(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], sender[1]())


@websocket_api.websocket_command(
    {probatio.Required("type"): "jumbo/meal_plan/subscribe", **MEAL_PLAN_SCHEMA}
)
@callback
def ws_meal_plan_subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send the meals planned in a period now and on every change."""
    if (sender := _async_meal_plan_sender(hass, connection, msg)) is None:
        return
    entry, meals = sender

    @callback
    def send_meals() -> None:
        connection.send_message(websocket_api.event_message(msg["id"], meals()))

    connection.subscriptions[msg["id"]] = (
        entry.runtime_data.meal_plan.async_add_listener(send_meals)
    )
    connection.send_result(msg["id"])
    send_meals()


@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/store",
        probatio.Required("entry_id"): cv.string,
    }
)
@callback
def ws_store(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return the chosen store with its hours this week and its special hours."""
    if (entry := _async_get_entry(hass, connection, msg)) is None:
        return
    if (store := entry.runtime_data.store) is None:
        connection.send_error(msg["id"], ERR_NO_STORE, "No store chosen")
        return
    if not store.last_update_success:
        connection.send_error(msg["id"], ERR_UNAVAILABLE, "Store could not be read")
        return
    connection.send_result(msg["id"], store_to_json(store.data, dt_util.now()))


@callback
@websocket_api.websocket_command(
    {
        probatio.Required("type"): "jumbo/spending",
        probatio.Required("entry_id"): cv.string,
        probatio.Optional("months", default=6): probatio.All(
            int, probatio.Range(min=1, max=SPENDING_MONTHS)
        ),
    }
)
@callback
def ws_spending(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return what was spent per month and department, and the budget."""
    if (entry := _async_get_entry(hass, connection, msg)) is None:
        return
    connection.send_result(
        msg["id"],
        entry.runtime_data.spending.data.to_json(msg["months"], monthly_budget(entry)),
    )


def async_setup_websocket_api(hass: HomeAssistant) -> None:
    """Register the websocket commands."""
    websocket_api.async_register_command(hass, ws_search)
    websocket_api.async_register_command(hass, ws_suggestions)
    websocket_api.async_register_command(hass, ws_product)
    websocket_api.async_register_command(hass, ws_basket_subscribe)
    websocket_api.async_register_command(hass, ws_basket_set_quantity)
    websocket_api.async_register_command(hass, ws_earlier_bought)
    websocket_api.async_register_command(hass, ws_lists)
    websocket_api.async_register_command(hass, ws_list)
    websocket_api.async_register_command(hass, ws_orders_subscribe)
    websocket_api.async_register_command(hass, ws_promotions)
    websocket_api.async_register_command(hass, ws_price_history)
    websocket_api.async_register_command(hass, ws_restock)
    websocket_api.async_register_command(hass, ws_delivery_slots)
    websocket_api.async_register_command(hass, ws_recipe_search)
    websocket_api.async_register_command(hass, ws_recipe)
    websocket_api.async_register_command(hass, ws_spending)
    websocket_api.async_register_command(hass, ws_meal_plan)
    websocket_api.async_register_command(hass, ws_meal_plan_subscribe)
    websocket_api.async_register_command(hass, ws_store)
