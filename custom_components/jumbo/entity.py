"""Base entity for the Jumbo integration."""

from datetime import datetime
from typing import Any

from aiojumbo import StoreDay
from homeassistant.core import CALLBACK_TYPE, callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity import EntityDescription
from homeassistant.helpers.event import async_track_point_in_utc_time
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .coordinator import JumboCoordinator
from .store import JumboStoreCoordinator, next_change, store_today


def jumbo_device_info(customer_id: str | None) -> DeviceInfo:
    """Return the device of a Jumbo account."""
    return DeviceInfo(
        entry_type=DeviceEntryType.SERVICE,
        identifiers={(DOMAIN, str(customer_id))},
        manufacturer="Jumbo",
    )


class JumboEntity[CoordinatorT: JumboCoordinator[Any]](CoordinatorEntity[CoordinatorT]):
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
        self._attr_device_info = jumbo_device_info(customer_id)


class JumboStoreEntity(JumboEntity[JumboStoreCoordinator]):
    """Entity of the chosen store that updates when it opens, closes and at midnight."""

    _unsub_change: CALLBACK_TYPE | None = None

    @property
    def store_day(self) -> StoreDay:
        """Return the opening hours of today."""
        return self.coordinator.data.for_date(store_today())

    async def async_added_to_hass(self) -> None:
        """Schedule the next change of the opening hours."""
        await super().async_added_to_hass()
        self._schedule_change()
        self.async_on_remove(self._cancel_change)

    @callback
    def _handle_coordinator_update(self) -> None:
        self._schedule_change()
        super()._handle_coordinator_update()

    @callback
    def _schedule_change(self) -> None:
        self._cancel_change()
        if not self.coordinator.last_update_success:
            return
        self._unsub_change = async_track_point_in_utc_time(
            self.hass, self._async_changed, next_change(self.store_day, dt_util.now())
        )

    @callback
    def _cancel_change(self) -> None:
        if self._unsub_change is not None:
            self._unsub_change()
            self._unsub_change = None

    @callback
    def _async_changed(self, _now: datetime) -> None:
        self._unsub_change = None
        self._schedule_change()
        self.async_write_ha_state()
