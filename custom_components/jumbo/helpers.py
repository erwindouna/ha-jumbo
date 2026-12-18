"""Helpers shared by the entities, actions and websocket commands of Jumbo."""

from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass, field
from decimal import Decimal
import re
from typing import Any

from aiojumbo import (
    Basket,
    CustomerPromotion,
    Jumbo,
    JumboAuthenticationError,
    JumboConnectionError,
    JumboError,
    MinimumOrderValue,
    Money,
    OrderEta,
    OrderSummary,
    Product,
    ProductDetail,
)
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.util import dt as dt_util
from homeassistant.util.json import JsonValueType

from .const import (
    CONF_MONTHLY_BUDGET,
    CONF_PREFER_PREVIOUSLY_BOUGHT,
    DEFAULT_MONTHLY_BUDGET,
    DEFAULT_PREFER_PREVIOUSLY_BOUGHT,
    DOMAIN,
    WEBSITE_URL,
)
from .coordinator import JUMBO_TIME_ZONE, JumboConfigEntry, JumboOrders, order_stage
from .matching import is_available, match_previously_bought
from .missing import MissingProducts
from .restock import RestockPrediction, due

SKU_PATTERN = re.compile(r"\d+[A-Z]{2,5}")
BARCODE_PATTERN = re.compile(r"\d{8}|\d{12,14}")
MAX_ALTERNATIVES = 5


@dataclass(frozen=True, kw_only=True)
class ProductMatch:
    """The product found for a name, and the other products that matched."""

    product: Product
    previously_bought: bool = False
    alternatives: list[Product] = field(default_factory=list)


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


def _not_found(text: str) -> ServiceValidationError:
    return ServiceValidationError(
        translation_domain=DOMAIN,
        translation_key="product_not_found",
        translation_placeholders={"product": text},
    )


async def async_get_product(client: Jumbo, sku: str) -> Product:
    """Return the product with a SKU."""
    if not (products := await client.get_products([sku])):
        raise _not_found(sku)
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


def prefers_previously_bought(entry: JumboConfigEntry) -> bool:
    """Return whether names should match the products bought before first."""
    return bool(
        entry.options.get(
            CONF_PREFER_PREVIOUSLY_BOUGHT, DEFAULT_PREFER_PREVIOUSLY_BOUGHT
        )
    )


async def async_get_product_by_barcode(
    client: Jumbo, barcode: str, *, orderable: bool = False
) -> Product:
    """Return the product with a barcode; only one that can be ordered if asked."""
    try:
        product = await client.get_product_by_barcode(barcode)
    except ValueError as err:
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="invalid_barcode",
            translation_placeholders={"barcode": barcode},
        ) from err
    if product is None:
        raise _not_found(barcode)
    if orderable and not is_available(product):
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="product_not_orderable",
            translation_placeholders={"product": product.title or barcode},
        )
    return product


async def async_match_product(
    entry: JumboConfigEntry, name: str, *, prefer_previously_bought: bool
) -> ProductMatch:
    """Return the product for a name, from the products bought before if allowed."""
    data = entry.runtime_data
    if prefer_previously_bought and (
        matches := match_previously_bought(data.earlier_bought.data, name)
    ):
        return ProductMatch(
            product=matches[0],
            previously_bought=True,
            alternatives=matches[1 : MAX_ALTERNATIVES + 1],
        )
    result = await data.client.search(name)
    if not (found := [product for product in result.products if product.orderable]):
        raise _not_found(name)
    return ProductMatch(product=found[0], alternatives=found[1 : MAX_ALTERNATIVES + 1])


async def async_resolve_product(entry: JumboConfigEntry, text: str) -> ProductMatch:
    """Return the product for free text: a SKU, a barcode or a name."""
    if BARCODE_PATTERN.fullmatch(text):
        return ProductMatch(
            product=await async_get_product_by_barcode(
                entry.runtime_data.client, text, orderable=True
            )
        )
    if SKU_PATTERN.fullmatch(text) and (
        products := await entry.runtime_data.client.get_products([text])
    ):
        return ProductMatch(product=products[0])
    return await async_match_product(
        entry, text, prefer_previously_bought=prefers_previously_bought(entry)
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
        "department": product.root_category,
        "image": product.image,
        "link": f"{WEBSITE_URL}{link}" if link and link.startswith("/") else link,
        "price": price.price if price else None,
        "promo_price": price.promo_price if price else None,
        "unit_price": (
            {"price": unit_price.price, "unit": unit_price.unit} if unit_price else None
        ),
        "available": is_available(product),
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


def _eta_to_json(eta: OrderEta) -> dict[str, Any]:
    window = eta.estimated_delivery_window
    return {
        "state": eta.state.lower() if eta.state else None,
        "stops_ahead": eta.number_of_stops_ahead,
        "start": window.start_date_time if window else None,
        "end": window.end_date_time if window else None,
    }


def _order_to_json(
    order: OrderSummary, eta: OrderEta | None, missing: MissingProducts | None
) -> dict[str, Any]:
    reservation = order.reservation
    stage = order_stage(order)
    return {
        "id": order.order_id,
        "status": order.status.lower() if order.status else None,
        "stage": stage.value if stage else None,
        "delivery_type": order.fulfilment_type.lower()
        if order.fulfilment_type
        else None,
        "start": reservation.start_date_time if reservation else None,
        "end": reservation.end_date_time if reservation else None,
        "cutoff": reservation.cutoff_date_time if reservation else None,
        "delivery_date": order.delivery_date,
        "total": _money(order.total_to_pay),
        "currency": order.total_to_pay.currency if order.total_to_pay else None,
        "eta": _eta_to_json(eta) if eta else None,
        "missing": missing.as_dict() if missing else None,
    }


def orders_to_json(orders: JumboOrders) -> dict[str, Any]:
    """Return the orders the way the panel gets them.

    The ETA comes with the next order, the missing products with the last one.
    """
    next_id = orders.next_order.order_id if orders.next_order else None
    missing = orders.last_order_missing
    return {
        "orders": [
            _order_to_json(
                order,
                orders.eta if order.order_id == next_id else None,
                missing if missing and missing.order_id == order.order_id else None,
            )
            for order in orders.orders
        ]
    }


def promotion_to_json(promotion: CustomerPromotion) -> dict[str, Any]:
    """Return a personal promotion the way the panel gets it."""
    return {
        "id": promotion.id,
        "title": promotion.title,
        "description": promotion.description,
        "start": promotion.personalized_start_date or promotion.start_date,
        "end": promotion.personalized_end_date or promotion.expiration_date,
    }


def restock_due(entry: JumboConfigEntry, days: int) -> list[RestockPrediction]:
    """Return the products expected to run out within a number of days."""
    return due(
        entry.runtime_data.restock.data, dt_util.now(JUMBO_TIME_ZONE).date(), days
    )


def in_basket(entry: JumboConfigEntry, sku: str) -> bool:
    """Return whether a product is in the basket."""
    return entry.runtime_data.basket.data.line_for_sku(sku) is not None


def restock_suggestions(entry: JumboConfigEntry, days: int) -> list[JsonValueType]:
    """Return the products expected to run out within a number of days as JSON."""
    return [
        prediction.to_json(in_basket=in_basket(entry, prediction.sku))
        for prediction in restock_due(entry, days)
    ]


def monthly_budget(entry: JumboConfigEntry) -> Decimal | None:
    """Return the monthly budget of an entry, or None when it has none."""
    budget = entry.options.get(CONF_MONTHLY_BUDGET, DEFAULT_MONTHLY_BUDGET)
    return Decimal(str(budget)) if budget else None
