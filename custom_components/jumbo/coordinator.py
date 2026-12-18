"""Data update coordinators for the Jumbo integration."""

from collections import defaultdict
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from decimal import Decimal
from enum import StrEnum
from functools import partial
from typing import TYPE_CHECKING, Any

from aiojumbo import (
    Basket,
    EtaState,
    FulfilmentType,
    Jumbo,
    JumboAuthenticationError,
    JumboConnectionError,
    JumboError,
    NewBasketLine,
    Order,
    OrderEta,
    OrderStatus,
    OrderStatusCategory,
    OrderSummary,
    Product,
    ShoppingList,
)
from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.models import (
    StatisticData,
    StatisticMeanType,
    StatisticMetaData,
)
from homeassistant.components.recorder.statistics import (
    async_add_external_statistics,
    get_last_statistics,
    statistics_during_period,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CURRENCY_EURO
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util, slugify

from .const import (
    BASKET_UPDATE_INTERVAL,
    DOMAIN,
    LOGGER,
    ORDERS_UPDATE_INTERVAL,
    ORDERS_UPDATE_INTERVAL_ARRIVING,
    ORDERS_UPDATE_INTERVAL_OPEN,
    ORDERS_UPDATE_INTERVAL_PROCESSING,
    SHOPPING_LIST_UPDATE_INTERVAL,
)
from .departments import async_lookup_departments
from .missing import MissingProducts, missing_products
from .restock import Purchase, RestockPrediction, order_purchases, predict
from .slots import DeliverySlot, delivery_slots
from .spending import (
    JumboSpending,
    MonthSpending,
    add_months,
    department_spending,
    month_start,
    order_lines,
)
from .unavailable import UnavailableProducts

if TYPE_CHECKING:
    from .meal_plan import JumboMealPlan
    from .prices import JumboPriceCoordinator
    from .store import JumboStoreCoordinator

ORDERS_LIMIT = 5
UNFULFILLED_STATUSES = {OrderStatus.CANCELLED, OrderStatus.REJECTED}
ARRIVING_ETA_STATES = {EtaState.SEE_YOU_SOON, EtaState.ALMOST_THERE}
EARLIER_BOUGHT_PAGE_SIZE = 24
EARLIER_BOUGHT_MAX_PAGES = 10

SPENDING_UPDATE_INTERVAL = timedelta(hours=1)
DELIVERY_SLOTS_UPDATE_INTERVAL = timedelta(minutes=30)
SPENDING_PAGE_SIZE = 50
SPENT_STATUSES = {OrderStatus.COMPLETED}
SPENDING_MONTHS = 12

RESTOCK_UPDATE_INTERVAL = timedelta(hours=6)
RESTOCK_BACKFILL_INTERVAL = timedelta(minutes=5)
RESTOCK_RETRY_INTERVAL = timedelta(hours=1)
RESTOCK_STORAGE_VERSION = 1
RESTOCK_PAGE_SIZE = 25
# Only the recent past says how fast products run out now
RESTOCK_BACKFILL = timedelta(weeks=26)
RESTOCK_KEEP = timedelta(days=365)
RESTOCK_ORDERS_PER_UPDATE = 5

# Jumbo delivers in the Netherlands; the dates of its orders are Dutch dates
JUMBO_TIME_ZONE = dt_util.get_time_zone("Europe/Amsterdam")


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
    last_order_missing: MissingProducts | None
    orders: tuple[OrderSummary, ...]
    closed_orders: tuple[OrderSummary, ...]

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
    spending: JumboSpendingCoordinator
    orders: JumboOrdersCoordinator
    earlier_bought: JumboEarlierBoughtCoordinator
    shopping_list: JumboShoppingListCoordinator
    restock: JumboRestockCoordinator
    meal_plan: JumboMealPlan
    prices: JumboPriceCoordinator | None = None
    delivery_slots: JumboDeliverySlotsCoordinator | None = None
    store: JumboStoreCoordinator | None = None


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


def order_date(order: OrderSummary) -> date | None:
    """Return the Dutch date an order was delivered or collected on."""
    reservation = order.reservation
    value = order.delivery_date or (
        reservation.start_date_time if reservation else None
    )
    if value is None or (moment := dt_util.parse_datetime(value)) is None:
        return None
    return moment.astimezone(JUMBO_TIME_ZONE).date()


class JumboSpendingCoordinator(JumboCoordinator[JumboSpending]):
    """Coordinator for the money spent on online orders, imported as statistics.

    Every update writes one row per day, at midnight in the time zone of Home
    Assistant, from a lookback date until today. The rows are written again on the
    next update with the same values, so importing the same days twice does not
    count them twice. Older rows are left alone.
    """

    def __init__(
        self,
        hass: HomeAssistant,
        config_entry: JumboConfigEntry,
        client: Jumbo,
        restock: JumboRestockCoordinator,
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            config_entry,
            client,
            name="spending",
            update_interval=SPENDING_UPDATE_INTERVAL,
        )
        self.restock = restock
        # Keyed on the customer id so the history survives adding the account again
        self.statistic_id = f"{DOMAIN}:spent_{slugify(str(config_entry.unique_id))}"
        self._totals: dict[date, Decimal] | None = None
        self._imported_departments: dict[date, dict[str | None, Decimal]] = {}

    def _department_statistic_id(self, department: str | None) -> str:
        """Return the id of the monthly statistic of a department."""
        name = slugify(department) if department else ""
        return (
            f"{DOMAIN}:spending_{slugify(str(self.config_entry.unique_id))}"
            f"_{name or 'other'}"
        )

    async def _async_spent_per_day(self, since: date | None) -> dict[date, Decimal]:
        """Return what completed orders cost per day, from a date or of all orders."""
        spent: defaultdict[date, Decimal] = defaultdict(Decimal)
        offset = 0
        while True:
            page = await self.client.get_orders(
                OrderStatusCategory.CLOSED, offset=offset, limit=SPENDING_PAGE_SIZE
            )
            for order in page.orders:
                day = order_date(order)
                if (
                    day is not None
                    and (since is None or day >= since)
                    and order.status in SPENT_STATUSES
                    and order.total_to_pay is not None
                ):
                    spent[day] += order.total_to_pay.amount
            # Closed orders come newest first
            oldest = order_date(page.orders[-1]) if page.orders else None
            if (
                len(page.orders) < SPENDING_PAGE_SIZE
                or page.has_next is False
                or (since is not None and oldest is not None and oldest < since)
            ):
                return spent
            offset += SPENDING_PAGE_SIZE

    async def _async_last_statistic_date(self) -> date | None:
        last = await get_instance(self.hass).async_add_executor_job(
            partial(
                get_last_statistics,
                self.hass,
                1,
                self.statistic_id,
                convert_units=False,
                types=set(),
            )
        )
        if not (rows := last.get(self.statistic_id)):
            return None
        return dt_util.as_local(dt_util.utc_from_timestamp(rows[0]["start"])).date()

    async def _async_sum_before(self, day: date) -> float:
        start = dt_util.start_of_local_day(day - timedelta(days=1))
        stats = await get_instance(self.hass).async_add_executor_job(
            statistics_during_period,
            self.hass,
            start,
            start + timedelta(hours=1),
            {self.statistic_id},
            "hour",
            None,
            {"sum"},
        )
        rows = stats.get(self.statistic_id)
        return (rows[0].get("sum") or 0.0) if rows else 0.0

    async def _async_fetch(self) -> JumboSpending:
        today = dt_util.now(JUMBO_TIME_ZONE).date()
        current = month_start(today)
        window = add_months(current, 1 - SPENDING_MONTHS)
        # Last month too, for orders that were completed or corrected late; the
        # months before are read once
        totals_from = window if self._totals is None else add_months(current, -1)
        recorder = "recorder" in self.hass.config.components
        since: date | None = totals_from
        if recorder:
            last = await self._async_last_statistic_date()
            # Without statistics yet, all orders are imported
            since = min(totals_from, last) if last else None

        spent = await self._async_spent_per_day(since)
        if recorder and (first := since or min(spent, default=None)) is not None:
            await self._async_import(first, today, spent)

        totals: defaultdict[date, Decimal] = defaultdict(
            Decimal,
            {
                month: amount
                for month, amount in (self._totals or {}).items()
                if window <= month < totals_from
            },
        )
        for day, amount in spent.items():
            if day >= totals_from:
                totals[month_start(day)] += amount
        self._totals = dict(totals)

        departments = department_spending(
            self.restock.orders.values(), self.restock.departments
        )
        if recorder:
            await self._async_import_departments(current, departments)
        return JumboSpending(
            months=tuple(
                MonthSpending(
                    month=month,
                    total=totals[month],
                    departments=departments.get(month, {}),
                )
                for month in (
                    add_months(current, -index) for index in range(SPENDING_MONTHS)
                )
            )
        )

    async def _async_department_sums_before(
        self, month: date, statistic_ids: set[str]
    ) -> dict[str, float]:
        """Return the sum of the last row before a month of every statistic."""
        stats = await get_instance(self.hass).async_add_executor_job(
            statistics_during_period,
            self.hass,
            dt_util.utc_from_timestamp(0),
            dt_util.start_of_local_day(month),
            statistic_ids,
            "hour",
            None,
            {"sum"},
        )
        return {
            statistic_id: rows[-1].get("sum") or 0.0
            for statistic_id, rows in stats.items()
            if rows
        }

    async def _async_import_departments(
        self, current: date, departments: dict[date, dict[str | None, Decimal]]
    ) -> None:
        """Import the monthly statistics of the departments.

        Only the months of which every order is read are written; the months
        before keep the rows written when they were.
        """
        first = add_months(month_start(current - RESTOCK_BACKFILL), 1)
        months: list[date] = []
        month = first
        while month <= current:
            months.append(month)
            month = add_months(month, 1)
        spent = {month: departments.get(month, {}) for month in months}
        if spent == self._imported_departments:
            return
        names = {name for amounts in spent.values() for name in amounts}
        statistic_ids = {name: self._department_statistic_id(name) for name in names}
        sums = await self._async_department_sums_before(
            first, set(statistic_ids.values())
        )
        for name, statistic_id in statistic_ids.items():
            total = sums.get(statistic_id, 0.0)
            statistics: list[StatisticData] = []
            for month in months:
                amount = float(spent[month].get(name, 0))
                total = round(total + amount, 2)
                statistics.append(
                    StatisticData(
                        start=dt_util.start_of_local_day(month), state=amount, sum=total
                    )
                )
            async_add_external_statistics(
                self.hass,
                StatisticMetaData(
                    mean_type=StatisticMeanType.NONE,
                    has_sum=True,
                    name=f"{self.config_entry.title} {name or 'other products'}",
                    source=DOMAIN,
                    statistic_id=statistic_id,
                    unit_class=None,
                    unit_of_measurement=CURRENCY_EURO,
                ),
                statistics,
            )
        self._imported_departments = spent

    async def _async_import(
        self, first: date, today: date, spent: dict[date, Decimal]
    ) -> None:
        total = await self._async_sum_before(first)
        statistics: list[StatisticData] = []
        day = first
        while day <= today:
            amount = float(spent.get(day, 0))
            total = round(total + amount, 2)
            statistics.append(
                StatisticData(
                    start=dt_util.start_of_local_day(day), state=amount, sum=total
                )
            )
            day += timedelta(days=1)
        async_add_external_statistics(
            self.hass,
            StatisticMetaData(
                mean_type=StatisticMeanType.NONE,
                has_sum=True,
                name=f"{self.config_entry.title} online orders",
                source=DOMAIN,
                statistic_id=self.statistic_id,
                unit_class=None,
                unit_of_measurement=CURRENCY_EURO,
            ),
            statistics,
        )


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
        self.departments: dict[str, str | None] = {}
        self.unavailable = UnavailableProducts(client)

    async def _async_with_departments(self, basket: Basket) -> Basket:
        """Fill in the departments of the products, which the basket leaves out."""
        await async_lookup_departments(
            self.client, self.departments, (line.sku for line in basket.lines)
        )
        for line in basket.lines:
            if line.details is not None:
                line.details.root_category = self.departments.get(line.sku)
        return basket

    async def _async_publish(self, basket: Basket) -> Basket:
        self.async_set_updated_data(await self._async_with_departments(basket))
        return basket

    async def _async_fetch(self) -> Basket:
        basket = await self._async_with_departments(await self.client.get_basket())
        await self.unavailable.async_update(basket)
        return basket

    async def async_swap(self, line_id: str, sku: str, quantity: int) -> Basket:
        """Replace the product of a basket line by another product."""
        return await self._async_publish(
            await self.client.swap_basket_line(line_id, sku, quantity)
        )

    async def async_set_quantity(self, sku: str, quantity: int) -> Basket:
        """Set how many of a product are in the basket; 0 removes it."""
        return await self._async_publish(
            await self.client.set_basket_quantity(sku, quantity)
        )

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
        return await self._async_publish(basket)

    async def async_add_products(self, quantities: dict[str, int]) -> Basket:
        """Add products to the basket, on top of what is already in it.

        Products that are not in the basket yet are added in one request.
        """
        basket = current = await self.client.get_basket()
        new_lines: list[NewBasketLine] = []
        try:
            for sku, quantity in quantities.items():
                if (line := current.line_for_sku(sku)) is None:
                    new_lines.append(NewBasketLine(sku=sku, quantity=quantity))
                else:
                    basket = await self.client.update_basket_line(
                        line.id, int(line.quantity) + quantity
                    )
            if new_lines:
                basket = await self.client.add_basket_lines(new_lines)
        except JumboError:
            # Products changed before the error are in the basket already
            await self.async_request_refresh()
            raise
        return await self._async_publish(basket)

    async def async_remove_lines(self, line_ids: list[str]) -> None:
        """Remove lines from the basket."""
        await self._async_publish(await self.client.remove_basket_lines(line_ids))

    async def async_empty(self) -> None:
        """Remove everything from the basket."""
        await self.client.empty_basket()
        await self._async_publish(await self.client.get_basket())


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

        last_order = next(
            (
                order
                for order in closed_orders
                if order.status not in UNFULFILLED_STATUSES
            ),
            None,
        )
        return JumboOrders(
            next_order=next_order,
            editable_order=editable,
            eta=eta,
            last_order=last_order,
            last_order_missing=await self._async_missing_products(last_order),
            orders=(*processing_orders, *open_orders, *closed_orders),
            closed_orders=tuple(closed_orders),
        )

    async def _async_missing_products(
        self, order: OrderSummary | None
    ) -> MissingProducts | None:
        """Return what was missing from a completed order, fetched once per order."""
        if order is None or order.status is not OrderStatus.COMPLETED:
            return None
        if (
            self.data is not None
            and (known := self.data.last_order_missing) is not None
            and known.order_id == order.order_id
        ):
            return known
        details = await self.client.get_order(order.order_id)
        return missing_products(details) if details else None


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
        self.departments: dict[str, str | None] = {}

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
            self.departments.update(
                {product.sku: product.root_category for product in products}
            )
        return shopping_list


class JumboRestockCoordinator(JumboCoordinator[list[RestockPrediction]]):
    """Coordinator for the products that are expected to run out.

    The products of every completed online order are read once and kept in a
    store. The first time, the orders of the last 26 weeks are read, a few per
    update, so Jumbo is not asked for all of them at once.
    """

    def __init__(
        self, hass: HomeAssistant, config_entry: JumboConfigEntry, client: Jumbo
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            config_entry,
            client,
            name="restock",
            update_interval=RESTOCK_UPDATE_INTERVAL,
        )
        self.store = restock_store(hass, config_entry.entry_id)
        self.orders: dict[str, dict[str, Any]] = {}
        self.products: dict[str, dict[str, str | None]] = {}
        self.departments: dict[str, str | None] = {}

    async def async_load(self) -> None:
        """Load the orders read before, and predict from them until an update."""
        if stored := await self.store.async_load():
            self.orders = stored["orders"]
            self.products = stored["products"]
            self.departments = stored.get("departments", {})
        self.data = self._predict()

    @callback
    def _data_to_store(self) -> dict[str, Any]:
        return {
            "orders": self.orders,
            "products": self.products,
            "departments": self.departments,
        }

    async def _async_unread_orders(
        self, since: date
    ) -> list[tuple[OrderSummary, date]]:
        """Return the completed orders since a date that were not read yet."""
        unread: list[tuple[OrderSummary, date]] = []
        offset = 0
        while True:
            page = await self.client.get_orders(
                OrderStatusCategory.CLOSED, offset=offset, limit=RESTOCK_PAGE_SIZE
            )
            unread.extend(
                (order, day)
                for order in page.orders
                if (day := order_date(order)) is not None
                and day >= since
                and order.status in SPENT_STATUSES
                # Orders read before the spending per department have no lines
                and "lines" not in self.orders.get(order.order_id, {})
            )
            # Closed orders come newest first
            oldest = order_date(page.orders[-1]) if page.orders else None
            if (
                len(page.orders) < RESTOCK_PAGE_SIZE
                or page.has_next is False
                or (oldest is not None and oldest < since)
            ):
                return unread
            offset += RESTOCK_PAGE_SIZE

    def _add_order(self, order_id: str, day: date, order: Order | None) -> None:
        """Keep what an order brought; an order Jumbo does not know brought nothing."""
        self.orders[order_id] = {
            "date": day.isoformat(),
            "products": {
                purchase.sku: purchase.quantity
                for purchase in (order_purchases(order) if order else [])
            },
            "lines": order_lines(order) if order else {},
        }
        for item in order.items if order else []:
            if item.details is not None:
                self.products[item.sku] = {
                    "title": item.details.title,
                    "image": item.details.image,
                }

    def _forget_before(self, day: date) -> bool:
        """Forget the orders before a date; return whether any were forgotten."""
        kept = {
            order_id: order
            for order_id, order in self.orders.items()
            if date.fromisoformat(order["date"]) >= day
        }
        if len(kept) == len(self.orders):
            return False
        self.orders = kept
        bought = {sku for order in kept.values() for sku in order["products"]}
        self.products = {
            sku: product for sku, product in self.products.items() if sku in bought
        }
        paid = {sku for order in kept.values() for sku in order.get("lines", {})}
        self.departments = {
            sku: department
            for sku, department in self.departments.items()
            if sku in paid
        }
        return True

    def _predict(self) -> list[RestockPrediction]:
        return predict(
            [
                (
                    date.fromisoformat(order["date"]),
                    [
                        Purchase(sku=sku, quantity=quantity)
                        for sku, quantity in order["products"].items()
                    ],
                )
                for order in self.orders.values()
            ],
            self.products,
        )

    async def _async_fetch(self) -> list[RestockPrediction]:
        # Kept when the update fails
        self.update_interval = RESTOCK_RETRY_INTERVAL
        today = dt_util.now(JUMBO_TIME_ZONE).date()
        unread = await self._async_unread_orders(today - RESTOCK_BACKFILL)
        changed = self._forget_before(today - RESTOCK_KEEP)
        try:
            for summary, day in unread[:RESTOCK_ORDERS_PER_UPDATE]:
                order = await self.client.get_order(summary.order_id)
                self._add_order(summary.order_id, day, order)
                changed = True
        finally:
            if changed:
                self.store.async_delay_save(self._data_to_store)
        known = len(self.departments)
        await async_lookup_departments(
            self.client,
            self.departments,
            (sku for order in self.orders.values() for sku in order.get("lines", {})),
        )
        if len(self.departments) != known:
            self.store.async_delay_save(self._data_to_store)
        self.update_interval = (
            RESTOCK_BACKFILL_INTERVAL
            if len(unread) > RESTOCK_ORDERS_PER_UPDATE
            else RESTOCK_UPDATE_INTERVAL
        )
        return self._predict()


def restock_store(hass: HomeAssistant, entry_id: str) -> Store[dict[str, Any]]:
    """Return the store with the products of the orders of an entry."""
    return Store(hass, RESTOCK_STORAGE_VERSION, f"{DOMAIN}.{entry_id}.purchases")


class JumboDeliverySlotsCoordinator(JumboCoordinator[list[DeliverySlot]]):
    """Coordinator for the delivery slots that can be chosen at checkout."""

    def __init__(
        self, hass: HomeAssistant, config_entry: JumboConfigEntry, client: Jumbo
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            config_entry,
            client,
            name="delivery_slots",
            update_interval=DELIVERY_SLOTS_UPDATE_INTERVAL,
        )

    async def _async_fetch(self) -> list[DeliverySlot]:
        return delivery_slots(await self.client.get_delivery_periods())
