"""Tools for conversation agents to shop at Jumbo."""

from dataclasses import dataclass
from typing import Any, override

from aiojumbo import Basket, BasketLine, Product
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv, llm
from homeassistant.util import dt as dt_util
from homeassistant.util.json import JsonObjectType
import probatio

from .const import DOMAIN, RESTOCK_DAYS_AHEAD
from .coordinator import JUMBO_TIME_ZONE, JumboConfigEntry, JumboData
from .helpers import (
    async_resolve_product,
    basket_to_json,
    in_basket,
    jumbo_errors,
    restock_due,
)
from .matching import is_available, match_previously_bought, match_products
from .meal_plan import (
    async_add_meal_plan_to_basket,
    async_plan_meal,
    meal_plan_period,
)
from .recipes import async_add_recipe_to_basket, async_find_recipe, recipe_reference

API_PROMPT = (
    "Tools for the Jumbo supermarket account {title}. Use them to search products, "
    "to read and change the basket of the online shop, and to read the next "
    "delivery, the products bought before and the products that are expected "
    "to run out, and to add the ingredients of a Jumbo recipe to the basket. "
    "They also keep a meal plan: Jumbo recipes planned on days, whose "
    "ingredients can be added to the basket for a period. Today is {today}. "
    "You cannot place, change or cancel "
    "orders; tell the user to do that in the Jumbo app. After adding or removing a "
    "product, tell the user its title and price. Prices are in euros. If a name "
    "matches more than one product in the basket, ask the user which one."
)

READ_ONLY = llm.ToolAnnotations(
    read_only=True, destructive=False, idempotent=True, open_world=True
)
ADDS = llm.ToolAnnotations(
    read_only=False, destructive=False, idempotent=False, open_world=True
)
REMOVES = llm.ToolAnnotations(
    read_only=False, destructive=True, idempotent=False, open_world=True
)


def _euros(cents: int | None) -> str | None:
    return None if cents is None else f"{cents / 100:.2f}"


def _local_time(value: str | None) -> str | None:
    if value is None:
        return None
    return dt_util.as_local(
        dt_util.parse_datetime(value, raise_on_error=True)
    ).isoformat()


def _product(product: Product) -> dict[str, Any]:
    price = product.price
    return {
        "sku": product.sku,
        "title": product.title,
        "size": product.subtitle,
        "price": _euros(price.promo_price or price.price) if price else None,
        "on_promotion": bool(price and price.promo_price),
        "available": is_available(product),
    }


def _line_product(line: BasketLine) -> dict[str, Any]:
    return (
        _product(line.details) if line.details else {"sku": line.sku, "title": line.sku}
    )


def _basket(basket: Basket) -> dict[str, Any]:
    return {
        "products": [
            {**_line_product(line), "quantity": line.quantity} for line in basket.lines
        ],
        "total": basket_to_json(basket)["total"],
    }


class JumboTool(llm.Tool):
    """A tool that works on the account of one Jumbo config entry."""

    integration = DOMAIN

    def __init__(self, entry: JumboConfigEntry) -> None:
        """Initialize the tool."""
        self._entry = entry

    @override
    async def async_call(
        self,
        hass: HomeAssistant,
        tool_input: llm.ToolInput,
        llm_context: llm.LLMContext,
    ) -> llm.ToolResult:
        """Validate the arguments and run the tool."""
        args = self.parameters(tool_input.tool_args)
        with jumbo_errors(hass, self._entry):
            return llm.ToolResult(
                data=await self._async_run(self._entry.runtime_data, args)
            )

    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        raise NotImplementedError


class SearchProductsTool(JumboTool):
    """Search the products of Jumbo."""

    name = "search_products"
    title = "Search Jumbo products"
    description = (
        "Search the products Jumbo sells. Returns the title, size, price in euros "
        "and whether each product can be ordered."
    )
    parameters = probatio.Schema(
        {
            probatio.Required("query", description="What to search for."): cv.string,
            probatio.Optional(
                "limit", description="How many products to return.", default=5
            ): probatio.All(probatio.Coerce(int), probatio.Range(min=1, max=10)),
        }
    )
    annotations = READ_ONLY

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        result = await data.client.search(args["query"], limit=args["limit"])
        return {
            "products": [_product(product) for product in result.products],
            "total": result.count,
        }


class GetBasketTool(JumboTool):
    """Return the basket."""

    name = "get_basket"
    title = "Get the Jumbo basket"
    description = (
        "Return the products in the basket of the Jumbo online shop, with their "
        "quantity and price, and the total in euros."
    )
    annotations = READ_ONLY

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        return _basket(data.basket.data)


class AddProductTool(JumboTool):
    """Add a product to the basket."""

    name = "add_product"
    title = "Add a product to the Jumbo basket"
    description = (
        "Add a product to the basket of the Jumbo online shop by name, barcode or "
        "SKU. A matching product bought before is preferred. Returns the product "
        "that was added and other products that also matched."
    )
    parameters = probatio.Schema(
        {
            probatio.Required(
                "name", description="Name, barcode or SKU of the product."
            ): cv.string,
            probatio.Optional(
                "quantity", description="How many to add.", default=1
            ): probatio.All(probatio.Coerce(int), probatio.Range(min=1, max=99)),
        }
    )
    annotations = ADDS

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        match = await async_resolve_product(self._entry, args["name"].strip())
        basket = await data.basket.async_add_product(
            match.product.sku, args["quantity"]
        )
        return {
            "added": _product(match.product),
            "quantity": args["quantity"],
            "previously_bought": match.previously_bought,
            "alternatives": [_product(product) for product in match.alternatives],
            "basket_total": basket_to_json(basket)["total"],
        }


class RemoveProductTool(JumboTool):
    """Remove a product from the basket."""

    name = "remove_product"
    title = "Remove a product from the Jumbo basket"
    description = (
        "Remove a product from the basket of the Jumbo online shop, by its title or "
        "SKU in the basket. Without a quantity, the product is removed completely."
    )
    parameters = probatio.Schema(
        {
            probatio.Required(
                "name", description="Title or SKU of the product in the basket."
            ): cv.string,
            probatio.Optional(
                "quantity", description="How many to remove."
            ): probatio.All(probatio.Coerce(int), probatio.Range(min=1, max=99)),
        }
    )
    annotations = REMOVES

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        name = args["name"].strip()
        lines = {line.sku: line for line in data.basket.data.lines}
        if (line := lines.get(name)) is None:
            products = match_products(
                [line.details for line in lines.values() if line.details], name
            )
            if len(products) > 1:
                return {
                    "error": "more_than_one_product",
                    "products": [_product(product) for product in products],
                }
            if not products:
                raise ServiceValidationError(
                    translation_domain=DOMAIN,
                    translation_key="product_not_in_basket",
                    translation_placeholders={"product": name},
                )
            line = lines[products[0].sku]
        in_basket = int(line.quantity)
        removed = min(args.get("quantity", in_basket), in_basket)
        basket = await data.basket.async_set_quantity(line.sku, in_basket - removed)
        return {
            "removed": _line_product(line),
            "quantity": removed,
            "left_in_basket": in_basket - removed,
            "basket_total": basket_to_json(basket)["total"],
        }


class GetNextDeliveryTool(JumboTool):
    """Return the next delivery."""

    name = "get_next_delivery"
    title = "Get the next Jumbo delivery"
    description = (
        "Return the next order: its status, the delivery or collection slot, the "
        "total in euros, and during a home delivery the expected arrival and the "
        "number of stops before it. Times are local."
    )
    annotations = READ_ONLY

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        orders = data.orders.data
        if (order := orders.next_order) is None:
            return {"next_order": None}
        reservation = order.reservation
        eta = orders.eta
        window = eta.estimated_delivery_window if eta else None
        return {
            "next_order": {
                "status": order.status.lower() if order.status else None,
                "delivery_type": order.fulfilment_type.lower()
                if order.fulfilment_type
                else None,
                "slot_start": _local_time(
                    reservation.start_date_time if reservation else None
                ),
                "slot_end": _local_time(
                    reservation.end_date_time if reservation else None
                ),
                "change_until": _local_time(
                    reservation.cutoff_date_time if reservation else None
                ),
                "total": str(order.total_to_pay.amount) if order.total_to_pay else None,
                "expected_arrival_start": _local_time(
                    window.start_date_time if window else None
                ),
                "expected_arrival_end": _local_time(
                    window.end_date_time if window else None
                ),
                "stops_ahead": eta.number_of_stops_ahead if eta else None,
            }
        }


class GetPreviouslyBoughtTool(JumboTool):
    """Return the products bought before."""

    name = "get_previously_bought"
    title = "Get products bought before at Jumbo"
    description = (
        "Return the products bought before, most bought first, optionally only "
        "those that match a name."
    )
    parameters = probatio.Schema(
        {
            probatio.Optional(
                "name", description="Only return products that match this name."
            ): cv.string,
            probatio.Optional(
                "limit", description="How many products to return.", default=10
            ): probatio.All(probatio.Coerce(int), probatio.Range(min=1, max=25)),
        }
    )
    annotations = READ_ONLY

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        products = data.earlier_bought.data
        if "name" in args:
            products = match_previously_bought(products, args["name"])
        return {
            "products": [_product(product) for product in products[: args["limit"]]],
            "total": len(products),
        }


class GetRunningOutTool(JumboTool):
    """Return the products that are expected to run out."""

    name = "get_running_out"
    title = "Get the Jumbo products that run out"
    description = (
        "Return the products the user is expected to run out of soon, predicted "
        "from how often they were ordered online: when each was last bought, when "
        "it is expected to be needed again and whether it is in the basket "
        "already. Use it for questions like 'what am I running out of'. It does "
        "not add anything to the basket."
    )
    parameters = probatio.Schema(
        {
            probatio.Optional(
                "days",
                description="Look this many days ahead.",
                default=RESTOCK_DAYS_AHEAD,
            ): probatio.All(probatio.Coerce(int), probatio.Range(min=1, max=30)),
        }
    )
    annotations = READ_ONLY

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        return {
            "products": [
                {
                    "sku": prediction.sku,
                    "title": prediction.title,
                    "last_bought": prediction.last_bought.isoformat(),
                    "expected": prediction.expected.isoformat(),
                    "usual_quantity": prediction.quantity,
                    "in_basket": in_basket(self._entry, prediction.sku),
                }
                for prediction in restock_due(self._entry, args["days"])
            ],
            "today": dt_util.now(JUMBO_TIME_ZONE).date().isoformat(),
        }


class AddRecipeToBasketTool(JumboTool):
    """Add the ingredients of a recipe to the basket."""

    name = "add_recipe_to_basket"
    title = "Add the ingredients of a Jumbo recipe to the basket"
    description = (
        "Find a recipe of Jumbo by name, for example 'lasagne', and add the products "
        "of its ingredients to the basket of the Jumbo online shop. Returns the "
        "recipe, the products that were added with their price, and the "
        "ingredients that were skipped or have no product."
    )
    parameters = probatio.Schema(
        {
            probatio.Required(
                "recipe", description="Name of the recipe to search for."
            ): cv.string,
            probatio.Optional(
                "portions", description="For how many persons."
            ): probatio.All(probatio.Coerce(int), probatio.Range(min=1, max=20)),
            probatio.Optional(
                "only_missing",
                description="Skip products that are already in the basket.",
                default=False,
            ): cv.boolean,
        }
    )
    annotations = ADDS

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        recipe = await async_find_recipe(
            data.client, query=args["recipe"], portions=args.get("portions")
        )
        result = await async_add_recipe_to_basket(
            self._entry, recipe, only_missing=args["only_missing"]
        )
        return {
            "recipe": recipe.title,
            "portions": recipe.number_of_persons,
            "added": [
                {**_product(product), "quantity": quantity}
                for product, quantity in result.added.values()
            ],
            "already_in_basket": [product.title for product in result.skipped],
            "not_available": [product.title for product in result.unavailable],
            "without_product": result.without_product,
            "basket_total": basket_to_json(data.basket.data)["total"],
        }


# A string first, so conversation agents are told to pass text
DATE = probatio.All(cv.string, cv.date)


class PlanMealTool(JumboTool):
    """Plan a recipe on a day."""

    name = "plan_meal"
    title = "Plan a Jumbo recipe on a day"
    description = (
        "Plan a recipe of Jumbo on a day of the meal plan, for example 'plan "
        "lasagne on Friday'. The recipe is found by name; the first recipe found "
        "is planned. Returns the planned meal with the title of the recipe."
    )
    parameters = probatio.Schema(
        {
            probatio.Required(
                "recipe", description="Name of the recipe to search for."
            ): cv.string,
            probatio.Required("date", description="The day, as YYYY-MM-DD."): DATE,
            probatio.Optional(
                "portions", description="For how many persons."
            ): probatio.All(probatio.Coerce(int), probatio.Range(min=1, max=20)),
        }
    )
    annotations = ADDS

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        meal = await async_plan_meal(
            self._entry,
            args["date"],
            **recipe_reference(args["recipe"]),
            portions=args.get("portions"),
        )
        return {"planned": meal.as_dict()}


PERIOD_PARAMETERS = {
    probatio.Optional(
        "start_date", description="First day, as YYYY-MM-DD. Default: today."
    ): DATE,
    probatio.Optional(
        "end_date",
        description="Last day, as YYYY-MM-DD. Default: six days after the first.",
    ): DATE,
}


class GetMealPlanTool(JumboTool):
    """Return the planned meals."""

    name = "get_meal_plan"
    title = "Get the Jumbo meal plan"
    description = (
        "Return the recipes planned on the days of a period, with their portions. "
        "Use it for questions like 'what are we eating this week'."
    )
    parameters = probatio.Schema(PERIOD_PARAMETERS)
    annotations = READ_ONLY

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        start, end = meal_plan_period(args.get("start_date"), args.get("end_date"))
        return {
            "meals": [meal.as_dict() for meal in data.meal_plan.between(start, end)],
            "start_date": start.isoformat(),
            "end_date": end.isoformat(),
        }


class UnplanMealTool(JumboTool):
    """Remove meals from the plan."""

    name = "unplan_meal"
    title = "Remove a meal from the Jumbo meal plan"
    description = (
        "Remove the meals planned on a day from the meal plan, or only the meal "
        "whose recipe title matches a name."
    )
    parameters = probatio.Schema(
        {
            probatio.Required("date", description="The day, as YYYY-MM-DD."): DATE,
            probatio.Optional(
                "recipe", description="Only remove the meal with this recipe."
            ): cv.string,
        }
    )
    annotations = REMOVES

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        meals = data.meal_plan.between(args["date"], args["date"])
        if "recipe" in args:
            name = args["recipe"].strip().casefold()
            meals = [meal for meal in meals if name in meal.title.casefold()]
        removed = await data.meal_plan.async_remove(meals)
        return {"removed": [meal.as_dict() for meal in removed]}


class AddMealPlanToBasketTool(JumboTool):
    """Add the ingredients of the planned meals to the basket."""

    name = "add_meal_plan_to_basket"
    title = "Add the Jumbo meal plan to the basket"
    description = (
        "Add the products of the ingredients of all meals planned in a period to "
        "the basket of the Jumbo online shop, for example 'add this week's meals "
        "to the basket'. A product that several meals need is added once, with "
        "the quantities summed. Returns the meals and the products that were "
        "added with their price."
    )
    parameters = probatio.Schema(
        {
            **PERIOD_PARAMETERS,
            probatio.Optional(
                "only_missing",
                description="Skip products that are already in the basket.",
                default=False,
            ): cv.boolean,
        }
    )
    annotations = ADDS

    @override
    async def _async_run(self, data: JumboData, args: dict[str, Any]) -> JsonObjectType:
        start, end = meal_plan_period(args.get("start_date"), args.get("end_date"))
        result = await async_add_meal_plan_to_basket(
            self._entry, start, end, only_missing=args["only_missing"]
        )
        return {
            "meals": [
                {"date": meal.day.isoformat(), "recipe": meal.title}
                for meal in result.meals
            ],
            "added": [
                {**_product(product), "quantity": quantity}
                for product, quantity in result.added.values()
            ],
            "already_in_basket": [product.title for product in result.skipped],
            "not_available": [product.title for product in result.unavailable],
            "without_product": result.without_product,
            "recipes_not_found": [meal.title for meal in result.not_found],
            "basket_total": basket_to_json(data.basket.data)["total"],
        }


TOOLS: tuple[type[JumboTool], ...] = (
    SearchProductsTool,
    GetBasketTool,
    AddProductTool,
    RemoveProductTool,
    GetNextDeliveryTool,
    GetPreviouslyBoughtTool,
    GetRunningOutTool,
    AddRecipeToBasketTool,
    PlanMealTool,
    GetMealPlanTool,
    UnplanMealTool,
    AddMealPlanToBasketTool,
)


@dataclass(kw_only=True)
class JumboLLMAPI(llm.API):
    """The tools of one Jumbo account for conversation agents."""

    entry: JumboConfigEntry

    @override
    async def async_get_api_instance(
        self, llm_context: llm.LLMContext
    ) -> llm.APIInstance:
        """Return the instance of the API."""
        return llm.APIInstance(
            api=self,
            api_prompt=API_PROMPT.format(
                title=self.entry.title, today=f"{dt_util.now().date():%A %Y-%m-%d}"
            ),
            llm_context=llm_context,
            tools=[tool(self.entry) for tool in TOOLS],
        )


@callback
def async_register_llm_api(
    hass: HomeAssistant, entry: JumboConfigEntry
) -> CALLBACK_TYPE:
    """Register the tools of a Jumbo account and return how to unregister them."""
    return llm.async_register_api(
        hass,
        JumboLLMAPI(
            hass=hass, id=f"{DOMAIN}-{entry.entry_id}", name=entry.title, entry=entry
        ),
    )
