"""Constants for the Jumbo integration."""

from datetime import timedelta
from enum import StrEnum
import logging

DOMAIN = "jumbo"
LOGGER = logging.getLogger(__package__)

BASKET_UPDATE_INTERVAL = timedelta(minutes=5)
ORDERS_UPDATE_INTERVAL = timedelta(minutes=30)
ORDERS_UPDATE_INTERVAL_OPEN = timedelta(minutes=15)
ORDERS_UPDATE_INTERVAL_PROCESSING = timedelta(minutes=5)
ORDERS_UPDATE_INTERVAL_ARRIVING = timedelta(minutes=1)
SHOPPING_LIST_UPDATE_INTERVAL = timedelta(minutes=5)
EARLIER_BOUGHT_UPDATE_INTERVAL = timedelta(hours=12)

RESTOCK_DAYS_AHEAD = 7

CONF_PREFER_PREVIOUSLY_BOUGHT = "prefer_previously_bought"
DEFAULT_PREFER_PREVIOUSLY_BOUGHT = True
CONF_SORT_BY_DEPARTMENT = "sort_by_department"
DEFAULT_SORT_BY_DEPARTMENT = True
CONF_SHOW_IN_SIDEBAR = "show_in_sidebar"
DEFAULT_SHOW_IN_SIDEBAR = True
CONF_DELIVERY_SLOTS = "delivery_slots"
DEFAULT_DELIVERY_SLOTS = False

DELIVERY_SLOTS_DAYS = 7

CONF_MONTHLY_BUDGET = "monthly_budget"
DEFAULT_MONTHLY_BUDGET = 0

CONF_STORE = "store"


class PricePoll(StrEnum):
    """How often the prices of the tracked products are read."""

    TWICE_DAILY = "twice_daily"
    DAILY = "daily"


CONF_PRICE_TRACKING = "price_tracking"
CONF_PRICE_POLL = "price_poll"
DEFAULT_PRICE_TRACKING = True
DEFAULT_PRICE_POLL = PricePoll.TWICE_DAILY
PRICE_POLL_INTERVALS = {
    PricePoll.TWICE_DAILY: timedelta(hours=12),
    PricePoll.DAILY: timedelta(days=1),
}

WEBSITE_URL = "https://www.jumbo.com"

CONF_TRACK_FAVOURITES = "track_favourites"
DEFAULT_TRACK_FAVOURITES = True
