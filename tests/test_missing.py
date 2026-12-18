"""Tests for finding the products that were not delivered as ordered."""

from typing import Any

from aiojumbo import Order
import pytest

from custom_components.jumbo.missing import missing_products


def _order(*items: dict[str, Any]) -> Order:
    return Order.from_dict({"orderId": 1234490, "items": list(items)})


@pytest.mark.parametrize(
    ("item", "expected"),
    [
        pytest.param(
            {"sku": "1PAK", "orderedQuantity": 2, "pickedQuantity": 2},
            {"missing_products": [], "substituted_products": []},
            id="delivered",
        ),
        pytest.param(
            {"sku": "1PAK", "orderedQuantity": 2, "pickedQuantity": None},
            {"missing_products": [], "substituted_products": []},
            id="not_picked_yet",
        ),
        pytest.param(
            {"sku": "1PAK", "quantity": 3, "pickedQuantity": 1, "unit": "PIECES"},
            {
                "missing_products": [
                    {"sku": "1PAK", "title": None, "quantity": 2, "unit": "pieces"}
                ],
                "substituted_products": [],
            },
            id="ordered_quantity_unknown",
        ),
        pytest.param(
            {
                "sku": "1PAK",
                "orderedQuantity": 0.75,
                "pickedQuantity": 0.5,
                "unit": "KILOGRAM",
            },
            {
                "missing_products": [
                    {"sku": "1PAK", "title": None, "quantity": 0.25, "unit": "kilogram"}
                ],
                "substituted_products": [],
            },
            id="weighed",
        ),
        pytest.param(
            {
                "sku": "1PAK",
                "orderedQuantity": 1,
                "pickedQuantity": None,
                "substitution": {"substitutedBy": ["9PAK"], "substituteFor": None},
            },
            {
                "missing_products": [],
                "substituted_products": [
                    {
                        "sku": "1PAK",
                        "title": None,
                        "quantity": 1,
                        "unit": None,
                        "substituted_by": [],
                    }
                ],
            },
            id="substitute_not_in_order",
        ),
    ],
)
def test_missing_products(item: dict[str, Any], expected: dict[str, Any]) -> None:
    """Test which lines count as missing or substituted."""
    assert missing_products(_order(item)).as_dict() == expected


@pytest.mark.parametrize(
    ("item", "basket_quantity"),
    [
        pytest.param(
            {"orderedQuantity": 3, "pickedQuantity": 1, "unit": "PIECES"},
            2,
            id="pieces",
        ),
        pytest.param({"orderedQuantity": 1, "pickedQuantity": 0}, 1, id="no_unit"),
        pytest.param(
            {"orderedQuantity": 0.75, "pickedQuantity": 0, "unit": "KILOGRAM"},
            1,
            id="weighed",
        ),
    ],
)
def test_basket_quantity(item: dict[str, Any], basket_quantity: int) -> None:
    """Test how many of a missing product go back in the basket."""
    (product,) = missing_products(_order({"sku": "1PAK", **item})).missing

    assert product.basket_quantity == basket_quantity
