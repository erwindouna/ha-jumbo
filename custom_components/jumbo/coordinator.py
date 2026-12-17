"""Data update coordinators for the Jumbo integration."""

from dataclasses import dataclass
from datetime import datetime, timedelta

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
    Product,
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
)

CLOSED_ORDERS_LIMIT = 5
UNFULFILLED_STATUSES = {OrderStatus.CANCELLED, OrderStatus.REJECTED}
EARLIER_BOUGHT_PAGE_SIZE = 24
EARLIER_BOUGHT_MAX_PAGES = 10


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
    earlier_bought: JumboEarlierBoughtCoordinator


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
        update_interval: timedelta | None,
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


class JumboEarlierBoughtCoordinator(JumboCoordinator[list[Product]]):
    """Coordinator for the products bought before, most bought first."""

    def __init__(
        self, hass: HomeAssistant, config_entry: JumboConfigEntry, client: Jumbo
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            config_entry,
            client,
            name="earlier_bought",
            update_interval=None,
        )

    async def async_scheduled_refresh(self, now: datetime) -> None:
        """Refresh the cache; no entity listens to schedule it."""
        await self.async_refresh()

    async def _async_fetch(self) -> list[Product]:
        products: list[Product] = []
        for page in range(EARLIER_BOUGHT_MAX_PAGES):
            result = await self.client.get_earlier_bought_products(
                offset=page * EARLIER_BOUGHT_PAGE_SIZE, limit=EARLIER_BOUGHT_PAGE_SIZE
            )
            products.extend(result.products)
            if len(result.products) < EARLIER_BOUGHT_PAGE_SIZE or (
                result.products_count is not None
                and len(products) >= result.products_count
            ):
                break
        return products
