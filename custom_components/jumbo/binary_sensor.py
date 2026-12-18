"""Binary sensors for the Jumbo integration."""

from datetime import datetime
from decimal import Decimal
from typing import Any

from aiojumbo import OrderStatus
from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
    BinarySensorEntityDescription,
)
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.event import async_track_point_in_utc_time
from homeassistant.util import dt as dt_util

from .coordinator import (
    JumboBasketCoordinator,
    JumboConfigEntry,
    JumboOrdersCoordinator,
    JumboSpendingCoordinator,
)
from .entity import JumboEntity, JumboStoreEntity
from .helpers import monthly_budget
from .store import special_days, store_day_to_json, store_today

PARALLEL_UPDATES = 0

# The Jumbo app shows orders with these statuses as open orders
EDITABLE_STATUSES = {OrderStatus.OPEN, OrderStatus.NEW}

MINIMUM_ORDER_AMOUNT_REACHED = BinarySensorEntityDescription(
    key="minimum_order_amount_reached",
    translation_key="minimum_order_amount_reached",
)
UNAVAILABLE_PRODUCTS = BinarySensorEntityDescription(
    key="unavailable_products",
    translation_key="unavailable_products",
    device_class=BinarySensorDeviceClass.PROBLEM,
)
ORDER_EDITABLE = BinarySensorEntityDescription(
    key="order_editable",
    translation_key="order_editable",
)
OVER_BUDGET = BinarySensorEntityDescription(
    key="over_budget",
    translation_key="over_budget",
    device_class=BinarySensorDeviceClass.PROBLEM,
)

STORE_OPEN = BinarySensorEntityDescription(
    key="store_open",
    translation_key="store_open",
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: JumboConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the Jumbo binary sensors."""
    data = entry.runtime_data
    async_add_entities(
        [
            JumboMinimumOrderBinarySensor(data.basket, MINIMUM_ORDER_AMOUNT_REACHED),
            JumboUnavailableProductsBinarySensor(data.basket, UNAVAILABLE_PRODUCTS),
            JumboOrderEditableBinarySensor(data.orders, ORDER_EDITABLE),
        ]
    )
    if (budget := monthly_budget(entry)) is not None:
        async_add_entities(
            [JumboOverBudgetBinarySensor(data.spending, OVER_BUDGET, budget)]
        )
    if data.store is not None:
        async_add_entities([JumboStoreOpenBinarySensor(data.store, STORE_OPEN)])


class JumboMinimumOrderBinarySensor(
    JumboEntity[JumboBasketCoordinator], BinarySensorEntity
):
    """Whether the basket reaches the minimum order amount for home delivery."""

    @property
    def is_on(self) -> bool | None:
        """Return whether the minimum order amount is reached."""
        calculation = self.coordinator.data.calculation
        if (
            calculation is None
            or calculation.minimum_order_value is None
            or calculation.minimum_order_value.home_delivery is None
        ):
            return None
        return calculation.minimum_order_value.home_delivery.is_reached


class JumboUnavailableProductsBinarySensor(
    JumboEntity[JumboBasketCoordinator], BinarySensorEntity
):
    """Whether products in the basket cannot be ordered now."""

    _unrecorded_attributes = frozenset({"products"})

    @property
    def is_on(self) -> bool:
        """Return whether a product in the basket is unavailable."""
        return bool(self.coordinator.unavailable.lines(self.coordinator.data))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return the unavailable products with their alternatives."""
        return {
            "products": [
                line.as_dict()
                for line in self.coordinator.unavailable.lines(self.coordinator.data)
            ]
        }


class JumboOrderEditableBinarySensor(
    JumboEntity[JumboOrdersCoordinator], BinarySensorEntity
):
    """Whether the first open order can still be changed."""

    _unsub_cutoff: CALLBACK_TYPE | None = None

    def _cutoff(self) -> datetime | None:
        orders = self.coordinator.data
        if (
            orders.editable_order is None
            or orders.editable_order.status not in EDITABLE_STATUSES
        ):
            return None
        return orders.editable_order_cutoff

    @property
    def is_on(self) -> bool:
        """Return whether the order can still be changed."""
        cutoff = self._cutoff()
        return cutoff is not None and dt_util.utcnow() < cutoff

    async def async_added_to_hass(self) -> None:
        """Turn off at the cutoff, also when no update comes in between."""
        await super().async_added_to_hass()
        self._schedule_cutoff()
        self.async_on_remove(self._cancel_cutoff)

    @callback
    def _handle_coordinator_update(self) -> None:
        self._schedule_cutoff()
        super()._handle_coordinator_update()

    @callback
    def _schedule_cutoff(self) -> None:
        self._cancel_cutoff()
        if (cutoff := self._cutoff()) is not None and cutoff > dt_util.utcnow():
            self._unsub_cutoff = async_track_point_in_utc_time(
                self.hass, self._async_cutoff_passed, cutoff
            )

    @callback
    def _cancel_cutoff(self) -> None:
        if self._unsub_cutoff is not None:
            self._unsub_cutoff()
            self._unsub_cutoff = None

    @callback
    def _async_cutoff_passed(self, _now: datetime) -> None:
        self._unsub_cutoff = None
        self.async_write_ha_state()


class JumboOverBudgetBinarySensor(
    JumboEntity[JumboSpendingCoordinator], BinarySensorEntity
):
    """Whether more was spent this month than the monthly budget."""

    def __init__(
        self,
        coordinator: JumboSpendingCoordinator,
        description: BinarySensorEntityDescription,
        budget: Decimal,
    ) -> None:
        """Initialize the binary sensor."""
        super().__init__(coordinator, description)
        self._budget = budget

    @property
    def is_on(self) -> bool:
        """Return whether the monthly budget is exceeded."""
        return self.coordinator.data.this_month > self._budget


class JumboStoreOpenBinarySensor(JumboStoreEntity, BinarySensorEntity):
    """Whether the chosen store is open now."""

    _unrecorded_attributes = frozenset({"special_hours"})

    @property
    def is_on(self) -> bool:
        """Return whether the store is open now."""
        return self.store_day.is_open_at(dt_util.now())

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return the store and the days with other hours than usual."""
        store = self.coordinator.data
        return {
            "store": store.name,
            "special_hours": [
                store_day_to_json(day) for day in special_days(store, store_today())
            ],
        }
