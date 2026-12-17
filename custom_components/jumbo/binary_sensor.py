"""Binary sensors for the Jumbo integration."""

from homeassistant.components.binary_sensor import (
    BinarySensorEntity,
    BinarySensorEntityDescription,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import JumboBasketCoordinator, JumboConfigEntry
from .entity import JumboEntity

PARALLEL_UPDATES = 0

MINIMUM_ORDER_AMOUNT_REACHED = BinarySensorEntityDescription(
    key="minimum_order_amount_reached",
    translation_key="minimum_order_amount_reached",
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: JumboConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the Jumbo binary sensors."""
    async_add_entities(
        [
            JumboMinimumOrderBinarySensor(
                entry.runtime_data.basket, MINIMUM_ORDER_AMOUNT_REACHED
            )
        ]
    )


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
