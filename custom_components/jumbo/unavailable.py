"""Products in the basket that are not available, and what Jumbo suggests instead."""

from dataclasses import dataclass, field
from datetime import date
from enum import StrEnum
from typing import Any

from aiojumbo import Basket, Jumbo, JumboError, Product
from homeassistant.util import dt as dt_util

from .const import LOGGER
from .matching import is_available

MAX_ALTERNATIVES = 5


class AvailabilityChange(StrEnum):
    """How the availability of a product in the basket changed."""

    UNAVAILABLE = "unavailable"
    AVAILABLE_AGAIN = "available_again"


def alternative_to_json(product: Product) -> dict[str, Any]:
    """Return an alternative the short way the attributes and events show it."""
    price = product.price
    cents = (price.promo_price or price.price) if price else None
    return {
        "sku": product.sku,
        "title": product.title,
        "image": product.image,
        "price": cents / 100 if cents is not None else None,
    }


@dataclass(frozen=True, kw_only=True)
class UnavailableLine:
    """A basket line whose product cannot be ordered now."""

    line_id: str
    sku: str
    title: str
    image: str | None
    quantity: int
    alternatives: list[Product] = field(default_factory=list)

    def as_dict(self) -> dict[str, Any]:
        """Return the line for the attributes, the events and the actions."""
        return {
            "sku": self.sku,
            "title": self.title,
            "image": self.image,
            "quantity": self.quantity,
            "alternatives": [
                alternative_to_json(product)
                for product in self.alternatives[:MAX_ALTERNATIVES]
            ],
        }


class UnavailableProducts:
    """Keeps the unavailable products of the basket, with their alternatives.

    The alternatives of a product are read once a day.
    """

    def __init__(self, client: Jumbo) -> None:
        """Initialize without unavailable products."""
        self._client = client
        self._lines: list[UnavailableLine] = []
        self._alternatives: dict[str, tuple[date, list[Product]]] = {}

    def lines(self, basket: Basket) -> list[UnavailableLine]:
        """Return the unavailable lines that are still in a basket."""
        current = {(line.id, line.sku) for line in basket.lines}
        return [line for line in self._lines if (line.line_id, line.sku) in current]

    async def async_update(self, basket: Basket) -> None:
        """Find the unavailable products of a basket and their alternatives."""
        today = dt_util.now().date()
        lines = [
            UnavailableLine(
                line_id=line.id,
                sku=line.sku,
                title=line.details.title,
                image=line.details.image,
                quantity=int(line.quantity),
                alternatives=await self._async_alternatives(line.sku, today),
            )
            for line in basket.lines
            if line.details is not None and not is_available(line.details)
        ]
        skus = {line.sku for line in lines}
        self._alternatives = {
            sku: cached for sku, cached in self._alternatives.items() if sku in skus
        }
        self._lines = lines

    async def _async_alternatives(self, sku: str, today: date) -> list[Product]:
        cached = self._alternatives.get(sku)
        if cached is not None and cached[0] == today:
            return cached[1]
        try:
            products = await self._client.get_product_alternatives(sku)
        except JumboError as err:
            LOGGER.debug("Could not read the alternatives of %s: %s", sku, err)
            return cached[1] if cached is not None else []
        alternatives = [product for product in products if is_available(product)]
        self._alternatives[sku] = (today, alternatives)
        return alternatives
