"""Data update coordinators for the Jumbo integration."""

from dataclasses import dataclass
from datetime import timedelta

from aiojumbo import (
    Basket,
    FulfilmentType,
    Jumbo,
    JumboAuthenticationError,
    JumboConnectionError,
    JumboError,
    OrderEta,
    OrderStatus,
    OrderStatusCategory,
    OrderSummary,
    ShoppingList,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import (
    BASKET_UPDATE_INTERVAL,
    DOMAIN,
    LOGGER,
    ORDERS_UPDATE_INTERVAL,
    ORDERS_UPDATE_INTERVAL_OPEN,
    ORDERS_UPDATE_INTERVAL_PROCESSING,
    SHOPPING_LIST_UPDATE_INTERVAL,
)

CLOSED_ORDERS_LIMIT = 5
UNFULFILLED_STATUSES = {OrderStatus.CANCELLED, OrderStatus.REJECTED}


@dataclass(frozen=True, kw_only=True)
class JumboOrders:
    """The orders the entities are built on."""

    next_order: OrderSummary | None
    eta: OrderEta | None
    last_order: OrderSummary | None


@dataclass(kw_only=True)
class JumboData:
    """Runtime data of a Jumbo config entry."""

    client: Jumbo
    basket: JumboBasketCoordinator
    orders: JumboOrdersCoordinator
    shopping_list: JumboShoppingListCoordinator


type JumboConfigEntry = ConfigEntry[JumboData]


class JumboCoordinator[DataT](DataUpdateCoordinator[DataT]):
    """Base coordinator that maps the errors of the Jumbo client."""

    config_entry: JumboConfigEntry

    def __init__(
        self,
        hass: HomeAssistant,
        config_entry: JumboConfigEntry,
        client: Jumbo,
        *,
        name: str,
        update_interval: timedelta,
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            LOGGER,
            config_entry=config_entry,
            name=f"{DOMAIN}_{name}",
            update_interval=update_interval,
        )
        self.client = client

    async def _async_update_data(self) -> DataT:
        try:
            return await self._async_fetch()
        except JumboAuthenticationError as err:
            raise ConfigEntryAuthFailed(
                translation_domain=DOMAIN, translation_key="auth_failed"
            ) from err
        except JumboConnectionError as err:
            raise UpdateFailed(
                translation_domain=DOMAIN, translation_key="cannot_connect"
            ) from err
        except JumboError as err:
            raise UpdateFailed(
                translation_domain=DOMAIN, translation_key="request_refused"
            ) from err

    async def _async_fetch(self) -> DataT:
        raise NotImplementedError


class JumboBasketCoordinator(JumboCoordinator[Basket]):
    """Coordinator for the basket."""

    def __init__(
        self, hass: HomeAssistant, config_entry: JumboConfigEntry, client: Jumbo
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            config_entry,
            client,
            name="basket",
            update_interval=BASKET_UPDATE_INTERVAL,
        )

    async def _async_fetch(self) -> Basket:
        return await self.client.get_basket()

    async def async_set_quantity(self, sku: str, quantity: int) -> Basket:
        """Set how many of a product are in the basket; 0 removes it."""
        basket = await self.client.set_basket_quantity(sku, quantity)
        self.async_set_updated_data(basket)
        return basket

    async def async_add_product(self, sku: str, quantity: int) -> Basket:
        """Add a product to the basket, on top of what is already in it."""
        line = (await self.client.get_basket()).line_for_sku(sku)
        basket = (
            await self.client.add_to_basket(sku, quantity)
            if line is None
            else await self.client.update_basket_line(
                line.id, int(line.quantity) + quantity
            )
        )
        self.async_set_updated_data(basket)
        return basket

    async def async_remove_lines(self, line_ids: list[str]) -> None:
        """Remove lines from the basket."""
        self.async_set_updated_data(await self.client.remove_basket_lines(line_ids))

    async def async_empty(self) -> None:
        """Remove everything from the basket."""
        await self.client.empty_basket()
        self.async_set_updated_data(await self.client.get_basket())


class JumboOrdersCoordinator(JumboCoordinator[JumboOrders]):
    """Coordinator for the orders."""

    def __init__(
        self, hass: HomeAssistant, config_entry: JumboConfigEntry, client: Jumbo
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            config_entry,
            client,
            name="orders",
            update_interval=ORDERS_UPDATE_INTERVAL,
        )

    async def _async_first_order(
        self, status_category: OrderStatusCategory
    ) -> OrderSummary | None:
        page = await self.client.get_orders(status_category, limit=1)
        return next(iter(page.orders), None)

    async def _async_fetch(self) -> JumboOrders:
        processing = await self._async_first_order(OrderStatusCategory.PROCESSING)
        next_order = processing or await self._async_first_order(
            OrderStatusCategory.OPEN
        )
        eta = (
            await self.client.get_order_eta(processing.order_id)
            if processing is not None
            and processing.fulfilment_type is FulfilmentType.HOME_DELIVERY
            else None
        )
        closed = await self.client.get_orders(
            OrderStatusCategory.CLOSED, limit=CLOSED_ORDERS_LIMIT
        )

        if processing is not None:
            self.update_interval = ORDERS_UPDATE_INTERVAL_PROCESSING
        elif next_order is not None:
            self.update_interval = ORDERS_UPDATE_INTERVAL_OPEN
        else:
            self.update_interval = ORDERS_UPDATE_INTERVAL

        return JumboOrders(
            next_order=next_order,
            eta=eta,
            last_order=next(
                (
                    order
                    for order in closed.orders
                    if order.status not in UNFULFILLED_STATUSES
                ),
                None,
            ),
        )


class JumboShoppingListCoordinator(JumboCoordinator[ShoppingList]):
    """Coordinator for the in-store shopping list."""

    def __init__(
        self, hass: HomeAssistant, config_entry: JumboConfigEntry, client: Jumbo
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            config_entry,
            client,
            name="shopping_list",
            update_interval=SHOPPING_LIST_UPDATE_INTERVAL,
        )
        self.product_titles: dict[str, str] = {}

    async def _async_fetch(self) -> ShoppingList:
        shopping_list = await self.client.get_shopping_list()
        if unknown := {
            item.sku
            for item in shopping_list.items
            if item.sku and item.sku not in self.product_titles
        }:
            products = await self.client.get_products(sorted(unknown))
            self.product_titles.update(
                {product.sku: product.title for product in products}
            )
        return shopping_list
