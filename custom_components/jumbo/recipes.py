"""Recipes of Jumbo and adding their ingredients to the basket."""

from dataclasses import dataclass, field
import re
from typing import TYPE_CHECKING, Any, TypedDict

from aiojumbo import Basket, Jumbo, Product, Recipe, RecipeSummary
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


def recipe_url(link: str | None) -> str | None:
    """Return the full link of a recipe."""
    return f"{WEBSITE_URL}{link}" if link and link.startswith("/") else link


def recipe_summary_to_json(recipe: RecipeSummary) -> dict[str, Any]:
    """Return a recipe the way a search lists it."""
    return {
        "id": recipe.id,
        "title": recipe.title,
        "url": recipe_url(recipe.link),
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


class RecipeReference(TypedDict, total=False):
    """How to find a recipe."""

    recipe_id: str
    url: str
    query: str


def recipe_reference(text: str) -> RecipeReference:
    """Return how to find a recipe from a link, an id or search terms."""
    text = text.strip()
    if text.startswith(("http://", "https://", "/")):
        return {"url": text}
    if text.isdigit():
        return {"recipe_id": text}
    return {"query": text}


@dataclass(kw_only=True)
class IngredientsBasketResult:
    """What adding the ingredients of one or more recipes did."""

    added: dict[str, tuple[Product, int]] = field(default_factory=dict)
    skipped: list[Product] = field(default_factory=list)
    unavailable: list[Product] = field(default_factory=list)
    without_product: list[str] = field(default_factory=list)

    def products_as_dict(self) -> dict[str, Any]:
        """Return the products for the actions and the voice tools."""
        return {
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

    def collect(
        self, recipe: Recipe, basket: Basket, *, only_missing: bool, skip: set[str]
    ) -> None:
        """Add the products of the ingredients of a recipe to the result.

        A product that more than one ingredient needs is added once, with the
        quantities summed.
        """
        for ingredient in recipe.ingredients:
            if (product := ingredient.product) is None:
                if ingredient.name not in self.without_product:
                    self.without_product.append(ingredient.name)
            elif not is_available(product):
                _append_once(self.unavailable, product)
            elif product.sku in skip or (
                only_missing and basket.line_for_sku(product.sku) is not None
            ):
                _append_once(self.skipped, product)
            else:
                quantity = (
                    ingredient.product_quantity.amount
                    if ingredient.product_quantity
                    else 1
                )
                _, before = self.added.get(product.sku, (product, 0))
                self.added[product.sku] = (product, before + quantity)


def _append_once(products: list[Product], product: Product) -> None:
    if all(known.sku != product.sku for known in products):
        products.append(product)


@dataclass(kw_only=True)
class RecipeBasketResult(IngredientsBasketResult):
    """What adding the ingredients of a recipe did."""

    recipe: Recipe

    def as_dict(self) -> dict[str, Any]:
        """Return the result for the action and the voice tool."""
        return {
            "recipe": recipe_summary_to_json(self.recipe),
            **self.products_as_dict(),
        }


async def async_add_ingredients_to_basket[ResultT: IngredientsBasketResult](
    entry: JumboConfigEntry,
    recipes: list[Recipe],
    result: ResultT,
    *,
    only_missing: bool = False,
    skip_skus: list[str] | None = None,
) -> ResultT:
    """Add the products of the ingredients of recipes to the basket.

    Ingredients without a product, such as water, are reported, not added.
    """
    basket = entry.runtime_data.basket
    skip = set(skip_skus or [])
    for recipe in recipes:
        result.collect(recipe, basket.data, only_missing=only_missing, skip=skip)
    if result.added:
        await basket.async_add_products(
            {sku: quantity for sku, (_, quantity) in result.added.items()}
        )
    return result


async def async_add_recipe_to_basket(
    entry: JumboConfigEntry,
    recipe: Recipe,
    *,
    only_missing: bool = False,
    skip_skus: list[str] | None = None,
) -> RecipeBasketResult:
    """Add the products of the ingredients of a recipe to the basket."""
    return await async_add_ingredients_to_basket(
        entry,
        [recipe],
        RecipeBasketResult(recipe=recipe),
        only_missing=only_missing,
        skip_skus=skip_skus,
    )
