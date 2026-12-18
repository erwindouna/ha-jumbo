"""Predict when the products bought online are needed again."""

from collections import defaultdict
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from datetime import date, timedelta
from enum import StrEnum
from itertools import pairwise
import math
from statistics import median

from aiojumbo import Order
from homeassistant.util.json import JsonObjectType

MIN_PURCHASES = 3
PIECES = "pieces"


class Confidence(StrEnum):
    """How regular the purchases of a product are."""

    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


@dataclass(frozen=True, kw_only=True)
class Purchase:
    """A product as received in one order."""

    sku: str
    quantity: int


@dataclass(frozen=True, kw_only=True)
class RestockPrediction:
    """When a product is expected to be needed again."""

    sku: str
    title: str | None
    image: str | None
    last_bought: date
    expected: date
    interval_days: int
    purchases: int
    quantity: int
    confidence: Confidence

    def to_json(self, *, in_basket: bool) -> JsonObjectType:
        """Return the prediction for the actions, tools and websocket commands."""
        return {
            "sku": self.sku,
            "title": self.title,
            "image": self.image,
            "last_bought": self.last_bought.isoformat(),
            "expected": self.expected.isoformat(),
            "interval_days": self.interval_days,
            "purchases": self.purchases,
            "quantity": self.quantity,
            "confidence": self.confidence.value,
            "in_basket": in_basket,
        }


def order_purchases(order: Order) -> list[Purchase]:
    """Return the products received with an order.

    A replacement counts for the product it replaced, which is what was needed.
    Weighed products count as 1.
    """
    received: defaultdict[str, int] = defaultdict(int)
    for item in order.items:
        quantity = (
            item.picked_quantity if item.picked_quantity is not None else item.quantity
        )
        if not quantity or quantity <= 0:
            continue
        substitution = item.substitution
        sku = (substitution.substitute_for if substitution else None) or item.sku
        received[sku] += math.ceil(quantity) if item.unit in (None, PIECES) else 1
    return [Purchase(sku=sku, quantity=quantity) for sku, quantity in received.items()]


def _confidence(purchases: int, gaps: list[int], interval: float) -> Confidence:
    spread = median(abs(gap - interval) for gap in gaps) / interval
    if spread > 0.5:
        return Confidence.LOW
    if purchases >= 5 and spread <= 0.25:
        return Confidence.HIGH
    return Confidence.MEDIUM


def predict(
    purchases: Iterable[tuple[date, Iterable[Purchase]]],
    products: Mapping[str, Mapping[str, str | None]],
) -> list[RestockPrediction]:
    """Return the predictions of the products bought on at least 3 days.

    The interval is the median of the days between two purchases, so one long
    holiday does not move the prediction much. Most urgent first.
    """
    bought: defaultdict[str, defaultdict[date, int]] = defaultdict(
        lambda: defaultdict(int)
    )
    for day, items in purchases:
        for purchase in items:
            bought[purchase.sku][day] += purchase.quantity
    predictions: list[RestockPrediction] = []
    for sku, days in bought.items():
        if len(days) < MIN_PURCHASES:
            continue
        dates = sorted(days)
        gaps = [(later - earlier).days for earlier, later in pairwise(dates)]
        interval = median(gaps)
        product = products.get(sku, {})
        predictions.append(
            RestockPrediction(
                sku=sku,
                title=product.get("title"),
                image=product.get("image"),
                last_bought=dates[-1],
                expected=dates[-1] + timedelta(days=round(interval)),
                interval_days=round(interval),
                purchases=len(dates),
                quantity=max(math.ceil(median(days.values())), 1),
                confidence=_confidence(len(dates), gaps, interval),
            )
        )
    return sorted(
        predictions, key=lambda prediction: (prediction.expected, prediction.sku)
    )


def due(
    predictions: Iterable[RestockPrediction], today: date, days: int
) -> list[RestockPrediction]:
    """Return the products expected to be needed within a number of days.

    A product overdue by more than its interval is left out: it is probably
    bought elsewhere now, or not at all.
    """
    until = today + timedelta(days=days)
    return [
        prediction
        for prediction in predictions
        if prediction.expected <= until
        and today - prediction.expected <= timedelta(days=prediction.interval_days)
    ]
