"""Products that were not delivered as ordered."""

from dataclasses import dataclass
import math
from typing import Any

from aiojumbo import Order, OrderItem

PIECE_UNITS = {None, "pieces"}


@dataclass(frozen=True, kw_only=True)
class OrderedProduct:
    """A product of an order and how many of it."""

    sku: str
    title: str | None
    quantity: float
    unit: str | None

    @property
    def basket_quantity(self) -> int:
        """Return how many to put in the basket; 1 for weights."""
        if self.unit not in PIECE_UNITS:
            return 1
        return max(math.ceil(self.quantity), 1)

    def as_dict(self) -> dict[str, Any]:
        """Return the product as event data or attributes."""
        return {
            "sku": self.sku,
            "title": self.title,
            "quantity": int(self.quantity)
            if float(self.quantity).is_integer()
            else self.quantity,
            "unit": self.unit,
        }


@dataclass(frozen=True, kw_only=True)
class SubstitutedProduct(OrderedProduct):
    """A product that was replaced by other products."""

    substituted_by: tuple[OrderedProduct, ...]

    def as_dict(self) -> dict[str, Any]:
        """Return the product and its replacements as event data or attributes."""
        return {
            **super().as_dict(),
            "substituted_by": [product.as_dict() for product in self.substituted_by],
        }


@dataclass(frozen=True, kw_only=True)
class MissingProducts:
    """What of an order was not delivered (missing) or was replaced (substituted)."""

    order_id: str
    missing: tuple[OrderedProduct, ...]
    substituted: tuple[SubstitutedProduct, ...]

    def as_dict(self) -> dict[str, Any]:
        """Return the lists as event data or attributes."""
        return {
            "missing_products": [product.as_dict() for product in self.missing],
            "substituted_products": [product.as_dict() for product in self.substituted],
        }


def _product(item: OrderItem, quantity: float) -> OrderedProduct:
    return OrderedProduct(
        sku=item.sku,
        title=item.details.title if item.details else None,
        quantity=quantity,
        unit=item.unit.lower() if item.unit else None,
    )


def missing_products(order: Order) -> MissingProducts:
    """Return the products of a delivered order that were missing or substituted.

    Follows the order page of the Jumbo app: a line is missing when fewer were picked
    than ordered and nothing replaces it; a line is substituted when it lists the
    SKUs of the lines that replace it. Lines without a picked quantity count as
    delivered.
    """
    by_sku = {item.sku: item for item in order.items}
    missing: list[OrderedProduct] = []
    substituted: list[SubstitutedProduct] = []
    for item in order.items:
        ordered = item.ordered_quantity or item.quantity or 0
        if item.substitution and item.substitution.substituted_by:
            product = _product(item, ordered - (item.picked_quantity or 0))
            substituted.append(
                SubstitutedProduct(
                    sku=product.sku,
                    title=product.title,
                    quantity=product.quantity,
                    unit=product.unit,
                    substituted_by=tuple(
                        _product(
                            by_sku[sku],
                            by_sku[sku].picked_quantity or by_sku[sku].quantity or 0,
                        )
                        for sku in item.substitution.substituted_by
                        if sku in by_sku
                    ),
                )
            )
        elif item.picked_quantity is not None and item.picked_quantity < ordered:
            missing.append(_product(item, ordered - item.picked_quantity))
    return MissingProducts(
        order_id=order.order_id, missing=tuple(missing), substituted=tuple(substituted)
    )
