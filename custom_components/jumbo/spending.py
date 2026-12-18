"""What was spent on online orders, per month and per department."""

from collections import defaultdict
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from typing import Any

from aiojumbo import Order
from homeassistant.util.json import JsonObjectType

from .departments import department_sort_key


def month_start(day: date) -> date:
    """Return the first day of the month of a date."""
    return day.replace(day=1)


def add_months(month: date, months: int) -> date:
    """Return the first day of a month a number of months later (or earlier)."""
    index = month.year * 12 + month.month - 1 + months
    return date(index // 12, index % 12 + 1, 1)


def order_lines(order: Order) -> dict[str, str]:
    """Return what each product of an order cost, after discounts.

    The amounts are strings so they keep their cents in the store.
    """
    paid: defaultdict[str, Decimal] = defaultdict(Decimal)
    for item in order.items:
        if item.line_price_inc_discount is not None:
            paid[item.sku] += item.line_price_inc_discount.amount
    return {sku: str(amount) for sku, amount in paid.items()}


def department_spending(
    orders: Iterable[Mapping[str, Any]], departments: Mapping[str, str | None]
) -> dict[date, dict[str | None, Decimal]]:
    """Return what the products of the orders cost per month and department.

    Products without a known department count under None.
    """
    spent: defaultdict[date, defaultdict[str | None, Decimal]] = defaultdict(
        lambda: defaultdict(Decimal)
    )
    for order in orders:
        month = month_start(date.fromisoformat(order["date"]))
        for sku, amount in order.get("lines", {}).items():
            spent[month][departments.get(sku)] += Decimal(amount)
    return {month: dict(amounts) for month, amounts in spent.items()}


def _money(amount: Decimal) -> float:
    return float(round(amount, 2))


@dataclass(frozen=True, kw_only=True)
class MonthSpending:
    """What was spent in one month."""

    month: date
    total: Decimal
    departments: Mapping[str | None, Decimal]

    def to_json(self) -> JsonObjectType:
        """Return the month for the actions and websocket commands.

        `other` is what no department explains: delivery costs, deposits and
        products whose order or department is not known.
        """
        named = sorted(
            (
                (department, amount)
                for department, amount in self.departments.items()
                if department is not None
            ),
            key=lambda item: (-item[1], department_sort_key(item[0])),
        )
        return {
            "month": self.month.strftime("%Y-%m"),
            "total": _money(self.total),
            "departments": [
                {"department": department, "amount": _money(amount)}
                for department, amount in named
            ],
            "other": _money(
                self.total - sum((amount for _, amount in named), Decimal(0))
            ),
        }


@dataclass(frozen=True, kw_only=True)
class JumboSpending:
    """What was spent on completed online orders, current month first."""

    months: tuple[MonthSpending, ...]

    @property
    def this_month(self) -> Decimal:
        """Return what was spent this month."""
        return self.months[0].total

    @property
    def last_month(self) -> Decimal:
        """Return what was spent last month."""
        return self.months[1].total

    def to_json(self, months: int, budget: Decimal | None) -> JsonObjectType:
        """Return the spending of a number of months and the budget."""
        return {
            "currency": "EUR",
            "this_month": _money(self.this_month),
            "last_month": _money(self.last_month),
            "budget": _money(budget) if budget else None,
            "budget_left": _money(budget - self.this_month) if budget else None,
            "months": [month.to_json() for month in self.months[:months]],
        }
