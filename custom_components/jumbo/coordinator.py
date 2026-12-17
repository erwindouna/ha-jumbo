"""Data update coordinators for the Jumbo integration."""

from dataclasses import dataclass
from datetime import datetime, timedelta
from enum import StrEnum

from aiojumbo import (
    Basket,
    EtaState,
    FulfilmentType,
    Jumbo,
    JumboAuthenticationError,
    JumboConnectionError,
    JumboError,
    OrderEta,
    OrderStatus,
    OrderStatusCategory,
    OrderSummary,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from .const import (
    BASKET_UPDATE_INTERVAL,
    DOMAIN,
    LOGGER,
    ORDERS_UPDATE_INTERVAL,
    ORDERS_UPDATE_INTERVAL_ARRIVING,
    ORDERS_UPDATE_INTERVAL_OPEN,
    ORDERS_UPDATE_INTERVAL_PROCESSING,
)

ORDERS_LIMIT = 5
UNFULFILLED_STATUSES = {OrderStatus.CANCELLED, OrderStatus.REJECTED}
ARRIVING_ETA_STATES = {EtaState.SEE_YOU_SOON, EtaState.ALMOST_THERE}


class OrderStage(StrEnum):
    """Stage of an order, as the Jumbo app groups its statuses."""

    OPEN = "open"
    PROCESSING = "processing"
    OUT_FOR_DELIVERY = "out_for_delivery"
    READY_FOR_COLLECTION = "ready_for_collection"
    DELIVERED = "delivered"
    COLLECTED = "collected"
    CANCELLED = "cancelled"
    NOT_DELIVERED = "not_delivered"
    NOT_COLLECTED = "not_collected"


ORDER_STAGES = {
    OrderStatus.OPEN: OrderStage.OPEN,
    OrderStatus.NEW: OrderStage.OPEN,
    OrderStatus.PLACED: OrderStage.PROCESSING,
    OrderStatus.PLANNED_BUT_NOT_PICKED: OrderStage.PROCESSING,
    OrderStatus.DISPATCHED: OrderStage.PROCESSING,
    OrderStatus.ALLOCATED_TO_VAN: OrderStage.PROCESSING,
    OrderStatus.WAITING_CUSTOMER: OrderStage.OUT_FOR_DELIVERY,
    OrderStatus.READY_FOR_DELIVERY: OrderStage.OUT_FOR_DELIVERY,
    OrderStatus.RETRIEVAL_IN_PROGRESS: OrderStage.OUT_FOR_DELIVERY,
    OrderStatus.REVIEW_WITH_CUSTOMER: OrderStage.OUT_FOR_DELIVERY,
    OrderStatus.COMPLETED: OrderStage.DELIVERED,
    OrderStatus.CANCELLED: OrderStage.CANCELLED,
    OrderStatus.UNCOLLECTED: OrderStage.NOT_DELIVERED,
    OrderStatus.REJECTED: OrderStage.NOT_DELIVERED,
}
COLLECTION_STAGES = {
    OrderStage.OUT_FOR_DELIVERY: OrderStage.READY_FOR_COLLECTION,
    OrderStage.DELIVERED: OrderStage.COLLECTED,
    OrderStage.NOT_DELIVERED: OrderStage.NOT_COLLECTED,
}


@dataclass(frozen=True, kw_only=True)
class JumboOrders:
    """The orders the entities are built on."""

    next_order: OrderSummary | None
    editable_order: OrderSummary | None
    eta: OrderEta | None
    last_order: OrderSummary | None
    orders: tuple[OrderSummary, ...]

    @property
    def editable_order_cutoff(self) -> datetime | None:
        """Return the deadline to change the first open order."""
        if (
            self.editable_order is None
            or self.editable_order.reservation is None
            or not self.editable_order.reservation.cutoff_date_time
        ):
            return None
        return _parse_timestamp(self.editable_order.reservation.cutoff_date_time)


@dataclass(kw_only=True)
class JumboData:
    """Runtime data of a Jumbo config entry."""

    client: Jumbo
    basket: JumboBasketCoordinator
    orders: JumboOrdersCoordinator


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

    async def _async_orders(
        self, status_category: OrderStatusCategory
    ) -> list[OrderSummary]:
        return (
            await self.client.get_orders(status_category, limit=ORDERS_LIMIT)
        ).orders

    async def _async_fetch(self) -> JumboOrders:
        processing_orders = await self._async_orders(OrderStatusCategory.PROCESSING)
        open_orders = await self._async_orders(OrderStatusCategory.OPEN)
        closed_orders = await self._async_orders(OrderStatusCategory.CLOSED)
        # Processing orders come latest delivery first; the next one is the last
        processing = processing_orders[-1] if processing_orders else None
        editable = next(iter(open_orders), None)
        next_order = processing or editable
        eta = (
            await self.client.get_order_eta(processing.order_id)
            if processing is not None
            and processing.fulfilment_type is FulfilmentType.HOME_DELIVERY
            else None
        )

        if processing is not None and _is_arriving(processing, eta):
            self.update_interval = ORDERS_UPDATE_INTERVAL_ARRIVING
        elif processing is not None:
            self.update_interval = ORDERS_UPDATE_INTERVAL_PROCESSING
        elif next_order is not None:
            self.update_interval = ORDERS_UPDATE_INTERVAL_OPEN
        else:
            self.update_interval = ORDERS_UPDATE_INTERVAL

        return JumboOrders(
            next_order=next_order,
            editable_order=editable,
            eta=eta,
            last_order=next(
                (
                    order
                    for order in closed_orders
                    if order.status not in UNFULFILLED_STATUSES
                ),
                None,
            ),
            orders=(*processing_orders, *open_orders, *closed_orders),
        )


def order_stage(order: OrderSummary) -> OrderStage | None:
    """Return the stage of an order."""
    if order.status is None or (stage := ORDER_STAGES.get(order.status)) is None:
        return None
    if order.fulfilment_type is FulfilmentType.COLLECTION:
        return COLLECTION_STAGES.get(stage, stage)
    return stage


def _is_arriving(order: OrderSummary, eta: OrderEta | None) -> bool:
    if order_stage(order) is OrderStage.OUT_FOR_DELIVERY or (
        eta is not None and eta.state in ARRIVING_ETA_STATES
    ):
        return True
    if order.reservation is None:
        return False
    start = _parse_timestamp(order.reservation.start_date_time)
    end = _parse_timestamp(order.reservation.end_date_time)
    return start is not None and end is not None and start <= dt_util.utcnow() <= end


def _parse_timestamp(value: str | None) -> datetime | None:
    return dt_util.parse_datetime(value) if value else None
