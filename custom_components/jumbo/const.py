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

WEBSITE_URL = "https://www.jumbo.com"
