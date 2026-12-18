"""Sensors for the Jumbo integration."""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal
from typing import Any

from aiojumbo import Basket, Money, OrderStatus, StoreDay
from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import CURRENCY_EURO
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.typing import StateType
from homeassistant.util import dt as dt_util

from .const import DELIVERY_SLOTS_DAYS, RESTOCK_DAYS_AHEAD
from .coordinator import (
    JUMBO_TIME_ZONE,
    JumboBasketCoordinator,
    JumboConfigEntry,
    JumboDeliverySlotsCoordinator,
    JumboOrders,
    JumboOrdersCoordinator,
    JumboRestockCoordinator,
    JumboSpendingCoordinator,
)
from .entity import JumboEntity, JumboStoreEntity
from .helpers import in_basket, monthly_budget, restock_due, restock_suggestions
from .prices import JumboPriceCoordinator, JumboPrices, point_to_json
from .slots import DeliverySlot, cheapest, choosable
from .spending import JumboSpending

PARALLEL_UPDATES = 0

type SensorValue = StateType | date | datetime | Decimal


@dataclass(frozen=True, kw_only=True)
class JumboBasketSensorEntityDescription(SensorEntityDescription):
    """Describes a sensor of the basket."""

    value_fn: Callable[[Basket], SensorValue]


@dataclass(frozen=True, kw_only=True)
class JumboOrdersSensorEntityDescription(SensorEntityDescription):
    """Describes a sensor of the orders."""

    value_fn: Callable[[JumboOrders], SensorValue]
    attributes_fn: Callable[[JumboOrders], dict[str, Any] | None] = lambda _: None


@dataclass(frozen=True, kw_only=True)
class JumboSpendingSensorEntityDescription(SensorEntityDescription):
    """Describes a sensor of the money spent."""

    value_fn: Callable[[JumboSpending, Decimal | None], SensorValue]
    last_reset_fn: Callable[[JumboSpending], datetime] | None = None
    needs_budget: bool = False


def _amount(money: Money | None) -> Decimal | None:
    return money.amount if money else None


def _timestamp(value: str | None) -> datetime | None:
    return dt_util.parse_datetime(value) if value else None


def _basket_total(basket: Basket) -> Decimal | None:
    if basket.calculation is None or basket.calculation.totals is None:
        return None
    return _amount(basket.calculation.totals.total_to_pay)


def _start_of_month(spending: JumboSpending) -> datetime:
    """Return the start of the month the spending was read in, in Dutch time."""
    month = spending.months[0].month
    return datetime(month.year, month.month, 1, tzinfo=JUMBO_TIME_ZONE)


def _last_order_date(orders: JumboOrders) -> date | None:
    if orders.last_order is None:
        return None
    delivery = _timestamp(orders.last_order.delivery_date)
    return delivery.date() if delivery else None


BASKET_SENSORS: tuple[JumboBasketSensorEntityDescription, ...] = (
    JumboBasketSensorEntityDescription(
        key="basket_lines",
        translation_key="basket_lines",
        state_class=SensorStateClass.MEASUREMENT,
        value_fn=lambda basket: len(basket.lines),
    ),
    JumboBasketSensorEntityDescription(
        key="basket_total",
        translation_key="basket_total",
        device_class=SensorDeviceClass.MONETARY,
        native_unit_of_measurement=CURRENCY_EURO,
        suggested_display_precision=2,
        value_fn=_basket_total,
    ),
)

ORDERS_SENSORS: tuple[JumboOrdersSensorEntityDescription, ...] = (
    JumboOrdersSensorEntityDescription(
        key="next_order_status",
        translation_key="next_order_status",
        device_class=SensorDeviceClass.ENUM,
        options=[status.lower() for status in OrderStatus],
        value_fn=lambda orders: (
            orders.next_order.status.lower()
            if orders.next_order and orders.next_order.status
            else None
        ),
    ),
    JumboOrdersSensorEntityDescription(
        key="next_order_delivery_start",
        translation_key="next_order_delivery_start",
        device_class=SensorDeviceClass.TIMESTAMP,
        value_fn=lambda orders: (
            _timestamp(orders.next_order.reservation.start_date_time)
            if orders.next_order and orders.next_order.reservation
            else None
        ),
    ),
    JumboOrdersSensorEntityDescription(
        key="next_order_delivery_end",
        translation_key="next_order_delivery_end",
        device_class=SensorDeviceClass.TIMESTAMP,
        value_fn=lambda orders: (
            _timestamp(orders.next_order.reservation.end_date_time)
            if orders.next_order and orders.next_order.reservation
            else None
        ),
    ),
    JumboOrdersSensorEntityDescription(
        key="editable_order_cutoff",
        translation_key="editable_order_cutoff",
        device_class=SensorDeviceClass.TIMESTAMP,
        value_fn=lambda orders: orders.editable_order_cutoff,
    ),
    JumboOrdersSensorEntityDescription(
        key="next_order_total",
        translation_key="next_order_total",
        device_class=SensorDeviceClass.MONETARY,
        native_unit_of_measurement=CURRENCY_EURO,
        suggested_display_precision=2,
        value_fn=lambda orders: (
            _amount(orders.next_order.total_to_pay) if orders.next_order else None
        ),
    ),
    JumboOrdersSensorEntityDescription(
        key="next_order_expected_arrival_start",
        translation_key="next_order_expected_arrival_start",
        device_class=SensorDeviceClass.TIMESTAMP,
        value_fn=lambda orders: (
            _timestamp(orders.eta.estimated_delivery_window.start_date_time)
            if orders.eta and orders.eta.estimated_delivery_window
            else None
        ),
    ),
    JumboOrdersSensorEntityDescription(
        key="next_order_expected_arrival_end",
        translation_key="next_order_expected_arrival_end",
        device_class=SensorDeviceClass.TIMESTAMP,
        value_fn=lambda orders: (
            _timestamp(orders.eta.estimated_delivery_window.end_date_time)
            if orders.eta and orders.eta.estimated_delivery_window
            else None
        ),
    ),
    JumboOrdersSensorEntityDescription(
        key="next_order_stops_ahead",
        translation_key="next_order_stops_ahead",
        value_fn=lambda orders: (
            orders.eta.number_of_stops_ahead if orders.eta else None
        ),
    ),
    JumboOrdersSensorEntityDescription(
        key="last_order_date",
        translation_key="last_order_date",
        device_class=SensorDeviceClass.DATE,
        value_fn=_last_order_date,
    ),
    JumboOrdersSensorEntityDescription(
        key="last_order_missing_products",
        translation_key="last_order_missing_products",
        value_fn=lambda orders: (
            len(orders.last_order_missing.missing)
            if orders.last_order_missing
            else None
        ),
        attributes_fn=lambda orders: (
            orders.last_order_missing.as_dict() if orders.last_order_missing else None
        ),
    ),
    JumboOrdersSensorEntityDescription(
        key="last_order_total",
        translation_key="last_order_total",
        device_class=SensorDeviceClass.MONETARY,
        native_unit_of_measurement=CURRENCY_EURO,
        suggested_display_precision=2,
        value_fn=lambda orders: (
            _amount(orders.last_order.total_to_pay) if orders.last_order else None
        ),
    ),
)

RESTOCK_SENSOR = SensorEntityDescription(
    key="running_out",
    translation_key="running_out",
)


@dataclass(frozen=True, kw_only=True)
class JumboDeliverySlotSensorEntityDescription(SensorEntityDescription):
    """Describes a sensor of a delivery slot."""

    slot_fn: Callable[[list[DeliverySlot]], DeliverySlot | None]


DELIVERY_SLOT_SENSORS: tuple[JumboDeliverySlotSensorEntityDescription, ...] = (
    JumboDeliverySlotSensorEntityDescription(
        key="next_delivery_slot",
        translation_key="next_delivery_slot",
        device_class=SensorDeviceClass.TIMESTAMP,
        slot_fn=lambda slots: next(iter(slots), None),
    ),
    JumboDeliverySlotSensorEntityDescription(
        key="cheapest_delivery_slot",
        translation_key="cheapest_delivery_slot",
        device_class=SensorDeviceClass.TIMESTAMP,
        slot_fn=cheapest,
    ),
)

SPENDING_SENSORS: tuple[JumboSpendingSensorEntityDescription, ...] = (
    JumboSpendingSensorEntityDescription(
        key="spent_this_month",
        translation_key="spent_this_month",
        device_class=SensorDeviceClass.MONETARY,
        native_unit_of_measurement=CURRENCY_EURO,
        suggested_display_precision=2,
        state_class=SensorStateClass.TOTAL,
        value_fn=lambda spending, _: spending.this_month,
        last_reset_fn=_start_of_month,
    ),
    JumboSpendingSensorEntityDescription(
        key="spent_last_month",
        translation_key="spent_last_month",
        device_class=SensorDeviceClass.MONETARY,
        native_unit_of_measurement=CURRENCY_EURO,
        suggested_display_precision=2,
        value_fn=lambda spending, _: spending.last_month,
    ),
    JumboSpendingSensorEntityDescription(
        key="budget_left",
        translation_key="budget_left",
        device_class=SensorDeviceClass.MONETARY,
        native_unit_of_measurement=CURRENCY_EURO,
        suggested_display_precision=2,
        value_fn=lambda spending, budget: (
            budget - spending.this_month if budget is not None else None
        ),
        needs_budget=True,
    ),
)


@dataclass(frozen=True, kw_only=True)
class JumboStoreSensorEntityDescription(SensorEntityDescription):
    """Describes a sensor of the opening hours of the store."""

    value_fn: Callable[[StoreDay], datetime | None]


STORE_SENSORS: tuple[JumboStoreSensorEntityDescription, ...] = (
    JumboStoreSensorEntityDescription(
        key="store_opens",
        translation_key="store_opens",
        device_class=SensorDeviceClass.TIMESTAMP,
        value_fn=lambda day: day.opens_at,
    ),
    JumboStoreSensorEntityDescription(
        key="store_closes",
        translation_key="store_closes",
        device_class=SensorDeviceClass.TIMESTAMP,
        value_fn=lambda day: day.closes_at,
    ),
)


DEALS = SensorEntityDescription(
    key="deals",
    translation_key="deals",
    state_class=SensorStateClass.MEASUREMENT,
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: JumboConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the Jumbo sensors."""
    data = entry.runtime_data
    async_add_entities(
        [
            *(
                JumboBasketSensor(data.basket, description)
                for description in BASKET_SENSORS
            ),
            *(
                JumboOrdersSensor(data.orders, description)
                for description in ORDERS_SENSORS
            ),
            *(
                JumboSpendingSensor(data.spending, description)
                for description in SPENDING_SENSORS
                if not description.needs_budget or monthly_budget(entry) is not None
            ),
            JumboRestockSensor(data.restock, RESTOCK_SENSOR),
        ]
    )
    if data.prices is not None:
        async_add_entities([JumboDealsSensor(data.prices, DEALS)])
    if data.delivery_slots is not None:
        async_add_entities(
            JumboDeliverySlotSensor(data.delivery_slots, description)
            for description in DELIVERY_SLOT_SENSORS
        )
    if data.store is not None:
        async_add_entities(
            JumboStoreSensor(data.store, description) for description in STORE_SENSORS
        )


class JumboBasketSensor(JumboEntity[JumboBasketCoordinator], SensorEntity):
    """A sensor of the basket."""

    entity_description: JumboBasketSensorEntityDescription

    @property
    def native_value(self) -> SensorValue:
        """Return the value of the sensor."""
        return self.entity_description.value_fn(self.coordinator.data)


class JumboOrdersSensor(JumboEntity[JumboOrdersCoordinator], SensorEntity):
    """A sensor of the orders."""

    entity_description: JumboOrdersSensorEntityDescription
    _unrecorded_attributes = frozenset({"missing_products", "substituted_products"})

    @property
    def native_value(self) -> SensorValue:
        """Return the value of the sensor."""
        return self.entity_description.value_fn(self.coordinator.data)

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Return the products of the sensor."""
        return self.entity_description.attributes_fn(self.coordinator.data)


class JumboSpendingSensor(JumboEntity[JumboSpendingCoordinator], SensorEntity):
    """A sensor of the money spent."""

    entity_description: JumboSpendingSensorEntityDescription

    @property
    def native_value(self) -> SensorValue:
        """Return the value of the sensor."""
        return self.entity_description.value_fn(
            self.coordinator.data, monthly_budget(self.coordinator.config_entry)
        )

    @property
    def last_reset(self) -> datetime | None:
        """Return when the total of the sensor started from 0."""
        if (last_reset_fn := self.entity_description.last_reset_fn) is None:
            return None
        return last_reset_fn(self.coordinator.data)


class JumboDealsSensor(JumboEntity[JumboPriceCoordinator], SensorEntity):
    """The number of tracked products on promotion, with the list in an attribute."""

    _unrecorded_attributes = frozenset({"deals"})

    @property
    def native_value(self) -> int:
        """Return the number of deals."""
        return len(self.coordinator.data.deals)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return the deals."""
        data: JumboPrices = self.coordinator.data
        return {
            "deals": [
                {
                    "sku": product.sku,
                    "title": product.title,
                    "image": product.image,
                    "watched": product.sku in data.watched,
                    "favourite": data.is_favourite(product.sku),
                    **point_to_json(point),
                }
                for product, point in data.deals
            ]
        }


class JumboRestockSensor(JumboEntity[JumboRestockCoordinator], SensorEntity):
    """The products that are expected to run out within a week."""

    _unrecorded_attributes = frozenset({"products"})

    async def async_added_to_hass(self) -> None:
        """Follow the basket too, which says what was added already."""
        await super().async_added_to_hass()
        self.async_on_remove(
            self.coordinator.config_entry.runtime_data.basket.async_add_listener(
                self._handle_coordinator_update
            )
        )

    @property
    def native_value(self) -> int:
        """Return how many products run out that are not in the basket yet."""
        entry = self.coordinator.config_entry
        return sum(
            not in_basket(entry, prediction.sku)
            for prediction in restock_due(entry, RESTOCK_DAYS_AHEAD)
        )

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return the products that are expected to run out."""
        return {
            "products": restock_suggestions(
                self.coordinator.config_entry, RESTOCK_DAYS_AHEAD
            )
        }


class JumboDeliverySlotSensor(JumboEntity[JumboDeliverySlotsCoordinator], SensorEntity):
    """A delivery slot that can be chosen within a week."""

    entity_description: JumboDeliverySlotSensorEntityDescription

    @property
    def _slot(self) -> DeliverySlot | None:
        return self.entity_description.slot_fn(
            choosable(
                self.coordinator.data or [], dt_util.utcnow(), DELIVERY_SLOTS_DAYS
            )
        )

    @property
    def native_value(self) -> datetime | None:
        """Return when the slot starts."""
        return slot.start if (slot := self._slot) else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return the end, the deadline to order and the price of the slot."""
        slot = self._slot
        return {
            "end": slot.end if slot else None,
            "cutoff": slot.cutoff if slot else None,
            "price": slot.price if slot else None,
        }


class JumboStoreSensor(JumboStoreEntity, SensorEntity):
    """When the store opens or closes today; unknown when it is closed all day."""

    entity_description: JumboStoreSensorEntityDescription

    @property
    def native_value(self) -> datetime | None:
        """Return the opening or closing time of today."""
        return self.entity_description.value_fn(self.store_day)
