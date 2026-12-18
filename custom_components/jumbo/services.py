"""Actions for the Jumbo integration."""

from enum import StrEnum
import math

from aiojumbo import (
    Jumbo,
    JumboBasketError,
    JumboResponseError,
    Product,
    ProductList,
    ProductListItem,
)
from homeassistant.components.todo import (
    ATTR_ITEM,
    DOMAIN as TODO_DOMAIN,
    TodoServices,
)
from homeassistant.const import ATTR_CONFIG_ENTRY_ID, ATTR_ENTITY_ID
from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv, service
from homeassistant.util import dt as dt_util
import probatio

from .const import DELIVERY_SLOTS_DAYS, DOMAIN, RESTOCK_DAYS_AHEAD
from .coordinator import SPENDING_MONTHS, JumboConfigEntry
from .helpers import (
    ProductMatch,
    async_get_product,
    async_get_product_by_barcode,
    async_get_product_detail,
    async_match_product,
    in_basket,
    jumbo_errors,
    monthly_budget,
    prefers_previously_bought,
    product_detail_to_json,
    product_to_json,
    restock_due,
    restock_suggestions,
)
from .matching import is_available, match_products
from .meal_plan import (
    async_add_meal_plan_to_basket,
    async_plan_meal,
    meal_plan_period,
)
from .prices import (
    HISTORY_DAYS,
    JumboPriceCoordinator,
    JumboPrices,
    price_overview_to_json,
    product_prices_to_json,
)
from .recipes import (
    async_add_recipe_to_basket,
    async_find_recipe,
    recipe_summary_to_json,
)
from .slots import delivery_slots, slots_response


class JumboService(StrEnum):
    """Actions of the Jumbo integration."""

    ADD_PRODUCT = "add_product"
    REMOVE_PRODUCT = "remove_product"
    EMPTY_BASKET = "empty_basket"
    SEARCH_PRODUCTS = "search_products"
    GET_PRODUCT = "get_product"
    ADD_LIST_TO_BASKET = "add_list_to_basket"
    WATCH_PRODUCT = "watch_product"
    UNWATCH_PRODUCT = "unwatch_product"
    GET_PRICE_HISTORY = "get_price_history"
    GET_RESTOCK_SUGGESTIONS = "get_restock_suggestions"
    GET_DELIVERY_SLOTS = "get_delivery_slots"
    ADD_MISSING_TO_BASKET = "add_missing_to_basket"
    GET_ALTERNATIVES = "get_alternatives"
    SWAP_PRODUCT = "swap_product"
    SEARCH_RECIPES = "search_recipes"
    ADD_RECIPE_TO_BASKET = "add_recipe_to_basket"
    GET_SPENDING = "get_spending"
    PLAN_MEAL = "plan_meal"
    UNPLAN_MEAL = "unplan_meal"
    GET_MEAL_PLAN = "get_meal_plan"
    ADD_MEAL_PLAN_TO_BASKET = "add_meal_plan_to_basket"
    SCAN_PRODUCT = "scan_product"


class JumboServiceArgument(StrEnum):
    """Fields of the actions of the Jumbo integration."""

    SKU = "sku"
    BARCODE = "barcode"
    NAME = "name"
    QUANTITY = "quantity"
    PREFER_PREVIOUSLY_BOUGHT = "prefer_previously_bought"
    QUERY = "query"
    LIMIT = "limit"
    LIST_ID = "list_id"
    INCLUDE_SUBSTITUTED = "include_substituted"
    LIST_NAME = "list_name"
    DAYS = "days"
    ADD_TO_BASKET = "add_to_basket"
    NEW_SKU = "new_sku"
    RECIPE_ID = "recipe_id"
    URL = "url"
    PORTIONS = "portions"
    ONLY_MISSING = "only_missing"
    SKIP_SKUS = "skip_skus"
    MONTHS = "months"
    DATE = "date"
    MEAL_ID = "meal_id"
    START_DATE = "start_date"
    END_DATE = "end_date"
    TO = "to"
    TODO_ENTITY = "todo_entity"


class ScanTarget(StrEnum):
    """Where a scanned product goes."""

    BASKET = "basket"
    LIST = "list"
    TODO = "todo"


ENTRY_SCHEMA = {probatio.Required(ATTR_CONFIG_ENTRY_ID): cv.string}

ADD_PRODUCT_SCHEMA = probatio.All(
    probatio.Schema(
        {
            **ENTRY_SCHEMA,
            probatio.Optional(JumboServiceArgument.SKU): cv.string,
            probatio.Optional(JumboServiceArgument.BARCODE): cv.string,
            probatio.Optional(JumboServiceArgument.NAME): cv.string,
            probatio.Optional(JumboServiceArgument.QUANTITY, default=1): probatio.All(
                probatio.Coerce(int), probatio.Range(min=1, max=99)
            ),
            probatio.Optional(
                JumboServiceArgument.PREFER_PREVIOUSLY_BOUGHT
            ): cv.boolean,
        }
    ),
    probatio.ExactlyOne(
        JumboServiceArgument.SKU,
        JumboServiceArgument.BARCODE,
        JumboServiceArgument.NAME,
    ),
)
REMOVE_PRODUCT_SCHEMA = probatio.Schema(
    {
        **ENTRY_SCHEMA,
        probatio.Required(JumboServiceArgument.SKU): cv.string,
        probatio.Optional(JumboServiceArgument.QUANTITY): probatio.All(
            probatio.Coerce(int), probatio.Range(min=1, max=99)
        ),
    }
)
EMPTY_BASKET_SCHEMA = probatio.Schema(ENTRY_SCHEMA)
SEARCH_PRODUCTS_SCHEMA = probatio.Schema(
    {
        **ENTRY_SCHEMA,
        probatio.Required(JumboServiceArgument.QUERY): cv.string,
        probatio.Optional(JumboServiceArgument.LIMIT, default=10): probatio.All(
            probatio.Coerce(int), probatio.Range(min=1, max=50)
        ),
    }
)

GET_PRODUCT_SCHEMA = probatio.All(
    probatio.Schema(
        {
            **ENTRY_SCHEMA,
            probatio.Optional(JumboServiceArgument.SKU): cv.string,
            probatio.Optional(JumboServiceArgument.BARCODE): cv.string,
        }
    ),
    probatio.ExactlyOne(JumboServiceArgument.SKU, JumboServiceArgument.BARCODE),
)

ADD_LIST_TO_BASKET_SCHEMA = probatio.All(
    probatio.Schema(
        {
            **ENTRY_SCHEMA,
            probatio.Optional(JumboServiceArgument.LIST_ID): cv.string,
            probatio.Optional(JumboServiceArgument.LIST_NAME): cv.string,
        }
    ),
    probatio.ExactlyOne(JumboServiceArgument.LIST_ID, JumboServiceArgument.LIST_NAME),
)

PRODUCT_FIELDS = (
    JumboServiceArgument.SKU,
    JumboServiceArgument.BARCODE,
    JumboServiceArgument.NAME,
)
WATCH_PRODUCT_SCHEMA = probatio.All(
    probatio.Schema(
        {
            **ENTRY_SCHEMA,
            **{probatio.Optional(field): cv.string for field in PRODUCT_FIELDS},
        }
    ),
    probatio.ExactlyOne(*PRODUCT_FIELDS),
)
GET_PRICE_HISTORY_SCHEMA = probatio.Schema(
    {
        **ENTRY_SCHEMA,
        probatio.Optional(JumboServiceArgument.SKU): cv.string,
        probatio.Optional(JumboServiceArgument.DAYS, default=30): probatio.All(
            probatio.Coerce(int), probatio.Range(min=1, max=HISTORY_DAYS)
        ),
    }
)
ADD_MISSING_TO_BASKET_SCHEMA = probatio.Schema(
    {
        **ENTRY_SCHEMA,
        probatio.Optional(
            JumboServiceArgument.INCLUDE_SUBSTITUTED, default=False
        ): cv.boolean,
    }
)

GET_RESTOCK_SUGGESTIONS_SCHEMA = probatio.Schema(
    {
        **ENTRY_SCHEMA,
        probatio.Optional(
            JumboServiceArgument.DAYS, default=RESTOCK_DAYS_AHEAD
        ): probatio.All(probatio.Coerce(int), probatio.Range(min=1, max=60)),
        probatio.Optional(
            JumboServiceArgument.ADD_TO_BASKET, default=False
        ): cv.boolean,
    }
)
GET_ALTERNATIVES_SCHEMA = probatio.Schema(
    {**ENTRY_SCHEMA, probatio.Required(JumboServiceArgument.SKU): cv.string}
)
SWAP_PRODUCT_SCHEMA = probatio.Schema(
    {
        **ENTRY_SCHEMA,
        probatio.Required(JumboServiceArgument.SKU): cv.string,
        probatio.Required(JumboServiceArgument.NEW_SKU): cv.string,
        probatio.Optional(JumboServiceArgument.QUANTITY): probatio.All(
            probatio.Coerce(int), probatio.Range(min=1, max=99)
        ),
    }
)

GET_DELIVERY_SLOTS_SCHEMA = probatio.Schema(
    {
        **ENTRY_SCHEMA,
        probatio.Optional(
            JumboServiceArgument.DAYS, default=DELIVERY_SLOTS_DAYS
        ): probatio.All(probatio.Coerce(int), probatio.Range(min=1, max=14)),
    }
)
SEARCH_RECIPES_SCHEMA = probatio.Schema(
    {
        **ENTRY_SCHEMA,
        probatio.Required(JumboServiceArgument.QUERY): cv.string,
        probatio.Optional(JumboServiceArgument.LIMIT, default=5): probatio.All(
            probatio.Coerce(int), probatio.Range(min=1, max=25)
        ),
    }
)
RECIPE_FIELDS = (
    JumboServiceArgument.RECIPE_ID,
    JumboServiceArgument.URL,
    JumboServiceArgument.QUERY,
)
ADD_RECIPE_TO_BASKET_SCHEMA = probatio.All(
    probatio.Schema(
        {
            **ENTRY_SCHEMA,
            **{probatio.Optional(field): cv.string for field in RECIPE_FIELDS},
            probatio.Optional(JumboServiceArgument.PORTIONS): probatio.All(
                probatio.Coerce(int), probatio.Range(min=1, max=20)
            ),
            probatio.Optional(JumboServiceArgument.ONLY_MISSING, default=False): (
                cv.boolean
            ),
            probatio.Optional(JumboServiceArgument.SKIP_SKUS, default=[]): probatio.All(
                cv.ensure_list, [cv.string]
            ),
        }
    ),
    probatio.ExactlyOne(*RECIPE_FIELDS),
)

GET_SPENDING_SCHEMA = probatio.Schema(
    {
        **ENTRY_SCHEMA,
        probatio.Optional(JumboServiceArgument.MONTHS, default=6): probatio.All(
            probatio.Coerce(int), probatio.Range(min=1, max=SPENDING_MONTHS)
        ),
    }
)
PLAN_MEAL_SCHEMA = probatio.All(
    probatio.Schema(
        {
            **ENTRY_SCHEMA,
            probatio.Required(JumboServiceArgument.DATE): cv.date,
            **{probatio.Optional(field): cv.string for field in RECIPE_FIELDS},
            probatio.Optional(JumboServiceArgument.PORTIONS): probatio.All(
                probatio.Coerce(int), probatio.Range(min=1, max=20)
            ),
        }
    ),
    probatio.ExactlyOne(*RECIPE_FIELDS),
)
UNPLAN_MEAL_SCHEMA = probatio.All(
    probatio.Schema(
        {
            **ENTRY_SCHEMA,
            probatio.Optional(JumboServiceArgument.MEAL_ID): cv.string,
            probatio.Optional(JumboServiceArgument.DATE): cv.date,
        }
    ),
    probatio.ExactlyOne(JumboServiceArgument.MEAL_ID, JumboServiceArgument.DATE),
)
DATE_RANGE_SCHEMA = {
    probatio.Optional(JumboServiceArgument.START_DATE): cv.date,
    probatio.Optional(JumboServiceArgument.END_DATE): cv.date,
}
GET_MEAL_PLAN_SCHEMA = probatio.Schema({**ENTRY_SCHEMA, **DATE_RANGE_SCHEMA})
ADD_MEAL_PLAN_TO_BASKET_SCHEMA = probatio.Schema(
    {
        **ENTRY_SCHEMA,
        **DATE_RANGE_SCHEMA,
        probatio.Optional(JumboServiceArgument.ONLY_MISSING, default=False): (
            cv.boolean
        ),
        probatio.Optional(JumboServiceArgument.SKIP_SKUS, default=[]): probatio.All(
            cv.ensure_list, [cv.string]
        ),
    }
)

SCAN_PRODUCT_SCHEMA = probatio.Schema(
    {
        **ENTRY_SCHEMA,
        probatio.Required(JumboServiceArgument.BARCODE): cv.string,
        probatio.Optional(JumboServiceArgument.TO, default=ScanTarget.BASKET): (
            probatio.Coerce(ScanTarget)
        ),
        probatio.Optional(JumboServiceArgument.QUANTITY, default=1): probatio.All(
            probatio.Coerce(int), probatio.Range(min=1, max=99)
        ),
        probatio.Optional(JumboServiceArgument.TODO_ENTITY): cv.entity_domain(
            TODO_DOMAIN
        ),
    }
)

LIST_PAGE_SIZE = 50
LISTS_PAGE_SIZE = 25
LIST_QUANTITY_UNITS = {None, "pieces"}


def _entry(call: ServiceCall) -> JumboConfigEntry:
    entry: JumboConfigEntry = service.async_get_config_entry(
        call.hass, DOMAIN, call.data[ATTR_CONFIG_ENTRY_ID]
    )
    return entry


async def _async_add_product(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    data = entry.runtime_data
    with jumbo_errors(call.hass, entry):
        if JumboServiceArgument.NAME in call.data:
            match = await async_match_product(
                entry,
                call.data[JumboServiceArgument.NAME],
                prefer_previously_bought=call.data.get(
                    JumboServiceArgument.PREFER_PREVIOUSLY_BOUGHT,
                    prefers_previously_bought(entry),
                ),
            )
        elif JumboServiceArgument.SKU in call.data:
            match = ProductMatch(
                product=await async_get_product(
                    data.client, call.data[JumboServiceArgument.SKU]
                )
            )
        else:
            match = ProductMatch(
                product=await async_get_product_by_barcode(
                    data.client, call.data[JumboServiceArgument.BARCODE], orderable=True
                )
            )
        basket = await data.basket.async_add_product(
            match.product.sku, call.data[JumboServiceArgument.QUANTITY]
        )
    line = basket.line_for_sku(match.product.sku)
    return {
        "product": product_to_json(match.product),
        "quantity": int(line.quantity) if line else 0,
        "previously_bought": match.previously_bought,
        "alternatives": [product_to_json(product) for product in match.alternatives],
    }


async def _async_remove_product(call: ServiceCall) -> None:
    entry = _entry(call)
    sku = call.data[JumboServiceArgument.SKU]
    basket = entry.runtime_data.basket
    if (line := basket.data.line_for_sku(sku)) is None:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="product_not_in_basket",
            translation_placeholders={"product": sku},
        )
    remove = call.data.get(JumboServiceArgument.QUANTITY)
    quantity = 0 if remove is None else max(int(line.quantity) - remove, 0)
    with jumbo_errors(call.hass, entry):
        await basket.async_set_quantity(sku, quantity)


async def _async_empty_basket(call: ServiceCall) -> None:
    entry = _entry(call)
    with jumbo_errors(call.hass, entry):
        await entry.runtime_data.basket.async_empty()


async def _async_search_products(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    with jumbo_errors(call.hass, entry):
        result = await entry.runtime_data.client.search(
            call.data[JumboServiceArgument.QUERY],
            limit=call.data[JumboServiceArgument.LIMIT],
        )
    return {"products": [product_to_json(product) for product in result.products]}


async def _async_get_product(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    client = entry.runtime_data.client
    with jumbo_errors(call.hass, entry):
        if JumboServiceArgument.SKU in call.data:
            sku = call.data[JumboServiceArgument.SKU]
        else:
            barcode = call.data[JumboServiceArgument.BARCODE]
            sku = (await async_get_product_by_barcode(client, barcode)).sku
        product = await async_get_product_detail(client, sku)
    return product_detail_to_json(product)


def _list_quantity(item: ProductListItem) -> int:
    """Return how many of a product a list asks for; 1 for weights and the unknown."""
    quantity = item.quantity
    if quantity is None or quantity.unit not in LIST_QUANTITY_UNITS:
        return 1
    return max(math.ceil(quantity.amount), 1)


def _item_title(items: dict[str, ProductListItem], sku: str) -> str | None:
    item = items.get(sku)
    return item.product.title if item and item.product else None


async def _async_get_list_items(
    client: Jumbo, list_id: str
) -> tuple[str | None, list[str], dict[str, ProductListItem]]:
    """Return the title, the SKUs and the known items of a product list."""
    try:
        skus = await client.get_product_list_skus(list_id)
    except JumboResponseError as err:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="list_not_found",
            translation_placeholders={"list": list_id},
        ) from err
    title: str | None = None
    items: dict[str, ProductListItem] = {}
    offset = 0
    while True:
        page = await client.get_product_list(
            list_id, offset=offset, limit=LIST_PAGE_SIZE
        )
        title = page.title
        items.update((item.sku, item) for item in page.items if item.sku)
        offset += len(page.items)
        if not page.items or offset >= (page.products_count or 0):
            return title, skus, items


async def _async_get_product_lists(client: Jumbo) -> list[ProductList]:
    """Return the favourites and all own product lists of the customer."""
    offset = 0
    lists: list[ProductList] = []
    while True:
        page = await client.get_product_lists(offset=offset, limit=LISTS_PAGE_SIZE)
        if not offset:
            lists.extend(page.favourite_lists.items)
        lists.extend(page.customer_lists.items)
        offset += len(page.customer_lists.items)
        if not page.customer_lists.items or offset >= (page.customer_lists.total or 0):
            return lists


def _list_id_by_name(lists: list[ProductList], name: str) -> str:
    """Return the ID of the only list with a name, ignoring case."""
    wanted = name.strip().casefold()
    matches = [
        product_list.id
        for product_list in lists
        if (product_list.title or "").strip().casefold() == wanted
    ]
    if not matches:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="list_name_not_found",
            translation_placeholders={
                "name": name,
                "lists": ", ".join(
                    product_list.title for product_list in lists if product_list.title
                ),
            },
        )
    if len(matches) > 1:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="list_name_ambiguous",
            translation_placeholders={"name": name, "ids": ", ".join(matches)},
        )
    return matches[0]


async def _async_add_list_to_basket(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    data = entry.runtime_data
    if JumboServiceArgument.LIST_ID in call.data:
        list_id = call.data[JumboServiceArgument.LIST_ID]
    else:
        with jumbo_errors(call.hass, entry):
            lists = await _async_get_product_lists(data.client)
        list_id = _list_id_by_name(lists, call.data[JumboServiceArgument.LIST_NAME])
    with jumbo_errors(call.hass, entry):
        title, skus, items = await _async_get_list_items(data.client, list_id)
    added: dict[str, int] = {}
    skipped: list[str] = []
    for sku in skus:
        item = items.get(sku)
        if item and item.product and not is_available(item.product):
            skipped.append(sku)
        elif sku not in added:
            added[sku] = _list_quantity(item) if item else 1
    if not added:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="list_nothing_to_add",
            translation_placeholders={"list": title or list_id},
        )
    with jumbo_errors(call.hass, entry):
        try:
            await data.basket.async_add_products(added)
        except JumboBasketError as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="basket_refused",
                translation_placeholders={"list": title or list_id},
            ) from err
    return {
        "list": title,
        "list_id": list_id,
        "added": [
            {"sku": sku, "title": _item_title(items, sku), "quantity": quantity}
            for sku, quantity in added.items()
        ],
        "skipped": [{"sku": sku, "title": _item_title(items, sku)} for sku in skipped],
    }


def _prices(entry: JumboConfigEntry) -> JumboPriceCoordinator:
    if (prices := entry.runtime_data.prices) is None:
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="price_tracking_disabled"
        )
    return prices


async def _async_watch_product(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    prices = _prices(entry)
    client = entry.runtime_data.client
    with jumbo_errors(call.hass, entry):
        if JumboServiceArgument.SKU in call.data:
            product = await async_get_product(
                client, call.data[JumboServiceArgument.SKU]
            )
        elif JumboServiceArgument.BARCODE in call.data:
            product = await async_get_product_by_barcode(
                client, call.data[JumboServiceArgument.BARCODE]
            )
        else:
            product = (
                await async_match_product(
                    entry,
                    call.data[JumboServiceArgument.NAME],
                    prefer_previously_bought=prefers_previously_bought(entry),
                )
            ).product
    prices.async_watch(product)
    return {"product": product_to_json(product), "watched": list(prices.data.watched)}


def _watched_sku(prices: JumboPrices, name: str) -> str:
    """Return the SKU of the watched product that matches a name best."""
    watched = [
        Product(sku=sku, title=product.title)
        for sku in prices.watched
        if (product := prices.products.get(sku))
    ]
    if not (matches := match_products(watched, name)):
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="product_not_watched",
            translation_placeholders={"product": name},
        )
    return matches[0].sku


async def _async_unwatch_product(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    prices = _prices(entry)
    if JumboServiceArgument.NAME in call.data:
        sku = _watched_sku(prices.data, call.data[JumboServiceArgument.NAME])
    elif JumboServiceArgument.SKU in call.data:
        sku = call.data[JumboServiceArgument.SKU]
    else:
        with jumbo_errors(call.hass, entry):
            sku = (
                await async_get_product_by_barcode(
                    entry.runtime_data.client, call.data[JumboServiceArgument.BARCODE]
                )
            ).sku
    if sku not in prices.data.watched:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="product_not_watched",
            translation_placeholders={"product": sku},
        )
    prices.async_unwatch(sku)
    return {"sku": sku, "watched": list(prices.data.watched)}


async def _async_get_price_history(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    data = _prices(entry).data
    days = call.data[JumboServiceArgument.DAYS]
    if JumboServiceArgument.SKU not in call.data:
        return price_overview_to_json(data, days)
    sku = call.data[JumboServiceArgument.SKU]
    if (product := data.products.get(sku)) is None:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="product_not_tracked",
            translation_placeholders={"product": sku},
        )
    return product_prices_to_json(data, product, days, history=True)


async def _async_add_missing_to_basket(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    data = entry.runtime_data
    if (missing := data.orders.data.last_order_missing) is None:
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="no_delivered_order"
        )
    products = [
        *missing.missing,
        *(
            missing.substituted
            if call.data[JumboServiceArgument.INCLUDE_SUBSTITUTED]
            else ()
        ),
    ]
    if not products:
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="nothing_missing"
        )
    added: dict[str, int] = {}
    titles: dict[str, str | None] = {}
    for product in products:
        added[product.sku] = added.get(product.sku, 0) + product.basket_quantity
        titles[product.sku] = product.title
    with jumbo_errors(call.hass, entry):
        await data.basket.async_add_products(added)
    return {
        "order_id": missing.order_id,
        "added": [
            {"sku": sku, "title": titles[sku], "quantity": quantity}
            for sku, quantity in added.items()
        ],
    }


async def _async_get_restock_suggestions(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    days = call.data[JumboServiceArgument.DAYS]
    products = restock_suggestions(entry, days)
    if not call.data[JumboServiceArgument.ADD_TO_BASKET]:
        return {"products": products}
    data = entry.runtime_data
    wanted = [
        prediction
        for prediction in restock_due(entry, days)
        if not in_basket(entry, prediction.sku)
    ]
    found: dict[str, Product] = {}
    if wanted:
        with jumbo_errors(call.hass, entry):
            found = {
                product.sku: product
                for product in await data.client.get_products(
                    [prediction.sku for prediction in wanted]
                )
            }
    added = [
        prediction
        for prediction in wanted
        if prediction.sku in found and is_available(found[prediction.sku])
    ]
    if added:
        with jumbo_errors(call.hass, entry):
            await data.basket.async_add_products(
                {prediction.sku: prediction.quantity for prediction in added}
            )
    return {
        "products": products,
        "added": [
            {
                "sku": prediction.sku,
                "title": prediction.title,
                "quantity": prediction.quantity,
            }
            for prediction in added
        ],
        "skipped": [
            {"sku": prediction.sku, "title": prediction.title}
            for prediction in wanted
            if prediction not in added
        ],
    }


async def _async_get_delivery_slots(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    with jumbo_errors(call.hass, entry):
        days = await entry.runtime_data.client.get_delivery_periods()
    return slots_response(
        delivery_slots(days), dt_util.utcnow(), call.data[JumboServiceArgument.DAYS]
    )


async def _async_get_alternatives(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    with jumbo_errors(call.hass, entry):
        products = await entry.runtime_data.client.get_product_alternatives(
            call.data[JumboServiceArgument.SKU]
        )
    return {"alternatives": [product_to_json(product) for product in products]}


async def _async_swap_product(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    sku = call.data[JumboServiceArgument.SKU]
    new_sku = call.data[JumboServiceArgument.NEW_SKU]
    basket = entry.runtime_data.basket
    if (line := basket.data.line_for_sku(sku)) is None:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="product_not_in_basket",
            translation_placeholders={"product": sku},
        )
    quantity = call.data.get(JumboServiceArgument.QUANTITY, int(line.quantity))
    with jumbo_errors(call.hass, entry):
        swapped = await basket.async_swap(line.id, new_sku, quantity)
    new_line = swapped.line_for_sku(new_sku)
    return {
        "product": (
            product_to_json(new_line.details)
            if new_line is not None and new_line.details is not None
            else None
        ),
        "quantity": int(new_line.quantity) if new_line is not None else 0,
    }


async def _async_search_recipes(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    with jumbo_errors(call.hass, entry):
        result = await entry.runtime_data.client.search_recipes(
            call.data[JumboServiceArgument.QUERY],
            limit=call.data[JumboServiceArgument.LIMIT],
        )
    return {
        "recipes": [recipe_summary_to_json(recipe) for recipe in result.recipes],
        "total": result.count,
    }


async def _async_add_recipe_to_basket(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    with jumbo_errors(call.hass, entry):
        recipe = await async_find_recipe(
            entry.runtime_data.client,
            recipe_id=call.data.get(JumboServiceArgument.RECIPE_ID),
            url=call.data.get(JumboServiceArgument.URL),
            query=call.data.get(JumboServiceArgument.QUERY),
            portions=call.data.get(JumboServiceArgument.PORTIONS),
        )
        result = await async_add_recipe_to_basket(
            entry,
            recipe,
            only_missing=call.data[JumboServiceArgument.ONLY_MISSING],
            skip_skus=call.data[JumboServiceArgument.SKIP_SKUS],
        )
    return result.as_dict()


async def _async_plan_meal(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    with jumbo_errors(call.hass, entry):
        meal = await async_plan_meal(
            entry,
            call.data[JumboServiceArgument.DATE],
            recipe_id=call.data.get(JumboServiceArgument.RECIPE_ID),
            url=call.data.get(JumboServiceArgument.URL),
            query=call.data.get(JumboServiceArgument.QUERY),
            portions=call.data.get(JumboServiceArgument.PORTIONS),
        )
    return meal.as_dict()


async def _async_unplan_meal(call: ServiceCall) -> ServiceResponse:
    meal_plan = _entry(call).runtime_data.meal_plan
    if (meal_id := call.data.get(JumboServiceArgument.MEAL_ID)) is not None:
        meals = [meal_plan.get(meal_id)]
    else:
        day = call.data[JumboServiceArgument.DATE]
        meals = meal_plan.between(day, day)
    removed = await meal_plan.async_remove(meals)
    return {"removed": [meal.as_dict() for meal in removed]}


async def _async_get_meal_plan(call: ServiceCall) -> ServiceResponse:
    meal_plan = _entry(call).runtime_data.meal_plan
    start, end = meal_plan_period(
        call.data.get(JumboServiceArgument.START_DATE),
        call.data.get(JumboServiceArgument.END_DATE),
    )
    return {"meals": [meal.as_dict() for meal in meal_plan.between(start, end)]}


async def _async_add_meal_plan_to_basket(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    start, end = meal_plan_period(
        call.data.get(JumboServiceArgument.START_DATE),
        call.data.get(JumboServiceArgument.END_DATE),
    )
    with jumbo_errors(call.hass, entry):
        result = await async_add_meal_plan_to_basket(
            entry,
            start,
            end,
            only_missing=call.data[JumboServiceArgument.ONLY_MISSING],
            skip_skus=call.data[JumboServiceArgument.SKIP_SKUS],
        )
    return result.as_dict()


async def _async_scan_product(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    data = entry.runtime_data
    target = call.data[JumboServiceArgument.TO]
    quantity = call.data[JumboServiceArgument.QUANTITY]
    if target is ScanTarget.TODO and JumboServiceArgument.TODO_ENTITY not in call.data:
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="todo_entity_missing"
        )
    with jumbo_errors(call.hass, entry):
        product = await async_get_product_by_barcode(
            data.client,
            call.data[JumboServiceArgument.BARCODE],
            orderable=target is ScanTarget.BASKET,
        )
        if target is ScanTarget.BASKET:
            basket = await data.basket.async_add_product(product.sku, quantity)
            line = basket.line_for_sku(product.sku)
            quantity = int(line.quantity) if line else 0
        elif target is ScanTarget.LIST:
            await data.client.add_shopping_list_item(sku=product.sku)
            await data.shopping_list.async_request_refresh()
    if target is ScanTarget.TODO:
        title = product.title or product.sku
        await call.hass.services.async_call(
            TODO_DOMAIN,
            TodoServices.ADD_ITEM,
            {
                ATTR_ENTITY_ID: call.data[JumboServiceArgument.TODO_ENTITY],
                ATTR_ITEM: f"{quantity}x {title}" if quantity > 1 else title,
            },
            blocking=True,
            context=call.context,
        )
    return {
        "product": {**product_to_json(product), "ean": product.ean},
        "to": target.value,
        "quantity": quantity,
    }


@callback
async def _async_get_spending(call: ServiceCall) -> ServiceResponse:
    entry = _entry(call)
    return entry.runtime_data.spending.data.to_json(
        call.data[JumboServiceArgument.MONTHS], monthly_budget(entry)
    )


def async_setup_services(hass: HomeAssistant) -> None:
    """Register the actions of the Jumbo integration."""
    hass.services.async_register(
        DOMAIN,
        JumboService.ADD_PRODUCT,
        _async_add_product,
        schema=ADD_PRODUCT_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.REMOVE_PRODUCT,
        _async_remove_product,
        schema=REMOVE_PRODUCT_SCHEMA,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.EMPTY_BASKET,
        _async_empty_basket,
        schema=EMPTY_BASKET_SCHEMA,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.SEARCH_PRODUCTS,
        _async_search_products,
        schema=SEARCH_PRODUCTS_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.GET_PRODUCT,
        _async_get_product,
        schema=GET_PRODUCT_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.ADD_LIST_TO_BASKET,
        _async_add_list_to_basket,
        schema=ADD_LIST_TO_BASKET_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.WATCH_PRODUCT,
        _async_watch_product,
        schema=WATCH_PRODUCT_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.UNWATCH_PRODUCT,
        _async_unwatch_product,
        schema=WATCH_PRODUCT_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.GET_PRICE_HISTORY,
        _async_get_price_history,
        schema=GET_PRICE_HISTORY_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.ADD_MISSING_TO_BASKET,
        _async_add_missing_to_basket,
        schema=ADD_MISSING_TO_BASKET_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.GET_RESTOCK_SUGGESTIONS,
        _async_get_restock_suggestions,
        schema=GET_RESTOCK_SUGGESTIONS_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.GET_DELIVERY_SLOTS,
        _async_get_delivery_slots,
        schema=GET_DELIVERY_SLOTS_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.SEARCH_RECIPES,
        _async_search_recipes,
        schema=SEARCH_RECIPES_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.GET_ALTERNATIVES,
        _async_get_alternatives,
        schema=GET_ALTERNATIVES_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.SWAP_PRODUCT,
        _async_swap_product,
        schema=SWAP_PRODUCT_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.ADD_RECIPE_TO_BASKET,
        _async_add_recipe_to_basket,
        schema=ADD_RECIPE_TO_BASKET_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.GET_SPENDING,
        _async_get_spending,
        schema=GET_SPENDING_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.PLAN_MEAL,
        _async_plan_meal,
        schema=PLAN_MEAL_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.UNPLAN_MEAL,
        _async_unplan_meal,
        schema=UNPLAN_MEAL_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.GET_MEAL_PLAN,
        _async_get_meal_plan,
        schema=GET_MEAL_PLAN_SCHEMA,
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.ADD_MEAL_PLAN_TO_BASKET,
        _async_add_meal_plan_to_basket,
        schema=ADD_MEAL_PLAN_TO_BASKET_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        JumboService.SCAN_PRODUCT,
        _async_scan_product,
        schema=SCAN_PRODUCT_SCHEMA,
        supports_response=SupportsResponse.OPTIONAL,
    )
