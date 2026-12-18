"""Delivery slots that can be chosen at checkout."""

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import datetime, timedelta

from aiojumbo import DeliveryDay
from homeassistant.util import dt as dt_util
from homeassistant.util.json import JsonObjectType


@dataclass(frozen=True, kw_only=True)
class DeliverySlot:
    """A delivery slot."""

    start: datetime
    end: datetime | None
    cutoff: datetime | None
    price: float | None
    available: bool
    tags: list[str]

    def can_be_chosen(self, now: datetime) -> bool:
        """Return whether the slot can be chosen now."""
        return (
            self.available
            and self.start > now
            and (self.cutoff is None or self.cutoff > now)
        )

    def to_json(self) -> JsonObjectType:
        """Return the slot for the actions and websocket commands."""
        return {
            "start": self.start.isoformat(),
            "end": self.end.isoformat() if self.end else None,
            "cutoff": self.cutoff.isoformat() if self.cutoff else None,
            "price": self.price,
            "available": self.available,
            "tags": list(self.tags),
        }


def _timestamp(value: str | None) -> datetime | None:
    return dt_util.parse_datetime(value) if value else None


def delivery_slots(days: Iterable[DeliveryDay]) -> list[DeliverySlot]:
    """Return the slots of the delivery days, earliest first."""
    slots = [
        DeliverySlot(
            start=start,
            end=_timestamp(period.end_date_time),
            cutoff=_timestamp(period.cutoff_date_time),
            price=(
                float(period.price_inc_discount.amount)
                if period.price_inc_discount
                else None
            ),
            available=period.available is True,
            tags=period.tags or [],
        )
        for day in days
        for period in day.delivery_periods
        if (start := _timestamp(period.start_date_time)) is not None
    ]
    return sorted(slots, key=lambda slot: slot.start)


def choosable(
    slots: Iterable[DeliverySlot], now: datetime, days: int
) -> list[DeliverySlot]:
    """Return the slots that can be chosen now and start within a number of days."""
    until = now + timedelta(days=days)
    return [slot for slot in slots if slot.can_be_chosen(now) and slot.start < until]


def cheapest(slots: Iterable[DeliverySlot]) -> DeliverySlot | None:
    """Return the cheapest slot with a price, the earliest of equally cheap ones."""
    return min(
        (slot for slot in slots if slot.price is not None),
        key=lambda slot: (slot.price, slot.start),
        default=None,
    )


def slots_response(
    slots: Iterable[DeliverySlot], now: datetime, days: int
) -> JsonObjectType:
    """Return the slots of a number of days, with the next and the cheapest one."""
    until = now + timedelta(days=days)
    upcoming = [slot for slot in slots if now < slot.start < until]
    can_choose = choosable(upcoming, now, days)
    best = cheapest(can_choose)
    return {
        "slots": [slot.to_json() for slot in upcoming],
        "next_available": can_choose[0].to_json() if can_choose else None,
        "cheapest": best.to_json() if best else None,
    }
