"""To-do lists for the Jumbo basket and the in-store shopping list."""

from collections.abc import Coroutine
from typing import TYPE_CHECKING, Any

from aiojumbo import BasketLine, ShoppingListItem
from homeassistant.components.todo import (
    TodoItem,
    TodoItemStatus,
    TodoListEntity,
    TodoListEntityFeature,
)
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.entity import EntityDescription
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import CONF_SORT_BY_DEPARTMENT, DEFAULT_SORT_BY_DEPARTMENT, DOMAIN
from .coordinator import (
    JumboBasketCoordinator,
    JumboConfigEntry,
    JumboShoppingListCoordinator,
)
from .departments import department_sort_key
from .entity import JumboEntity
from .helpers import async_resolve_product, jumbo_errors

PARALLEL_UPDATES = 1

BASKET = EntityDescription(key="basket", translation_key="basket")
SHOPPING_LIST = EntityDescription(key="shopping_list", translation_key="shopping_list")


async def async_setup_entry(
    hass: HomeAssistant,
    entry: JumboConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the Jumbo basket and shopping list."""
    data = entry.runtime_data
    async_add_entities(
        [
            JumboBasketTodoList(data.basket, BASKET),
            JumboShoppingListTodoList(data.shopping_list, SHOPPING_LIST),
        ]
    )


def _description(line: BasketLine) -> str:
    parts = [f"{line.quantity:g}x"]
    if (product := line.details) is not None:
        if product.subtitle:
            parts.append(product.subtitle)
        if product.price is not None:
            price = product.price.promo_price or product.price.price
            parts.append(f"€ {price / 100:.2f}")
    description = ", ".join(parts)
    if line.details is not None and line.details.root_category:
        return f"{description}\n{line.details.root_category}"
    return description


class JumboBasketTodoList(JumboEntity[JumboBasketCoordinator], TodoListEntity):
    """The Jumbo basket as a to-do list."""

    _attr_supported_features = (
        TodoListEntityFeature.CREATE_TODO_ITEM
        | TodoListEntityFeature.UPDATE_TODO_ITEM
        | TodoListEntityFeature.DELETE_TODO_ITEM
    )

    @property
    def todo_items(self) -> list[TodoItem]:
        """Return the lines of the basket."""
        return [
            TodoItem(
                uid=line.id,
                summary=line.details.title if line.details else line.sku,
                description=_description(line),
                status=TodoItemStatus.NEEDS_ACTION,
            )
            for line in self.coordinator.data.lines
        ]

    async def async_create_todo_item(self, item: TodoItem) -> None:
        """Add the product that matches the summary to the basket."""
        if TYPE_CHECKING:
            assert item.summary is not None
        with jumbo_errors(self.hass, self.coordinator.config_entry):
            match = await async_resolve_product(
                self.coordinator.config_entry, item.summary.strip()
            )
            await self.coordinator.async_add_product(match.product.sku, 1)

    async def async_update_todo_item(self, item: TodoItem) -> None:
        """Remove a product from the basket when its item is completed."""
        if item.status != TodoItemStatus.COMPLETED or item.uid is None:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="item_update_not_supported"
            )
        await self.async_delete_todo_items([item.uid])

    async def async_delete_todo_items(self, uids: list[str]) -> None:
        """Remove products from the basket."""
        with jumbo_errors(self.hass, self.coordinator.config_entry):
            await self.coordinator.async_remove_lines(uids)


class JumboShoppingListTodoList(
    JumboEntity[JumboShoppingListCoordinator], TodoListEntity
):
    """The in-store shopping list of the Jumbo app as a to-do list."""

    _attr_supported_features = (
        TodoListEntityFeature.CREATE_TODO_ITEM
        | TodoListEntityFeature.UPDATE_TODO_ITEM
        | TodoListEntityFeature.DELETE_TODO_ITEM
    )

    def _summary(self, item: ShoppingListItem) -> str:
        if item.term is not None:
            return item.term
        sku = str(item.sku)
        return self.coordinator.product_titles.get(sku, sku)

    def _department(self, item: ShoppingListItem) -> str | None:
        return self.coordinator.departments.get(item.sku) if item.sku else None

    @property
    def todo_items(self) -> list[TodoItem]:
        """Return the items of the shopping list, by department if the user wants."""
        items = self.coordinator.data.items
        if self.coordinator.config_entry.options.get(
            CONF_SORT_BY_DEPARTMENT, DEFAULT_SORT_BY_DEPARTMENT
        ):
            items = sorted(
                items, key=lambda item: department_sort_key(self._department(item))
            )
        return [
            TodoItem(
                uid=item.id,
                summary=self._summary(item),
                description=self._department(item),
                status=(
                    TodoItemStatus.COMPLETED
                    if item.completed
                    else TodoItemStatus.NEEDS_ACTION
                ),
            )
            for item in items
        ]

    async def _async_change(self, change: Coroutine[Any, Any, Any]) -> None:
        with jumbo_errors(self.hass, self.coordinator.config_entry):
            try:
                await change
            except ValueError as err:
                raise ServiceValidationError(
                    translation_domain=DOMAIN,
                    translation_key="shopping_list_item_too_long",
                ) from err
        await self.coordinator.async_request_refresh()

    async def async_create_todo_item(self, item: TodoItem) -> None:
        """Add a free text item to the shopping list."""
        if TYPE_CHECKING:
            assert item.summary is not None
        await self._async_change(
            self.coordinator.client.add_shopping_list_item(term=item.summary.strip())
        )

    async def async_update_todo_item(self, item: TodoItem) -> None:
        """Check, uncheck or rename an item of the shopping list."""
        current = next(
            entry for entry in self.coordinator.data.items if entry.id == item.uid
        )
        term, sku = current.term, current.sku
        if item.summary is not None and item.summary != self._summary(current):
            # A renamed product becomes a free text item
            term, sku = item.summary.strip(), None
        await self._async_change(
            self.coordinator.client.update_shopping_list_item(
                current.id,
                completed=item.status == TodoItemStatus.COMPLETED,
                term=term,
                sku=sku,
            )
        )

    async def async_delete_todo_items(self, uids: list[str]) -> None:
        """Remove items from the shopping list."""
        await self._async_change(
            self.coordinator.client.remove_shopping_list_items(uids)
        )
