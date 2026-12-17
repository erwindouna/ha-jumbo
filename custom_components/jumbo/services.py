"""Actions for the Jumbo integration."""

from enum import StrEnum

from homeassistant.const import ATTR_CONFIG_ENTRY_ID
from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv, service
import probatio

from .const import DOMAIN
from .coordinator import JumboConfigEntry
from .helpers import (
    ProductMatch,
    async_find_product,
    async_get_product,
    async_get_product_detail,
    async_match_product,
    jumbo_errors,
    prefers_previously_bought,
    product_detail_to_json,
    product_to_json,
)


class JumboService(StrEnum):
    """Actions of the Jumbo integration."""

    ADD_PRODUCT = "add_product"
    REMOVE_PRODUCT = "remove_product"
    EMPTY_BASKET = "empty_basket"
    SEARCH_PRODUCTS = "search_products"
    GET_PRODUCT = "get_product"


class JumboServiceArgument(StrEnum):
    """Fields of the actions of the Jumbo integration."""

    SKU = "sku"
    BARCODE = "barcode"
    NAME = "name"
    QUANTITY = "quantity"
    PREFER_PREVIOUSLY_BOUGHT = "prefer_previously_bought"
    QUERY = "query"
    LIMIT = "limit"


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
                product=await async_find_product(
                    data.client, call.data[JumboServiceArgument.BARCODE]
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
            sku = (await async_find_product(client, barcode)).sku
        product = await async_get_product_detail(client, sku)
    return product_detail_to_json(product)


@callback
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
