"""Diagnostics for the Jumbo integration."""

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant

from .coordinator import JumboConfigEntry

TO_REDACT = {
    "access_token",
    "refresh_token",
    "customer_id",
    "unique_id",
    "id",
    "order_id",
    "reservation_id",
    "delivery_address",
}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: JumboConfigEntry
) -> dict[str, Any]:
    """Return diagnostics for a config entry."""
    data = entry.runtime_data
    orders = data.orders.data
    return async_redact_data(
        {
            "entry": entry.as_dict(),
            "basket": data.basket.data.to_dict(),
            "orders": {
                "next_order": orders.next_order.to_dict()
                if orders.next_order
                else None,
                "editable_order": orders.editable_order.to_dict()
                if orders.editable_order
                else None,
                "eta": orders.eta.to_dict() if orders.eta else None,
                "last_order": orders.last_order.to_dict()
                if orders.last_order
                else None,
                "last_order_missing": orders.last_order_missing.as_dict()
                if orders.last_order_missing
                else None,
                "update_interval": str(data.orders.update_interval),
            },
            "restock": {
                "orders_read": len(data.restock.orders),
                "products_predicted": len(data.restock.data),
                "update_interval": str(data.restock.update_interval),
            },
        },
        TO_REDACT,
    )
