"""The meal plan: Jumbo recipes planned on days."""

from collections.abc import Callable
from dataclasses import dataclass, field, replace
from datetime import date, timedelta
from typing import Any, TypedDict

from aiojumbo import Recipe
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util
from homeassistant.util.ulid import ulid_now

from .const import DOMAIN
from .coordinator import JumboConfigEntry
from .recipes import (
    IngredientsBasketResult,
    async_add_ingredients_to_basket,
    async_find_recipe,
    recipe_url,
)

STORAGE_VERSION = 1
# Meals longer ago than this are forgotten
KEEP_DAYS = 365
MEAL_PLAN_DAYS = 7


class StoredMeal(TypedDict):
    """A planned meal, as stored."""

    id: str
    date: str
    recipe_id: str
    title: str
    url: str | None
    image: str | None
    portions: int | None


@dataclass(frozen=True, kw_only=True)
class Meal:
    """A recipe planned on a day."""

    id: str
    day: date
    recipe_id: str
    title: str
    url: str | None = None
    image: str | None = None
    portions: int | None = None

    @classmethod
    def from_recipe(
        cls, recipe: Recipe, day: date, portions: int | None, meal_id: str | None = None
    ) -> Meal:
        """Return a meal of a recipe on a day."""
        return cls(
            id=meal_id or ulid_now(),
            day=day,
            recipe_id=recipe.id,
            title=recipe.title,
            url=recipe_url(recipe.link),
            image=recipe.image,
            portions=portions or recipe.number_of_persons,
        )

    @classmethod
    def from_stored(cls, stored: StoredMeal) -> Meal:
        """Return a meal as it was stored."""
        return cls(
            id=stored["id"],
            day=date.fromisoformat(stored["date"]),
            recipe_id=stored["recipe_id"],
            title=stored["title"],
            url=stored["url"],
            image=stored["image"],
            portions=stored["portions"],
        )

    def to_stored(self) -> StoredMeal:
        """Return the meal to store."""
        return {
            "id": self.id,
            "date": self.day.isoformat(),
            "recipe_id": self.recipe_id,
            "title": self.title,
            "url": self.url,
            "image": self.image,
            "portions": self.portions,
        }

    def as_dict(self) -> dict[str, Any]:
        """Return the meal for the actions, websocket commands and voice tools."""
        return dict(self.to_stored())


class StoredMealPlan(TypedDict):
    """The meal plan of a config entry, as stored."""

    meals: list[StoredMeal]


def meal_plan_period(start: date | None, end: date | None) -> tuple[date, date]:
    """Return the first and last day of a period; by default the coming week."""
    start = start or dt_util.now().date()
    end = end or start + timedelta(days=MEAL_PLAN_DAYS - 1)
    if end < start:
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="invalid_date_range"
        )
    return start, end


def meal_plan_store(hass: HomeAssistant, entry_id: str) -> Store[StoredMealPlan]:
    """Return the store with the meal plan of a config entry."""
    return Store(hass, STORAGE_VERSION, f"{DOMAIN}.{entry_id}.meal_plan")


def _not_found(meal_id: str) -> ServiceValidationError:
    return ServiceValidationError(
        translation_domain=DOMAIN,
        translation_key="meal_not_found",
        translation_placeholders={"meal": meal_id},
    )


class JumboMealPlan:
    """The meals planned for a Jumbo account, kept in a store."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        """Initialize the meal plan."""
        self.store = meal_plan_store(hass, entry_id)
        self.meals: dict[str, Meal] = {}
        self._listeners: list[Callable[[], None]] = []

    async def async_load(self) -> None:
        """Load the meal plan, without the meals of long ago."""
        oldest = dt_util.now().date() - timedelta(days=KEEP_DAYS)
        stored = await self.store.async_load()
        self.meals = {
            meal.id: meal
            for stored_meal in (stored["meals"] if stored else [])
            if (meal := Meal.from_stored(stored_meal)).day >= oldest
        }

    @callback
    def async_add_listener(self, update_callback: Callable[[], None]) -> CALLBACK_TYPE:
        """Call a function whenever the meal plan changes; return how to stop."""
        self._listeners.append(update_callback)

        @callback
        def remove_listener() -> None:
            self._listeners.remove(update_callback)

        return remove_listener

    def between(self, start: date, end: date) -> list[Meal]:
        """Return the meals from the start up to and including the end."""
        return sorted(
            (meal for meal in self.meals.values() if start <= meal.day <= end),
            key=lambda meal: (meal.day, meal.title),
        )

    def get(self, meal_id: str) -> Meal:
        """Return a planned meal."""
        if (meal := self.meals.get(meal_id)) is None:
            raise _not_found(meal_id)
        return meal

    async def async_set(self, meal: Meal) -> Meal:
        """Plan a meal, or replace the meal with the same id."""
        self.meals[meal.id] = meal
        await self._async_changed()
        return meal

    async def async_move(self, meal_id: str, day: date) -> Meal:
        """Move a meal to another day."""
        return await self.async_set(replace(self.get(meal_id), day=day))

    async def async_remove(self, meals: list[Meal]) -> list[Meal]:
        """Remove meals from the plan."""
        for meal in meals:
            del self.meals[meal.id]
        if meals:
            await self._async_changed()
        return meals

    async def _async_changed(self) -> None:
        await self.store.async_save(
            {"meals": [meal.to_stored() for meal in self.meals.values()]}
        )
        for update_callback in list(self._listeners):
            update_callback()


async def async_plan_meal(
    entry: JumboConfigEntry,
    day: date,
    *,
    recipe_id: str | None = None,
    url: str | None = None,
    query: str | None = None,
    portions: int | None = None,
    meal_id: str | None = None,
) -> Meal:
    """Find a recipe and plan it on a day."""
    data = entry.runtime_data
    recipe = await async_find_recipe(
        data.client, recipe_id=recipe_id, url=url, query=query, portions=portions
    )
    return await data.meal_plan.async_set(
        Meal.from_recipe(recipe, day, portions, meal_id)
    )


@dataclass(kw_only=True)
class MealPlanBasketResult(IngredientsBasketResult):
    """What adding the ingredients of the planned meals did."""

    meals: list[Meal]
    not_found: list[Meal] = field(default_factory=list)

    def as_dict(self) -> dict[str, Any]:
        """Return the result for the action and the voice tool."""
        return {
            "meals": [meal.as_dict() for meal in self.meals],
            **self.products_as_dict(),
            "recipes_not_found": [meal.as_dict() for meal in self.not_found],
        }


async def async_add_meal_plan_to_basket(
    entry: JumboConfigEntry,
    start: date,
    end: date,
    *,
    only_missing: bool = False,
    skip_skus: list[str] | None = None,
) -> MealPlanBasketResult:
    """Add the ingredients of the meals planned between two days to the basket.

    The products of all meals are added together: a product that more than one
    meal needs is added once, with the quantities summed.
    """
    data = entry.runtime_data
    result = MealPlanBasketResult(meals=data.meal_plan.between(start, end))
    recipes: list[Recipe] = []
    for meal in result.meals:
        if (
            recipe := await data.client.get_recipe(meal.recipe_id, meal.portions)
        ) is None:
            result.not_found.append(meal)
        else:
            recipes.append(recipe)
    return await async_add_ingredients_to_basket(
        entry, recipes, result, only_missing=only_missing, skip_skus=skip_skus
    )
