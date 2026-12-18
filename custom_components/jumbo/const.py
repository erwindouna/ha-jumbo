"""Constants for the Jumbo integration."""

from datetime import timedelta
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

WEBSITE_URL = "https://www.jumbo.com"
