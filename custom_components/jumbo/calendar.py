"""Calendar for the Jumbo integration."""

from datetime import date, datetime, timedelta
from typing import Any

from aiojumbo import FulfilmentType, JumboError, OrderStatusCategory, OrderSummary
from homeassistant.components.calendar import (
    EVENT_RRULE,
    EVENT_START,
    EVENT_SUMMARY,
    CalendarEntity,
    CalendarEntityDescription,
    CalendarEntityFeature,
    CalendarEvent,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.translation import async_get_translations
from homeassistant.util import dt as dt_util

from .const import DOMAIN, LOGGER
from .coordinator import (
    ORDERS_LIMIT,
    UNFULFILLED_STATUSES,
    JumboConfigEntry,
    JumboOrdersCoordinator,
    order_date,
)
from .entity import JumboEntity, jumbo_device_info
from .helpers import jumbo_errors
from .meal_plan import Meal, async_plan_meal
from .recipes import recipe_reference

PARALLEL_UPDATES = 0

HISTORY_PAGE_SIZE = 50
HISTORY_MAX_PAGES = 10
# Products per order need a request per order; limit them for long ranges
MAX_ORDER_DETAILS = 20

DELIVERIES = CalendarEntityDescription(key="deliveries", translation_key="deliveries")
MEAL_PLAN = CalendarEntityDescription(key="meal_plan", translation_key="meal_plan")
TRANSLATIONS = f"component.{DOMAIN}.entity"
TEXTS = f"{TRANSLATIONS}.calendar.deliveries.state_attributes"
STATUSES = f"{TRANSLATIONS}.sensor.next_order_status.state"
MEAL_TEXTS = f"{TRANSLATIONS}.calendar.meal_plan.state_attributes.description.state"


async def async_setup_entry(
    hass: HomeAssistant,
    entry: JumboConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the Jumbo calendar."""
    async_add_entities(
        [
            JumboDeliveryCalendar(entry.runtime_data.orders, DELIVERIES),
            JumboMealPlanCalendar(entry, MEAL_PLAN),
        ]
    )


def _is_shown(order: OrderSummary) -> bool:
    return order.status not in UNFULFILLED_STATUSES


class JumboDeliveryCalendar(JumboEntity[JumboOrdersCoordinator], CalendarEntity):
    """The delivery and collection slots of the orders."""

    def __init__(
        self,
        coordinator: JumboOrdersCoordinator,
        description: CalendarEntityDescription,
    ) -> None:
        """Initialize the calendar."""
        super().__init__(coordinator, description)
        self._texts: dict[str, str] = {}
        self._history: list[OrderSummary] | None = None
        self._history_complete = False
        self._line_counts: dict[str, int] = {}
        self._active_ids = _active_ids(coordinator)

    async def async_added_to_hass(self) -> None:
        """Load the texts of the events in the language of Home Assistant."""
        await super().async_added_to_hass()
        self._texts = await async_get_translations(
            self.hass, self.hass.config.language, "entity", {DOMAIN}
        )

    @callback
    def _handle_coordinator_update(self) -> None:
        self._history = None
        self._history_complete = False
        # Orders that are not closed yet can still change; closed orders cannot
        active_ids = _active_ids(self.coordinator)
        for order_id in self._active_ids | active_ids:
            self._line_counts.pop(order_id, None)
        self._active_ids = active_ids
        super()._handle_coordinator_update()

    @property
    def event(self) -> CalendarEvent | None:
        """Return the current or next delivery."""
        now = dt_util.now()
        return min(
            (
                event
                for order in self.coordinator.data.orders
                if _is_shown(order)
                and (event := self._event(order)) is not None
                and _end(event) > now
            ),
            key=_start,
            default=None,
        )

    async def async_get_events(
        self, hass: HomeAssistant, start_date: datetime, end_date: datetime
    ) -> list[CalendarEvent]:
        """Return the deliveries between two moments."""
        await self._async_load_history(start_date)
        orders = {
            order.order_id: order
            for order in (*self.coordinator.data.orders, *(self._history or []))
            if _is_shown(order)
        }
        in_range = [
            order
            for order in orders.values()
            if (event := self._event(order)) is not None
            and _start(event) < end_date
            and _end(event) > start_date
        ]
        await self._async_load_line_counts(in_range)
        events = [self._event(order) for order in in_range]
        return sorted((event for event in events if event is not None), key=_start)

    async def _async_load_history(self, start_date: datetime) -> None:
        """Load closed orders older than the ones the coordinator keeps."""
        closed = self.coordinator.data.closed_orders
        if self._history_complete or len(closed) < ORDERS_LIMIT:
            return
        history = self._history or []
        while len(history) < HISTORY_PAGE_SIZE * HISTORY_MAX_PAGES:
            oldest = self._event(history[-1] if history else closed[-1])
            if oldest is not None and _start(oldest) < start_date:
                break
            offset = len(history)
            with jumbo_errors(self.hass, self.coordinator.config_entry):
                page = await self.coordinator.client.get_orders(
                    OrderStatusCategory.CLOSED,
                    offset=offset,
                    limit=HISTORY_PAGE_SIZE,
                )
            history.extend(page.orders)
            if len(page.orders) < HISTORY_PAGE_SIZE or page.has_next is False:
                self._history_complete = True
                break
        self._history = history

    async def _async_load_line_counts(self, orders: list[OrderSummary]) -> None:
        missing = [
            order.order_id
            for order in orders
            if order.order_id not in self._line_counts
        ]
        for order_id in missing[:MAX_ORDER_DETAILS]:
            try:
                order = await self.coordinator.client.get_order(order_id)
            except JumboError as err:
                LOGGER.debug(
                    "Could not load the products of order %s: %s", order_id, err
                )
                continue
            if order is not None:
                self._line_counts[order_id] = len(order.items)

    def _text(self, key: str) -> str:
        return self._texts.get(f"{TEXTS}.{key}", key)

    def _line(self, key: str, value: str) -> str:
        return f"{self._text(f'description.state.{key}')}: {value}"

    def _event(self, order: OrderSummary) -> CalendarEvent | None:
        reservation = order.reservation
        start = _timestamp(reservation.start_date_time if reservation else None)
        end = _timestamp(reservation.end_date_time if reservation else None)
        event_start: datetime | date
        event_end: datetime | date
        if start is not None and end is not None:
            event_start, event_end = dt_util.as_local(start), dt_util.as_local(end)
        elif (day := order_date(order)) is not None:
            event_start, event_end = day, day + timedelta(days=1)
        else:
            return None
        kind = (
            "collection"
            if order.fulfilment_type is FulfilmentType.COLLECTION
            else "home_delivery"
        )
        lines = [self._line("order_id", order.order_id)]
        if order.total_to_pay is not None:
            lines.append(self._line("total", f"€ {order.total_to_pay.amount}"))
        if (count := self._line_counts.get(order.order_id)) is not None:
            lines.append(self._line("lines", str(count)))
        if order.status is not None:
            status = order.status.lower()
            lines.append(
                self._line("status", self._texts.get(f"{STATUSES}.{status}", status))
            )
        return CalendarEvent(
            start=event_start,
            end=event_end,
            summary=self._text(f"message.state.{kind}"),
            description="\n".join(lines),
            uid=order.order_id,
        )


def _active_ids(coordinator: JumboOrdersCoordinator) -> set[str]:
    closed = {order.order_id for order in coordinator.data.closed_orders}
    return {
        order.order_id
        for order in coordinator.data.orders
        if order.order_id not in closed
    }


def _timestamp(value: str | None) -> datetime | None:
    return dt_util.parse_datetime(value) if value else None


def _start(event: CalendarEvent) -> datetime:
    return event.start_datetime_local


def _end(event: CalendarEvent) -> datetime:
    return event.end_datetime_local


class JumboMealPlanCalendar(CalendarEntity):
    """The Jumbo recipes planned on days."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_supported_features = (
        CalendarEntityFeature.CREATE_EVENT
        | CalendarEntityFeature.DELETE_EVENT
        | CalendarEntityFeature.UPDATE_EVENT
    )

    def __init__(
        self, entry: JumboConfigEntry, description: CalendarEntityDescription
    ) -> None:
        """Initialize the calendar."""
        self.entity_description = description
        self._entry = entry
        self._meal_plan = entry.runtime_data.meal_plan
        self._attr_unique_id = f"{entry.unique_id}_{description.key}"
        self._attr_device_info = jumbo_device_info(entry.unique_id)
        self._texts: dict[str, str] = {}

    async def async_added_to_hass(self) -> None:
        """Load the texts of the events and follow the changes of the plan."""
        await super().async_added_to_hass()
        self._texts = await async_get_translations(
            self.hass, self.hass.config.language, "entity", {DOMAIN}
        )
        self.async_on_remove(
            self._meal_plan.async_add_listener(self.async_write_ha_state)
        )

    @property
    def event(self) -> CalendarEvent | None:
        """Return the meal of today or the next planned meal."""
        meals = self._meal_plan.between(dt_util.now().date(), date.max)
        return self._event(meals[0]) if meals else None

    async def async_get_events(
        self, hass: HomeAssistant, start_date: datetime, end_date: datetime
    ) -> list[CalendarEvent]:
        """Return the meals between two moments."""
        events = [
            self._event(meal)
            for meal in self._meal_plan.between(
                dt_util.as_local(start_date).date(), dt_util.as_local(end_date).date()
            )
        ]
        return [
            event
            for event in events
            if _start(event) < end_date and _end(event) > start_date
        ]

    async def async_create_event(self, **kwargs: Any) -> None:
        """Plan the recipe named in the summary on the day of the event."""
        _check_not_recurring(kwargs)
        with jumbo_errors(self.hass, self._entry):
            await async_plan_meal(
                self._entry,
                _day(kwargs[EVENT_START]),
                **recipe_reference(kwargs[EVENT_SUMMARY]),
            )

    async def async_delete_event(
        self,
        uid: str,
        recurrence_id: str | None = None,
        recurrence_range: str | None = None,
    ) -> None:
        """Remove a meal from the plan."""
        await self._meal_plan.async_remove([self._meal_plan.get(uid)])

    async def async_update_event(
        self,
        uid: str,
        event: dict[str, Any],
        recurrence_id: str | None = None,
        recurrence_range: str | None = None,
    ) -> None:
        """Move a meal to another day, or plan another recipe when renamed."""
        _check_not_recurring(event)
        meal = self._meal_plan.get(uid)
        day = _day(event[EVENT_START])
        if event[EVENT_SUMMARY] == meal.title:
            await self._meal_plan.async_move(uid, day)
            return
        with jumbo_errors(self.hass, self._entry):
            await async_plan_meal(
                self._entry,
                day,
                **recipe_reference(event[EVENT_SUMMARY]),
                portions=meal.portions,
                meal_id=uid,
            )

    def _event(self, meal: Meal) -> CalendarEvent:
        lines = []
        if meal.portions is not None:
            lines.append(
                f"{self._texts.get(f'{MEAL_TEXTS}.portions', 'portions')}: "
                f"{meal.portions}"
            )
        if meal.url is not None:
            lines.append(meal.url)
        return CalendarEvent(
            start=meal.day,
            end=meal.day + timedelta(days=1),
            summary=meal.title,
            description="\n".join(lines) or None,
            uid=meal.id,
        )


def _check_not_recurring(event: dict[str, Any]) -> None:
    if event.get(EVENT_RRULE):
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="meal_plan_recurring"
        )


def _day(value: date) -> date:
    return dt_util.as_local(value).date() if isinstance(value, datetime) else value
