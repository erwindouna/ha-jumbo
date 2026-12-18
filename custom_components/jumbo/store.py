"""The store of the user, with its opening hours."""

from collections.abc import Awaitable
from dataclasses import dataclass
from datetime import date, datetime, timedelta
import re

from aiojumbo import Jumbo, JumboError, StoreDay, StoreDetail
from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import UpdateFailed
from homeassistant.util import dt as dt_util
from homeassistant.util.json import JsonObjectType

from .const import DOMAIN, LOGGER
from .coordinator import JUMBO_TIME_ZONE, JumboConfigEntry, JumboCoordinator

STORE_UPDATE_INTERVAL = timedelta(days=1)
NEARBY_STORES = 10
STORE_WEEK_DAYS = 7

_POSTAL_CODE = re.compile(r"^\s*(\d{4})\s*([a-zA-Z]{2})\W*(\d+)\b")


class JumboStoreCoordinator(JumboCoordinator[StoreDetail]):
    """Coordinator for the chosen store; its holiday hours show up a few weeks ahead."""

    def __init__(
        self,
        hass: HomeAssistant,
        config_entry: JumboConfigEntry,
        client: Jumbo,
        store_id: str,
    ) -> None:
        """Initialize the coordinator."""
        super().__init__(
            hass,
            config_entry,
            client,
            name="store",
            update_interval=STORE_UPDATE_INTERVAL,
        )
        self.store_id = store_id

    async def _async_fetch(self) -> StoreDetail:
        if (store := await self.client.get_store(self.store_id)) is None:
            raise UpdateFailed(
                translation_domain=DOMAIN, translation_key="store_not_found"
            )
        return store


def store_today() -> date:
    """Return the date in the time zone of the stores."""
    return dt_util.now(JUMBO_TIME_ZONE).date()


def next_change(day: StoreDay, now: datetime) -> datetime:
    """Return when the store opens, closes or the next day starts, whichever comes first."""
    midnight = datetime.combine(day.day + timedelta(days=1), datetime.min.time())
    moments = [day.opens_at, day.closes_at, midnight.replace(tzinfo=JUMBO_TIME_ZONE)]
    return min(moment for moment in moments if moment is not None and moment > now)


def special_days(store: StoreDetail, today: date) -> list[StoreDay]:
    """Return the days from today on with other hours than usual, such as holidays."""
    if store.opening_hours is None:
        return []
    days = {
        moment.astimezone(JUMBO_TIME_ZONE).date()
        for exception in store.opening_hours.exceptions
        if (moment := exception.starts_on or exception.ends_on) is not None
    }
    return [store.for_date(day) for day in sorted(days) if day >= today]


def store_day_to_json(day: StoreDay) -> JsonObjectType:
    """Return the opening hours of a day for the attributes and websocket commands."""
    return {
        "date": day.day.isoformat(),
        "opens_at": day.opens_at.isoformat() if day.opens_at else None,
        "closes_at": day.closes_at.isoformat() if day.closes_at else None,
        "closed": day.closed,
        "special": day.special,
        "reason": day.reason,
    }


def store_to_json(store: StoreDetail, now: datetime) -> JsonObjectType:
    """Return a store with its hours this week and its special hours."""
    today = now.astimezone(JUMBO_TIME_ZONE).date()
    location = store.location
    address = location.address if location else None
    facilities = store.facilities.to_dict() if store.facilities else {}
    return {
        "store_id": store.store_id,
        "complex_number": store.complex_number,
        "name": store.name,
        "url": store.website_url,
        "address": {
            "street": address.street,
            "house_number": address.house_number,
            "postal_code": address.postal_code,
            "city": address.city,
        }
        if address
        else None,
        "latitude": location.latitude if location else None,
        "longitude": location.longitude if location else None,
        "phone_number": store.contact.phone_number if store.contact else None,
        "facilities": {
            key: value for key, value in facilities.items() if value is not None
        },
        "open_now": store.for_date(today).is_open_at(now),
        "week": [
            store_day_to_json(store.for_date(today + timedelta(days=offset)))
            for offset in range(STORE_WEEK_DAYS)
        ],
        "special_hours": [
            store_day_to_json(day) for day in special_days(store, today)
        ],
    }


def store_label(store: StoreDetail) -> str:
    """Return the name, address and distance of a store for a list to choose from."""
    parts = [store.name or store.store_id]
    if store.location and (address := store.location.address):
        street = " ".join(part for part in (address.street, address.house_number) if part)
        parts.append(
            ", ".join(
                part for part in (street, (address.city or "").title()) if part
            )
        )
    label = " - ".join(part for part in parts if part)
    return f"{label} ({store.distance:.1f} km)" if store.distance is not None else label


async def _quietly[T](call: Awaitable[T]) -> T | None:
    """Return the answer of Jumbo, or None when it fails; the store list is a convenience."""
    try:
        return await call
    except JumboError as err:
        LOGGER.debug("Could not read stores: %s", err)
        return None


@dataclass(kw_only=True)
class StoreChoices:
    """Stores to choose from, with the one to suggest."""

    stores: list[StoreDetail]
    suggested: str | None


async def async_store_choices(
    hass: HomeAssistant,
    client: Jumbo,
    *,
    current: str | None,
    logged_in: bool,
    latitude: float | None = None,
    longitude: float | None = None,
) -> StoreChoices:
    """Return the stores near a location (home by default), the favourite and the current store.

    The suggestion is the favourite store of the account, else the nearby store that matches the
    home store of the customer.
    """
    search = await _quietly(
        client.search_stores(
            hass.config.latitude if latitude is None else latitude,
            hass.config.longitude if longitude is None else longitude,
            size=NEARBY_STORES,
        )
    )
    stores = list(search.stores) if search else []
    favourite = await _quietly(client.get_favorite_store_id()) if logged_in else None
    known = {store.store_id for store in stores}
    for store_id in (favourite, current):
        if store_id and store_id not in known:
            if (store := await _quietly(client.get_store(store_id))) is not None:
                stores.insert(0, store)
                known.add(store_id)
    suggested = favourite if favourite in known else None
    if suggested is None and logged_in:
        customer = await _quietly(client.get_customer())
        home = customer.home_store if customer else None
        suggested = next(
            (
                store.store_id
                for store in stores
                if home and home.complex_number
                and store.complex_number == home.complex_number
            ),
            None,
        )
    return StoreChoices(stores=stores, suggested=suggested)


def postal_code(value: str) -> tuple[str, int] | None:
    """Return the postal code and house number in a text such as "3511 LC 6"."""
    if (match := _POSTAL_CODE.match(value)) is None:
        return None
    return f"{match[1]}{match[2].upper()}", int(match[3])
