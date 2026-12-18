"""Recipes of Jumbo and adding their ingredients to the basket."""

from dataclasses import dataclass, field
import re
from typing import TYPE_CHECKING, Any

from aiojumbo import Jumbo, Product, Recipe, RecipeSummary
from homeassistant.exceptions import ServiceValidationError

from .const import DOMAIN, WEBSITE_URL
from .coordinator import JumboConfigEntry
from .helpers import product_to_json
from .matching import is_available

# Recipe links end with the id: /recepten/no-bake-lasagne-1001020
RECIPE_ID = re.compile(r"(\d+)/?(?:[?#].*)?$")


def _not_found(recipe: str) -> ServiceValidationError:
    return ServiceValidationError(
        translation_domain=DOMAIN,
        translation_key="recipe_not_found",
        translation_placeholders={"recipe": recipe},
    )


def _url(link: str | None) -> str | None:
    return f"{WEBSITE_URL}{link}" if link and link.startswith("/") else link


def recipe_summary_to_json(recipe: RecipeSummary) -> dict[str, Any]:
    """Return a recipe the way a search lists it."""
    return {
        "id": recipe.id,
        "title": recipe.title,
        "url": _url(recipe.link),
        "image": recipe.image,
        "cooking_time": recipe.cooking_time,
        "persons": recipe.number_of_persons,
    }


def recipe_to_json(recipe: Recipe) -> dict[str, Any]:
    """Return a recipe with its ingredients and instructions."""
    return {
        **recipe_summary_to_json(recipe),
        "description": recipe.description,
        "ingredients": [
            {
                "name": ingredient.name,
                "amount": ingredient.amount,
                "quantity": (
                    ingredient.product_quantity.amount
                    if ingredient.product_quantity
                    else 1
                ),
                "product": (
                    product_to_json(ingredient.product) if ingredient.product else None
                ),
            }
            for ingredient in recipe.ingredients
        ],
        "instructions": recipe.instructions,
    }


async def async_find_recipe(
    client: Jumbo,
    *,
    recipe_id: str | None = None,
    url: str | None = None,
    query: str | None = None,
    portions: int | None = None,
) -> Recipe:
    """Return a recipe by its id, its link or the first result of a search."""
    if url is not None:
        if (match := RECIPE_ID.search(url.strip())) is None:
            raise _not_found(url)
        recipe_id = match.group(1)
    elif query is not None:
        result = await client.search_recipes(query, limit=1)
        if not result.recipes:
            raise _not_found(query)
        recipe_id = result.recipes[0].id
    if TYPE_CHECKING:
        assert recipe_id is not None
    if (recipe := await client.get_recipe(recipe_id, portions)) is None:
        raise _not_found(recipe_id)
    return recipe


@dataclass(kw_only=True)
class RecipeBasketResult:
    """What adding the ingredients of a recipe did."""

    recipe: Recipe
    added: dict[str, tuple[Product, int]] = field(default_factory=dict)
    skipped: list[Product] = field(default_factory=list)
    unavailable: list[Product] = field(default_factory=list)
    without_product: list[str] = field(default_factory=list)

    def as_dict(self) -> dict[str, Any]:
        """Return the result for the action and the voice tool."""
        return {
            "recipe": recipe_summary_to_json(self.recipe),
            "added": [
                {"sku": sku, "title": product.title, "quantity": quantity}
                for sku, (product, quantity) in self.added.items()
            ],
            "skipped": [
                {"sku": product.sku, "title": product.title} for product in self.skipped
            ],
            "unavailable": [
                {"sku": product.sku, "title": product.title}
                for product in self.unavailable
            ],
            "without_product": self.without_product,
        }


async def async_add_recipe_to_basket(
    entry: JumboConfigEntry,
    recipe: Recipe,
    *,
    only_missing: bool = False,
    skip_skus: list[str] | None = None,
) -> RecipeBasketResult:
    """Add the products of the ingredients of a recipe to the basket.

    Ingredients without a product, such as water, are reported, not added.
    """
    basket = entry.runtime_data.basket
    skip = set(skip_skus or [])
    result = RecipeBasketResult(recipe=recipe)
    for ingredient in recipe.ingredients:
        if (product := ingredient.product) is None:
            result.without_product.append(ingredient.name)
        elif not is_available(product):
            result.unavailable.append(product)
        elif product.sku in skip or (
            only_missing and basket.data.line_for_sku(product.sku) is not None
        ):
            result.skipped.append(product)
        else:
            quantity = (
                ingredient.product_quantity.amount if ingredient.product_quantity else 1
            )
            _, before = result.added.get(product.sku, (product, 0))
            result.added[product.sku] = (product, before + quantity)
    if result.added:
        await basket.async_add_products(
            {sku: quantity for sku, (_, quantity) in result.added.items()}
        )
    return result
