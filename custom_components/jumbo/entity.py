"""Base entity for the Jumbo integration."""

from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity import EntityDescription
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import JumboBasketCoordinator, JumboOrdersCoordinator


class JumboEntity[CoordinatorT: JumboBasketCoordinator | JumboOrdersCoordinator](
    CoordinatorEntity[CoordinatorT]
):
    """Base entity for Jumbo."""

    _attr_has_entity_name = True

    def __init__(
        self, coordinator: CoordinatorT, description: EntityDescription
    ) -> None:
        """Initialize the entity."""
        super().__init__(coordinator)
        self.entity_description = description
        customer_id = coordinator.config_entry.unique_id
        self._attr_unique_id = f"{customer_id}_{description.key}"
        self._attr_device_info = DeviceInfo(
            entry_type=DeviceEntryType.SERVICE,
            identifiers={(DOMAIN, str(customer_id))},
            manufacturer="Jumbo",
        )
