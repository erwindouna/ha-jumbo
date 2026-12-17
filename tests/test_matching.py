"""Tests for matching names with the products bought before."""

from aiojumbo import Product
import pytest

from custom_components.jumbo.matching import match_previously_bought


def _product(
    sku: str, title: str, *, orderable: bool = True, available: bool = True
) -> Product:
    return Product.from_dict(
        {
            "sku": sku,
            "title": title,
            "assortmentEligibility": {"orderable": orderable},
            "availability": {"isAvailable": available},
        }
    )


PRODUCTS = [
    _product("1", "Jumbo Karnemelk 1 L"),
    _product("2", "Jumbo Halfvolle Melk 1 L"),
    _product("3", "Campina Halfvolle Melk 1 L"),
    _product("4", "Jumbo Crème Fraîche 200 ml"),
    _product("5", "Jumbo Basmati Rijst 1 kg"),
    _product("6", "Jumbo Volle Melk 1 L", orderable=False),
    _product("7", "Jumbo Magere Melk 1 L", available=False),
]


@pytest.mark.parametrize(
    ("name", "skus"),
    [
        pytest.param("melk", ["2", "3", "1"], id="whole_word_before_part"),
        pytest.param("Halfvolle melk", ["2", "3"], id="most_bought_first"),
        pytest.param("campina melk", ["3"], id="every_word_needed"),
        pytest.param("creme fraiche", ["4"], id="accents"),
        pytest.param("ri", [], id="short_word_no_part"),
        pytest.param("volle melk", ["2", "3"], id="not_orderable"),
        pytest.param("magere melk", [], id="unavailable"),
        pytest.param(" , ", [], id="no_words"),
    ],
)
def test_match_previously_bought(name: str, skus: list[str]) -> None:
    """Test which products bought before match a name, best first."""
    assert [
        product.sku for product in match_previously_bought(PRODUCTS, name)
    ] == skus
