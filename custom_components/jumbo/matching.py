"""Match a product name with the products bought before."""

import re
import unicodedata

from aiojumbo import Product

WORD = re.compile(r"\w+")
MIN_PART_LENGTH = 3
PART_SCORE = 0.5


def is_available(product: Product) -> bool:
    """Return whether a product can be added to the basket now."""
    availability = product.availability
    return product.orderable and (
        availability is None or availability.is_available is not False
    )


def _words(text: str) -> list[str]:
    plain = unicodedata.normalize("NFKD", text.casefold())
    return WORD.findall(
        "".join(char for char in plain if not unicodedata.combining(char))
    )


def _score(name_words: list[str], title: str) -> float:
    """Score how well a title matches a name, 0 when a word of the name is missing.

    A word of the name that is a whole word of the title scores 1. One that is part of a
    word of the title ("melk" in "karnemelk") scores half.
    """
    title_words = set(_words(title))
    score = 0.0
    for word in name_words:
        if word in title_words:
            score += 1
        elif len(word) >= MIN_PART_LENGTH and any(
            word in title_word for title_word in title_words
        ):
            score += PART_SCORE
        else:
            return 0
    return score / len(name_words)


def match_products(products: list[Product], name: str) -> list[Product]:
    """Return the products that match a name, best first.

    Products with the same score keep their order.
    """
    if not (name_words := _words(name)):
        return []
    scored = [
        (score, product)
        for product in products
        if (score := _score(name_words, product.title))
    ]
    return [product for _, product in sorted(scored, key=lambda item: -item[0])]


def match_previously_bought(products: list[Product], name: str) -> list[Product]:
    """Return the available products bought before that match a name, best first.

    Products with the same score keep their order, which is most bought first.
    """
    return match_products(
        [product for product in products if is_available(product)], name
    )
