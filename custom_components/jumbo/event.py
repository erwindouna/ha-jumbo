"""Events for the Jumbo integration."""

from homeassistant.components.event import EventEntity, EventEntityDescription
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import (
    JumboConfigEntry,
    JumboOrdersCoordinator,
    OrderStage,
    order_stage,
)
from .entity import JumboEntity

PARALLEL_UPDATES = 0

DONE_STAGES = {OrderStage.DELIVERED, OrderStage.COLLECTED}

ORDER = EventEntityDescription(
    key="order",
    translation_key="order",
    event_types=[stage.value for stage in OrderStage],
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: JumboConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the Jumbo events."""
    async_add_entities([JumboOrderEvent(entry.runtime_data.orders, ORDER)])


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
