"""Helpers shared by the entities, actions and websocket commands of Jumbo."""

from collections.abc import Iterator
from contextlib import contextmanager
import re
from typing import Any

from aiojumbo import (
    Basket,
    Jumbo,
    JumboAuthenticationError,
    JumboConnectionError,
    JumboError,
    MinimumOrderValue,
    Money,
    Product,
    ProductDetail,
)
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError

from .const import DOMAIN, WEBSITE_URL
from .coordinator import JumboConfigEntry

SKU_PATTERN = re.compile(r"\d+[A-Z]{2,5}")


@contextmanager
def jumbo_errors(hass: HomeAssistant, entry: JumboConfigEntry) -> Iterator[None]:
    """Turn the errors of the Jumbo client into translated errors."""
    try:
        yield
    except JumboAuthenticationError as err:
        entry.async_start_reauth(hass)
        raise HomeAssistantError(
            translation_domain=DOMAIN, translation_key="auth_failed"
        ) from err
    except JumboConnectionError as err:
        raise HomeAssistantError(
            translation_domain=DOMAIN, translation_key="cannot_connect"
        ) from err
    except JumboError as err:
        raise HomeAssistantError(
            translation_domain=DOMAIN, translation_key="request_refused"
        ) from err


async def async_get_product(client: Jumbo, sku: str) -> Product:
    """Return the product with a SKU."""
    if not (products := await client.get_products([sku])):
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="product_not_found",
            translation_placeholders={"product": sku},
        )
    return products[0]


async def async_get_product_detail(client: Jumbo, sku: str) -> ProductDetail:
    """Return the details of the product with a SKU."""
    if (product := await client.get_product(sku)) is None:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="product_not_found",
            translation_placeholders={"product": sku},
        )
    return product


async def async_find_product(client: Jumbo, terms: str) -> Product:
    """Return the first product that can be ordered for a name or barcode."""
    if (product := await client.find_product(terms)) is None:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="product_not_found",
            translation_placeholders={"product": terms},
        )
    return product


async def async_resolve_product(client: Jumbo, text: str) -> Product:
    """Return the product for free text: a SKU, a barcode or a name."""
    if SKU_PATTERN.fullmatch(text) and (products := await client.get_products([text])):
        return products[0]
    return await async_find_product(client, text)


def product_available(product: Product) -> bool:
    """Return whether a product can be ordered now."""
    availability = product.availability
    return product.orderable and (
        availability is None or availability.is_available is not False
    )


def product_to_json(product: Product) -> dict[str, Any]:
    """Return a product the way the card and the actions get it."""
    price = product.price
    unit_price = price.price_per_unit if price else None
    quantity = product.quantity_details
    link = product.link
    return {
        "sku": product.sku,
        "title": product.title,
        "subtitle": product.subtitle,
        "brand": product.brand,
        "image": product.image,
        "link": f"{WEBSITE_URL}{link}" if link and link.startswith("/") else link,
        "price": price.price if price else None,
        "promo_price": price.promo_price if price else None,
        "unit_price": (
            {"price": unit_price.price, "unit": unit_price.unit} if unit_price else None
        ),
        "available": product_available(product),
        "quantity": (
            {
                "min": quantity.min_amount,
                "max": quantity.max_amount,
                "step": quantity.step_amount,
                "default": quantity.default_amount,
            }
            if quantity
            else None
        ),
    }


def product_detail_to_json(product: ProductDetail) -> dict[str, Any]:
    """Return a product with its details, for the detail view and the actions."""
    allergens = product.allergens
    nutri_score = product.nutri_score
    return {
        **product_to_json(product),
        "ean": product.ean,
        "description": product.description,
        "ingredients": product.ingredients or [],
        "allergens": {
            "contains": (allergens.contains if allergens else None) or [],
            "may_contain": (allergens.may_contain if allergens else None) or [],
        },
        "nutri_score": (
            nutri_score.value.upper() if nutri_score and nutri_score.value else None
        ),
        "storage": product.storage,
        "preparation": product.preparation_and_usage,
        "origin": product.origin,
        "safety_warning": product.safety_warning,
    }


def _money(money: Money | None) -> str | None:
    return str(money.amount) if money else None


def _minimum_order(minimum: MinimumOrderValue | None) -> dict[str, Any] | None:
    if minimum is None:
        return None
    return {
        "reached": minimum.is_reached,
        "amount": _money(minimum.minimum_order_value),
    }


def basket_to_json(basket: Basket) -> dict[str, Any]:
    """Return the basket the way the card gets it."""
    calculation = basket.calculation
    totals = calculation.totals if calculation else None
    total = totals.total_to_pay if totals else None
    minimum = calculation.minimum_order_value if calculation else None
    return {
        "lines": [
            {
                "id": line.id,
                "sku": line.sku,
                "quantity": line.quantity,
                "product": product_to_json(line.details) if line.details else None,
            }
            for line in basket.lines
        ],
        "line_count": len(basket.lines),
        "total": _money(total),
        "item_total": _money(totals.item_total) if totals else None,
        "discount": (
            _money(totals.discounts.total_discounts)
            if totals and totals.discounts
            else None
        ),
        "currency": total.currency if total else None,
        "minimum_order": {
            "home_delivery": _minimum_order(minimum.home_delivery if minimum else None),
            "collection": _minimum_order(minimum.collection if minimum else None),
        },
    }
