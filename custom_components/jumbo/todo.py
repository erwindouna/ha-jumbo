"""Todo list for the Jumbo basket."""

from typing import TYPE_CHECKING

from aiojumbo import BasketLine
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

from .const import DOMAIN
from .coordinator import JumboBasketCoordinator, JumboConfigEntry
from .entity import JumboEntity
from .helpers import async_resolve_product, jumbo_errors

PARALLEL_UPDATES = 1

BASKET = EntityDescription(key="basket", translation_key="basket")


async def async_setup_entry(
    hass: HomeAssistant,
    entry: JumboConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the Jumbo basket."""
    async_add_entities([JumboBasketTodoList(entry.runtime_data.basket, BASKET)])


def _description(line: BasketLine) -> str:
    parts = [f"{line.quantity:g}x"]
    if (product := line.details) is not None:
        if product.subtitle:
            parts.append(product.subtitle)
        if product.price is not None:
            price = product.price.promo_price or product.price.price
            parts.append(f"€ {price / 100:.2f}")
    return ", ".join(parts)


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
