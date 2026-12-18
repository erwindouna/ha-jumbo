"""Events for the Jumbo integration."""

from homeassistant.components.event import EventEntity, EventEntityDescription
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import (
    JumboBasketCoordinator,
    JumboConfigEntry,
    JumboOrdersCoordinator,
    OrderStage,
    order_stage,
)
from .entity import JumboEntity
from .prices import (
    JumboPriceCoordinator,
    JumboPrices,
    PriceAlertType,
    alert_to_event_data,
)
from .unavailable import AvailabilityChange

PARALLEL_UPDATES = 0

DONE_STAGES = {OrderStage.DELIVERED, OrderStage.COLLECTED}

ORDER = EventEntityDescription(
    key="order",
    translation_key="order",
    event_types=[stage.value for stage in OrderStage],
)
BASKET_AVAILABILITY = EventEntityDescription(
    key="basket_availability",
    translation_key="basket_availability",
    event_types=[change.value for change in AvailabilityChange],
)
PRICE_ALERT = EventEntityDescription(
    key="price_alert",
    translation_key="price_alert",
    event_types=[alert_type.value for alert_type in PriceAlertType],
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: JumboConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the Jumbo events."""
    data = entry.runtime_data
    entities: list[EventEntity] = [
        JumboOrderEvent(data.orders, ORDER),
        JumboBasketAvailabilityEvent(data.basket, BASKET_AVAILABILITY),
    ]
    if data.prices is not None:
        entities.append(JumboPriceAlertEvent(data.prices, PRICE_ALERT))
    async_add_entities(entities)


class JumboOrderEvent(JumboEntity[JumboOrdersCoordinator], EventEntity):
    """Fires when an order moves to another stage."""

    def __init__(
        self, coordinator: JumboOrdersCoordinator, description: EventEntityDescription
    ) -> None:
        """Initialize the event, without firing for the orders as they are now."""
        super().__init__(coordinator, description)
        self._stages = {
            order.order_id: order_stage(order) for order in coordinator.data.orders
        }

    @callback
    def _handle_coordinator_update(self) -> None:
        missing = self.coordinator.data.last_order_missing
        for order in self.coordinator.data.orders:
            stage = order_stage(order)
            if stage is None or self._stages.get(order.order_id) is stage:
                continue
            self._stages[order.order_id] = stage
            data = {
                "order_id": order.order_id,
                "status": order.status.lower() if order.status else None,
            }
            if (
                stage in DONE_STAGES
                and missing is not None
                and missing.order_id == order.order_id
            ):
                data.update(missing.as_dict())
            self._trigger_event(stage, data)
            self.async_write_ha_state()


class JumboBasketAvailabilityEvent(JumboEntity[JumboBasketCoordinator], EventEntity):
    """Fires when a product in the basket becomes unavailable or available again."""

    def __init__(
        self, coordinator: JumboBasketCoordinator, description: EventEntityDescription
    ) -> None:
        """Initialize the event, without firing for the basket as it is now."""
        super().__init__(coordinator, description)
        self._unavailable = {
            line.sku for line in coordinator.unavailable.lines(coordinator.data)
        }

    @callback
    def _handle_coordinator_update(self) -> None:
        basket = self.coordinator.data
        lines = {line.sku: line for line in self.coordinator.unavailable.lines(basket)}
        for sku, line in lines.items():
            if sku not in self._unavailable:
                self._trigger_event(AvailabilityChange.UNAVAILABLE, line.as_dict())
                self.async_write_ha_state()
        for sku in self._unavailable - lines.keys():
            # A product taken out of the basket did not become available
            if (basket_line := basket.line_for_sku(sku)) is not None:
                details = basket_line.details
                self._trigger_event(
                    AvailabilityChange.AVAILABLE_AGAIN,
                    {
                        "sku": sku,
                        "title": details.title if details else sku,
                        "image": details.image if details else None,
                        "quantity": int(basket_line.quantity),
                        "alternatives": [],
                    },
                )
                self.async_write_ha_state()
        self._unavailable = set(lines)


class JumboPriceAlertEvent(JumboEntity[JumboPriceCoordinator], EventEntity):
    """Fires when a tracked product gets cheaper."""

    def __init__(
        self, coordinator: JumboPriceCoordinator, description: EventEntityDescription
    ) -> None:
        """Initialize the event."""
        super().__init__(coordinator, description)
        self._handled: JumboPrices | None = None

    async def async_added_to_hass(self) -> None:
        """Fire the alerts of the poll at setup, which ran before the entity existed."""
        await super().async_added_to_hass()
        self._handle_coordinator_update()

    @callback
    def _handle_coordinator_update(self) -> None:
        data = self.coordinator.data
        # A failed poll keeps the data of the last one, whose alerts have fired
        alerts = data.alerts if data is not self._handled else ()
        self._handled = data
        if not alerts:
            self.async_write_ha_state()
        for alert in alerts:
            self._trigger_event(alert.type, alert_to_event_data(alert))
            self.async_write_ha_state()
