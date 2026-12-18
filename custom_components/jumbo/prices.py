"""Price tracking of the products of a Jumbo customer."""

from dataclasses import dataclass, field, replace
from datetime import date, datetime, timedelta
from enum import StrEnum
from functools import partial
from itertools import batched
from typing import Any, NotRequired, TypedDict

from aiojumbo import Jumbo, Product
from homeassistant.components.recorder.models import (
    StatisticData,
    StatisticMeanType,
    StatisticMetaData,
)
from homeassistant.components.recorder.statistics import (
    async_add_external_statistics,
)
from homeassistant.const import CURRENCY_EURO
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util, slugify

from .const import DOMAIN
from .coordinator import (
    JumboBasketCoordinator,
    JumboConfigEntry,
    JumboCoordinator,
    JumboEarlierBoughtCoordinator,
    JumboRestockCoordinator,
)
from .matching import is_available

STORAGE_VERSION = 1
SAVE_DELAY = 10
HISTORY_DAYS = 90
LOWEST_DAYS = 30
PRODUCTS_PER_REQUEST = 50
RETRY_INTERVAL = timedelta(hours=1)


class PriceAlertType(StrEnum):
    """Why a price alert fires."""

    PRICE_DROP = "price_drop"
    PROMOTION_STARTED = "promotion_started"
    LOWEST_IN_30_DAYS = "lowest_in_30_days"
    FAVOURITE_ON_OFFER = "favourite_on_offer"


class StoredPoint(TypedDict):
    """A price of a day, as stored."""

    date: str
    price: int
    promo_price: int | None
    promotion: str | None
    promotion_start: str | None
    promotion_end: str | None


class StoredProduct(TypedDict):
    """A tracked product, as stored."""

    title: str
    image: str | None
    available: bool
    missing_since: str | None
    history: list[StoredPoint]


class StoredPrices(TypedDict):
    """The price tracking data of a config entry, as stored."""

    watched: list[str]
    last_poll: str | None
    products: dict[str, StoredProduct]
    favourites_list: NotRequired[list[str]]
    offers: NotRequired[dict[str, str]]


def euros(cents: int) -> float:
    """Return an amount in cents as euros."""
    return round(cents / 100, 2)


def price_store(hass: HomeAssistant, entry_id: str) -> Store[StoredPrices]:
    """Return the store with the price history of a config entry."""
    return Store(hass, STORAGE_VERSION, f"{DOMAIN}.prices.{entry_id}")


def price_statistic_id(sku: str) -> str:
    """Return the ID of the external statistic with the prices of a product."""
    return f"{DOMAIN}:price_{slugify(sku)}"


@dataclass(frozen=True, kw_only=True)
class PricePoint:
    """The price of a product on a day; the last one read that day."""

    day: date
    price: int
    promo_price: int | None
    promotion: str | None = None
    promotion_start: datetime | None = None
    promotion_end: datetime | None = None

    @property
    def on_promotion(self) -> bool:
        """Return whether the product is in a promotion.

        Multi-buy deals such as "1+1 gratis" only have a promotion text; deals with
        a fixed price have a promo price.
        """
        return self.promotion is not None or (
            self.promo_price is not None and self.promo_price < self.price
        )

    @property
    def effective(self) -> int:
        """Return what the product costs, with the promotion."""
        if self.promo_price is not None and self.promo_price < self.price:
            return self.promo_price
        return self.price

    @property
    def offer_key(self) -> str:
        """Return what tells one promotion period apart from the next."""
        return "|".join(
            (
                self.promotion or "",
                _isoformat(self.promotion_end) or "",
                str(self.promo_price) if self.promotion is None else "",
            )
        )


@dataclass(kw_only=True)
class TrackedProduct:
    """A product whose prices are tracked."""

    sku: str
    title: str
    image: str | None = None
    available: bool = True
    missing_since: datetime | None = None
    history: list[PricePoint] = field(default_factory=list)

    @property
    def current(self) -> PricePoint | None:
        """Return the last price read."""
        return self.history[-1] if self.history else None

    def add(self, point: PricePoint) -> None:
        """Add a price, replacing an earlier price of the same day."""
        if self.history and self.history[-1].day == point.day:
            self.history[-1] = point
        else:
            self.history.append(point)

    def since(self, day: date) -> list[PricePoint]:
        """Return the prices from a day on."""
        return [point for point in self.history if point.day >= day]


@dataclass(frozen=True, kw_only=True)
class PriceAlert:
    """A price change worth telling about."""

    type: PriceAlertType
    product: TrackedProduct
    old: PricePoint
    new: PricePoint
    watched: bool
    frequently_bought: bool
    on_favourites_list: bool


@dataclass(frozen=True, kw_only=True)
class JumboPrices:
    """The tracked products, and the alerts of the last poll."""

    products: dict[str, TrackedProduct]
    watched: tuple[str, ...]
    tracked: frozenset[str]
    frequently_bought: frozenset[str] = frozenset()
    favourites_list: frozenset[str] = frozenset()
    alerts: tuple[PriceAlert, ...] = ()
    last_poll: datetime | None = None

    @property
    def deals(self) -> list[tuple[TrackedProduct, PricePoint]]:
        """Return the tracked products that are on promotion now, with their price."""
        return [
            (product, current)
            for sku in sorted(self.tracked)
            if (product := self.products.get(sku))
            and product.missing_since is None
            and product.available
            and (current := product.current)
            and current.on_promotion
        ]

    def is_favourite(self, sku: str) -> bool:
        """Return whether a product is tracked as one of the favourites."""
        return sku in self.frequently_bought or sku in self.favourites_list


def price_point(product: Product, day: date) -> PricePoint | None:
    """Return the price and deal of a product that was read, or None without a price.

    All deal information of a product is derived here.
    """
    if (price := product.price) is None:
        return None
    promotion = next(
        (promotion for promotion in product.promotions if promotion.text), None
    )
    return PricePoint(
        day=day,
        price=price.price,
        promo_price=price.promo_price,
        promotion=promotion.text if promotion else None,
        promotion_start=promotion.start if promotion else None,
        promotion_end=promotion.end if promotion else None,
    )


def _alert_type(
    product: TrackedProduct, previous: PricePoint, point: PricePoint
) -> PriceAlertType | None:
    """Return why a new price is worth an alert, or None."""
    if point.on_promotion and (
        not previous.on_promotion or point.promotion != previous.promotion
    ):
        return PriceAlertType.PROMOTION_STARTED
    if point.effective >= previous.effective:
        return None
    window_start = point.day - timedelta(days=LOWEST_DAYS)
    lowest = min(
        (earlier.effective for earlier in product.since(window_start)), default=None
    )
    # Only with a full window of history; a product tracked for a week has no
    # 30-day low yet
    if (
        product.history[0].day <= window_start
        and lowest is not None
        and point.effective < lowest
    ):
        return PriceAlertType.LOWEST_IN_30_DAYS
    return PriceAlertType.PRICE_DROP


def _point_to_store(point: PricePoint) -> StoredPoint:
    return {
        "date": point.day.isoformat(),
        "price": point.price,
        "promo_price": point.promo_price,
        "promotion": point.promotion,
        "promotion_start": _isoformat(point.promotion_start),
        "promotion_end": _isoformat(point.promotion_end),
    }


def _isoformat(moment: datetime | None) -> str | None:
    return moment.isoformat() if moment else None


def _parse(value: str | None) -> datetime | None:
    return dt_util.parse_datetime(value) if value else None


def _product_from_store(sku: str, stored: StoredProduct) -> TrackedProduct:
    return TrackedProduct(
        sku=sku,
        title=stored["title"],
        image=stored["image"],
        available=stored["available"],
        missing_since=_parse(stored["missing_since"]),
        history=[
            PricePoint(
                day=date.fromisoformat(point["date"]),
                price=point["price"],
                promo_price=point["promo_price"],
                promotion=point["promotion"],
                promotion_start=_parse(point["promotion_start"]),
                promotion_end=_parse(point["promotion_end"]),
            )
            for point in stored["history"]
        ],
    )


class JumboPriceCoordinator(JumboCoordinator[JumboPrices]):
    """Coordinator that reads the prices of the products of the customer.

    It tracks the watched products, the products in the basket and the products
    bought before, and unless turned off the favourites: the products bought in at
    least 3 orders and the products on the favourites list of the customer. A poll
    reads them all with as few requests as possible, records the prices as external
    statistics and in a local history for the alerts. After a restart, the next
    poll waits until the interval since the last one has passed.
    """

    def __init__(
        self,
        hass: HomeAssistant,
        config_entry: JumboConfigEntry,
        client: Jumbo,
        *,
        basket: JumboBasketCoordinator,
        earlier_bought: JumboEarlierBoughtCoordinator,
        restock: JumboRestockCoordinator,
        interval: timedelta,
        track_favourites: bool,
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass, config_entry, client, name="prices", update_interval=interval
        )
        self._interval = interval
        self._basket = basket
        self._earlier_bought = earlier_bought
        self._restock = restock
        self._track_favourites = track_favourites
        self._store = price_store(hass, config_entry.entry_id)
        self._products: dict[str, TrackedProduct] = {}
        # A dict keeps the order in which products were watched
        self._watched: dict[str, None] = {}
        self._last_poll: datetime | None = None
        self._favourites_list: list[str] = []
        # The promotion each favourite was alerted for, to alert once per promotion
        self._offers: dict[str, str] = {}

    async def async_load(self) -> None:
        """Load the history and the watched products, as the data until a poll."""
        if (stored := await self._store.async_load()) is not None:
            self._watched = dict.fromkeys(stored["watched"])
            self._last_poll = _parse(stored["last_poll"])
            self._products = {
                sku: _product_from_store(sku, product)
                for sku, product in stored["products"].items()
            }
            self._favourites_list = stored.get("favourites_list", [])
            self._offers = stored.get("offers", {})
        self.data = self._snapshot()

    def _to_store(self) -> StoredPrices:
        return {
            "watched": list(self._watched),
            "last_poll": _isoformat(self._last_poll),
            "products": {
                sku: {
                    "title": product.title,
                    "image": product.image,
                    "available": product.available,
                    "missing_since": (
                        product.missing_since.isoformat()
                        if product.missing_since
                        else None
                    ),
                    "history": [_point_to_store(point) for point in product.history],
                }
                for sku, product in self._products.items()
            },
            "favourites_list": self._favourites_list,
            "offers": self._offers,
        }

    def _frequently_bought(self) -> frozenset[str]:
        if not self._track_favourites:
            return frozenset()
        return frozenset(prediction.sku for prediction in self._restock.data)

    def _on_favourites_list(self) -> frozenset[str]:
        if not self._track_favourites:
            return frozenset()
        return frozenset(self._favourites_list)

    def _tracked_skus(self) -> list[str]:
        skus = dict(self._watched)
        skus.update((line.sku, None) for line in self._basket.data.lines if line.sku)
        skus.update((product.sku, None) for product in self._earlier_bought.data)
        skus.update(dict.fromkeys(sorted(self._frequently_bought())))
        skus.update(dict.fromkeys(sorted(self._on_favourites_list())))
        return list(skus)

    def _snapshot(self, alerts: tuple[PriceAlert, ...] = ()) -> JumboPrices:
        return JumboPrices(
            products=self._products,
            watched=tuple(self._watched),
            tracked=frozenset(self._tracked_skus()),
            frequently_bought=self._frequently_bought(),
            favourites_list=self._on_favourites_list(),
            alerts=alerts,
            last_poll=self._last_poll,
        )

    async def _async_favourites_list(self) -> list[str]:
        """Return the SKUs on the favourites list of the customer."""
        lists = await self.client.get_product_lists(limit=1)
        if (favourites := lists.favourites) is None:
            return []
        return await self.client.get_product_list_skus(favourites.id)

    async def _async_fetch(self) -> JumboPrices:
        now = dt_util.utcnow()
        if (
            self._last_poll is not None
            and (due := self._last_poll + self._interval) > now
        ):
            self.update_interval = due - now
            return self._snapshot()
        # Try again sooner than the interval when the poll fails
        self.update_interval = RETRY_INTERVAL
        if self._track_favourites:
            self._favourites_list = await self._async_favourites_list()
        skus = self._tracked_skus()
        found: dict[str, Product] = {}
        for chunk in batched(skus, PRODUCTS_PER_REQUEST, strict=False):
            found.update(
                (product.sku, product)
                for product in await self.client.get_products(list(chunk))
            )
        self.update_interval = self._interval
        self._last_poll = now
        alerts = tuple(self._record(skus, found, now))
        self._prune(set(skus))
        self._store.async_delay_save(self._to_store, SAVE_DELAY)
        return self._snapshot(alerts)

    def _record(
        self, skus: list[str], found: dict[str, Product], now: datetime
    ) -> list[PriceAlert]:
        """Record the prices that were read and return the alerts."""
        today = dt_util.as_local(now).date()
        alerts: list[PriceAlert] = []
        offers: list[PriceAlert] = []
        recorded: list[tuple[TrackedProduct, PricePoint]] = []
        frequently_bought = self._frequently_bought()
        favourites_list = self._on_favourites_list()
        self._offers = {
            sku: key
            for sku, key in self._offers.items()
            if sku in frequently_bought | favourites_list
        }
        for sku in skus:
            tracked = self._products.get(sku)
            product = found.get(sku)
            if product is None or (point := price_point(product, today)) is None:
                if tracked is None:
                    continue
                if product is not None:
                    tracked.available = False
                elif tracked.missing_since is None:
                    tracked.missing_since = now
                continue
            tracked = self._update_product(product)
            alert = partial(
                PriceAlert,
                product=tracked,
                new=point,
                watched=sku in self._watched,
                frequently_bought=sku in frequently_bought,
                on_favourites_list=sku in favourites_list,
            )
            if (
                tracked.available
                and (old := tracked.current) is not None
                and (alert_type := _alert_type(tracked, old, point)) is not None
            ):
                alerts.append(alert(type=alert_type, old=old))
            if sku in frequently_bought or sku in favourites_list:
                if not point.on_promotion:
                    self._offers.pop(sku, None)
                elif tracked.available and self._offers.get(sku) != point.offer_key:
                    self._offers[sku] = point.offer_key
                    offers.append(
                        alert(
                            type=PriceAlertType.FAVOURITE_ON_OFFER,
                            old=replace(point, promo_price=None, promotion=None),
                        )
                    )
            tracked.add(point)
            recorded.append((tracked, point))
        self._async_import_statistics(recorded, now)
        return [*alerts, *offers]

    def _update_product(self, product: Product) -> TrackedProduct:
        """Update the title, image and availability of a product that was read."""
        tracked = self._products.setdefault(
            product.sku, TrackedProduct(sku=product.sku, title=product.title)
        )
        tracked.title = product.title
        tracked.image = product.image
        tracked.available = is_available(product)
        tracked.missing_since = None
        return tracked

    def _prune(self, tracked: set[str]) -> None:
        """Forget prices older than the history, and products without prices left."""
        first_day = dt_util.now().date() - timedelta(days=HISTORY_DAYS)
        for sku, product in list(self._products.items()):
            product.history = product.since(first_day)
            if not product.history and sku not in tracked:
                del self._products[sku]

    def _async_import_statistics(
        self, prices: list[tuple[TrackedProduct, PricePoint]], now: datetime
    ) -> None:
        if "recorder" not in self.hass.config.components:
            return
        start = now.replace(minute=0, second=0, microsecond=0)
        for product, point in prices:
            price = euros(point.effective)
            async_add_external_statistics(
                self.hass,
                StatisticMetaData(
                    mean_type=StatisticMeanType.ARITHMETIC,
                    has_sum=False,
                    name=product.title,
                    source=DOMAIN,
                    statistic_id=price_statistic_id(product.sku),
                    unit_class=None,
                    unit_of_measurement=CURRENCY_EURO,
                ),
                [StatisticData(start=start, mean=price, min=price, max=price)],
            )

    def _async_publish(self) -> None:
        """Show a change of the watched products without moving the next poll."""
        self._store.async_delay_save(self._to_store, SAVE_DELAY)
        self.data = self._snapshot()
        self.async_update_listeners()

    def async_watch(self, product: Product) -> None:
        """Watch a product and record its price now."""
        self._watched[product.sku] = None
        if (point := price_point(product, dt_util.now().date())) is not None:
            tracked = self._update_product(product)
            tracked.add(point)
            self._async_import_statistics([(tracked, point)], dt_util.utcnow())
        self._async_publish()

    def async_unwatch(self, sku: str) -> None:
        """Stop watching a product; its history is kept."""
        del self._watched[sku]
        self._async_publish()


def point_to_json(point: PricePoint) -> dict[str, Any]:
    """Return a price of a day, in euros."""
    return {
        "date": point.day.isoformat(),
        "price": euros(point.price),
        "promo_price": (
            euros(point.effective) if point.effective < point.price else None
        ),
        "effective": euros(point.effective),
        "promotion": point.promotion,
        "promotion_start": _isoformat(point.promotion_start),
        "promotion_end": _isoformat(point.promotion_end),
    }


def product_prices_to_json(
    prices: JumboPrices,
    product: TrackedProduct,
    days: int,
    *,
    history: bool,
) -> dict[str, Any]:
    """Return the prices of a tracked product over a number of days."""
    points = product.since(dt_util.now().date() - timedelta(days=days - 1))
    current = product.current
    result: dict[str, Any] = {
        "sku": product.sku,
        "title": product.title,
        "image": product.image,
        "watched": product.sku in prices.watched,
        "tracked": product.sku in prices.tracked,
        "favourite": prices.is_favourite(product.sku),
        "available": product.available and product.missing_since is None,
        "missing_since": (_isoformat(product.missing_since)),
        "statistic_id": price_statistic_id(product.sku),
        "current": point_to_json(current) if current else None,
        "lowest": euros(min(point.effective for point in points)) if points else None,
        "highest": euros(max(point.effective for point in points)) if points else None,
    }
    if history:
        result["history"] = [point_to_json(point) for point in points]
    return result


def price_overview_to_json(prices: JumboPrices, days: int) -> dict[str, Any]:
    """Return the prices of all products with a history, without the history."""
    return {
        "last_poll": _isoformat(prices.last_poll),
        "products": [
            product_prices_to_json(prices, product, days, history=False)
            for product in sorted(
                prices.products.values(), key=lambda product: product.title.casefold()
            )
        ],
    }


def alert_to_event_data(alert: PriceAlert) -> dict[str, Any]:
    """Return the data of the event of a price alert."""
    return {
        "sku": alert.product.sku,
        "title": alert.product.title,
        "image": alert.product.image,
        "old_price": euros(alert.old.effective),
        "new_price": euros(alert.new.effective),
        "regular_price": euros(alert.new.price),
        "on_promotion": alert.new.on_promotion,
        "promotion": alert.new.promotion,
        "promotion_start": _isoformat(alert.new.promotion_start),
        "promotion_end": _isoformat(alert.new.promotion_end),
        "watched": alert.watched,
        "favourite": alert.frequently_bought or alert.on_favourites_list,
        "frequently_bought": alert.frequently_bought,
        "on_favourites_list": alert.on_favourites_list,
    }
