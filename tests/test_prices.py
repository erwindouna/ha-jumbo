"""Tests for the price tracking of Jumbo."""

from dataclasses import replace
from datetime import datetime, timedelta
from typing import Any
from unittest.mock import MagicMock

from aiojumbo import (
    Availability,
    JumboConnectionError,
    Price,
    Product,
    ProductListPage,
    ProductPromotion,
    ProductSearch,
    PromotionTag,
)
from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import (
    ATTR_CONFIG_ENTRY_ID,
    EVENT_STATE_CHANGED,
    STATE_UNAVAILABLE,
    STATE_UNKNOWN,
)
from homeassistant.core import Event, HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_capture_events,
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.typing import WebSocketGenerator

from custom_components.jumbo.const import (
    CONF_PRICE_TRACKING,
    CONF_TRACK_FAVOURITES,
    DOMAIN,
)
from custom_components.jumbo.services import JumboService, JumboServiceArgument

from . import setup_integration

ENTRY_ID = "01JUMBO0000000000000000000"
STORE_KEY = f"{DOMAIN}.prices.{ENTRY_ID}"
PRICE_ALERT = "event.jumbo_price_alert"
DEALS = "sensor.jumbo_deals_on_your_products"
MILK = "305425PAK"
FRESH_MILK = "498518PAK"
MILK_2L = "771364CAN"
NOW = datetime(2026, 12, 18, 12, 0, tzinfo=dt_util.UTC)

pytestmark = pytest.mark.freeze_time("2026-12-18 12:00:00+00:00")


def _set_price(
    products: dict[str, Product], sku: str, price: int, promo_price: int | None = None
) -> None:
    products[sku] = replace(
        products[sku], price=Price(price=price, promo_price=promo_price)
    )


def _stored(
    history: dict[str, list[tuple[int, int, int | None]]],
    *,
    last_poll: datetime | None = None,
    watched: list[str] | None = None,
) -> dict[str, Any]:
    """Return stored price data, with the history as (days ago, price, promo)."""
    today = dt_util.as_local(NOW).date()
    return {
        "version": 1,
        "minor_version": 1,
        "key": STORE_KEY,
        "data": {
            "watched": watched or [],
            "last_poll": last_poll.isoformat() if last_poll else None,
            "products": {
                sku: {
                    "title": f"Product {sku}",
                    "image": None,
                    "available": True,
                    "missing_since": None,
                    "history": [
                        {
                            "date": (today - timedelta(days=days_ago)).isoformat(),
                            "price": price,
                            "promo_price": promo_price,
                            "promotion": None,
                            "promotion_start": None,
                            "promotion_end": None,
                        }
                        for days_ago, price, promo_price in points
                    ],
                }
                for sku, points in history.items()
            },
        },
    }


@pytest.fixture(autouse=True)
def no_favourites(mock_jumbo: MagicMock) -> None:
    """Start without favourites; the favourite tests add them."""
    mock_jumbo.get_product_list_skus.return_value = []


# The basket looks up the departments of its products
BASKET_DEPARTMENTS = ["000000XXX", "305425PAK", "498518PAK"]
# The departments of the products of the last order, for the spending
ORDER_DEPARTMENTS = ["100001STK", "305425PAK", "47868DSL", "498518PAK", "771364CAN"]


def _price_polls(mock_jumbo: MagicMock) -> int:
    """Return how often prices were read, leaving out the other product lookups."""
    return sum(
        "999999ZZZ" not in call.args[0]
        and call.args[0] not in (BASKET_DEPARTMENTS, ORDER_DEPARTMENTS)
        for call in mock_jumbo.get_products.await_args_list
    )


async def _poll(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.tick(timedelta(hours=12))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def _history(
    hass: HomeAssistant, sku: str | None = None, days: int = 30
) -> dict[str, Any]:
    data: dict[str, Any] = {ATTR_CONFIG_ENTRY_ID: ENTRY_ID, "days": days}
    if sku:
        data["sku"] = sku
    response = await hass.services.async_call(
        DOMAIN,
        JumboService.GET_PRICE_HISTORY,
        data,
        blocking=True,
        return_response=True,
    )
    assert response is not None
    return response


@pytest.mark.usefixtures("mock_prices")
async def test_first_poll(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test that the products of the basket and bought before are tracked."""
    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(PRICE_ALERT).state == STATE_UNKNOWN
    deals = hass.states.get(DEALS)
    assert deals.state == "1"
    assert deals.attributes["deals"] == [
        {
            "sku": FRESH_MILK,
            "title": "Jumbo Verse Halfvolle Melk 1 L",
            "image": deals.attributes["deals"][0]["image"],
            "watched": False,
            "favourite": False,
            "date": "2026-12-18",
            "price": 1.29,
            "promo_price": 0.99,
            "effective": 0.99,
            "promotion": None,
            "promotion_start": None,
            "promotion_end": None,
        }
    ]
    overview = await _history(hass)
    assert overview["last_poll"] == NOW.isoformat()
    assert [product["sku"] for product in overview["products"]] == [
        MILK,
        FRESH_MILK,
    ]
    assert "history" not in overview["products"][0]


@pytest.mark.parametrize(
    ("price", "promo_price", "event_type", "new_price"),
    [
        pytest.param(450, None, "price_drop", 4.5, id="price_drop"),
        pytest.param(485, 399, "promotion_started", 3.99, id="promotion_started"),
    ],
)
@pytest.mark.usefixtures("mock_prices")
async def test_alert(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    products: dict[str, Product],
    freezer: FrozenDateTimeFactory,
    price: int,
    promo_price: int | None,
    event_type: str,
    new_price: float,
) -> None:
    """Test the price alert when a product gets cheaper."""
    await setup_integration(hass, mock_config_entry)
    _set_price(products, MILK, price, promo_price)

    await _poll(hass, freezer)

    state = hass.states.get(PRICE_ALERT)
    assert state.attributes["event_type"] == event_type
    assert state.attributes["sku"] == MILK
    assert state.attributes["old_price"] == 4.85
    assert state.attributes["new_price"] == new_price
    assert state.attributes["regular_price"] == price / 100
    assert state.attributes["watched"] is False


@pytest.mark.usefixtures("mock_prices")
async def test_multi_buy_promotion(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    products: dict[str, Product],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test a promotion without a promo price, such as 1+1 free."""
    await setup_integration(hass, mock_config_entry)
    products[MILK] = replace(
        products[MILK],
        promotions=[
            ProductPromotion(id="no-text"),
            ProductPromotion(
                id="promotion-1",
                tags=[PromotionTag(text="1+1 gratis"), PromotionTag(text="Online")],
                start=datetime(2026, 12, 15, 23, 0, tzinfo=dt_util.UTC),
                end=datetime(2026, 12, 22, 23, 0, tzinfo=dt_util.UTC),
            ),
        ],
    )

    await _poll(hass, freezer)

    state = hass.states.get(PRICE_ALERT)
    assert state.attributes["event_type"] == "promotion_started"
    assert state.attributes["old_price"] == state.attributes["new_price"] == 4.85
    assert state.attributes["promotion"] == "1+1 gratis, Online"
    assert state.attributes["promotion_start"] == "2026-12-15T23:00:00+00:00"
    assert state.attributes["promotion_end"] == "2026-12-22T23:00:00+00:00"
    deals = hass.states.get(DEALS)
    assert deals.state == "2"
    assert deals.attributes["deals"][0]["sku"] == MILK
    assert deals.attributes["deals"][0]["promo_price"] is None
    assert deals.attributes["deals"][0]["promotion"] == "1+1 gratis, Online"

    # The same promotion does not alert again
    await _poll(hass, freezer)
    assert hass.states.get(PRICE_ALERT).last_changed == state.last_changed


@pytest.mark.parametrize(
    ("price", "available"),
    [
        pytest.param(500, True, id="more_expensive"),
        pytest.param(450, False, id="unavailable"),
    ],
)
@pytest.mark.usefixtures("mock_prices")
async def test_no_alert(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    products: dict[str, Product],
    freezer: FrozenDateTimeFactory,
    price: int,
    available: bool,
) -> None:
    """Test that a price rise and an unavailable product do not alert."""
    await setup_integration(hass, mock_config_entry)
    _set_price(products, MILK, price)
    products[MILK] = replace(
        products[MILK], availability=Availability(is_available=available)
    )

    await _poll(hass, freezer)

    assert hass.states.get(PRICE_ALERT).state == STATE_UNKNOWN
    assert (await _history(hass, MILK))["current"]["price"] == price / 100


@pytest.mark.parametrize(
    ("history", "event_type"),
    [
        pytest.param(
            [(40, 499, None), (10, 485, None)], "lowest_in_30_days", id="lowest"
        ),
        pytest.param(
            [(40, 499, None), (20, 440, None), (1, 485, None)],
            "price_drop",
            id="not_lowest",
        ),
        pytest.param(
            [(20, 440, None), (1, 485, None)], "price_drop", id="short_history"
        ),
        pytest.param(
            [(40, 400, None), (35, 485, None)],
            "price_drop",
            id="nothing_in_window",
        ),
    ],
)
@pytest.mark.usefixtures("mock_prices")
async def test_alert_at_setup(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_storage: dict[str, Any],
    products: dict[str, Product],
    history: list[tuple[int, int, int | None]],
    event_type: str,
) -> None:
    """Test the alert of a poll at setup, against the stored history."""
    hass_storage[STORE_KEY] = _stored(
        {MILK: history}, last_poll=NOW - timedelta(days=1)
    )
    _set_price(products, MILK, 450)

    await setup_integration(hass, mock_config_entry)

    state = hass.states.get(PRICE_ALERT)
    assert state.attributes["event_type"] == event_type
    assert state.attributes["old_price"] == history[-1][1] / 100


async def test_restart_waits_for_interval(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_storage: dict[str, Any],
    mock_prices: MagicMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that a restart does not poll before the interval has passed."""
    hass_storage[STORE_KEY] = _stored(
        {MILK: [(0, 485, None)]}, last_poll=NOW - timedelta(hours=4)
    )
    await setup_integration(hass, mock_config_entry)
    assert _price_polls(mock_prices) == 0

    freezer.tick(timedelta(hours=8))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert _price_polls(mock_prices) == 1
    assert (await _history(hass))["last_poll"] == dt_util.utcnow().isoformat()


async def test_poll_failure_retries(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_prices: MagicMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that a failed poll is tried again after an hour, without alerting."""
    await setup_integration(hass, mock_config_entry)
    get_products = mock_prices.get_products.side_effect
    mock_prices.get_products.side_effect = JumboConnectionError

    await _poll(hass, freezer)
    assert hass.states.get(DEALS).state == STATE_UNAVAILABLE
    assert hass.states.get(PRICE_ALERT).state == STATE_UNAVAILABLE

    mock_prices.get_products.side_effect = get_products
    freezer.tick(timedelta(hours=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass.states.get(DEALS).state == "1"
    assert hass.states.get(PRICE_ALERT).state == STATE_UNKNOWN


async def test_setup_without_prices(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_prices: MagicMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that a failed price poll at setup does not fail the entry."""
    get_products = mock_prices.get_products.side_effect

    async def no_prices(skus: list[str]) -> list[Product]:
        if "999999ZZZ" in skus:
            return await get_products(skus)
        raise JumboConnectionError

    mock_prices.get_products.side_effect = no_prices

    await setup_integration(hass, mock_config_entry)

    assert mock_config_entry.state is ConfigEntryState.LOADED
    assert hass.states.get("sensor.jumbo_basket_total").state == "10.69"
    assert hass.states.get(DEALS).state == STATE_UNAVAILABLE
    assert hass.states.get(PRICE_ALERT).state == STATE_UNAVAILABLE

    mock_prices.get_products.side_effect = get_products
    freezer.tick(timedelta(hours=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass.states.get(DEALS).state == "1"
    assert hass.states.get(PRICE_ALERT).state == STATE_UNKNOWN


async def test_products_in_chunks(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_storage: dict[str, Any],
    mock_prices: MagicMock,
) -> None:
    """Test that many products are read in chunks of 50."""
    watched = [f"{number}PAK" for number in range(60)]
    hass_storage[STORE_KEY] = _stored({}, watched=watched)

    await setup_integration(hass, mock_config_entry)

    sizes = [
        len(call.args[0])
        for call in mock_prices.get_products.await_args_list
        if call.args[0]
        not in ([MILK_2L, "999999ZZZ"], BASKET_DEPARTMENTS, ORDER_DEPARTMENTS)
    ]
    # The watched products, then the basket and the products bought before
    assert sizes == [50, 13]


@pytest.mark.usefixtures("mock_prices")
async def test_missing_and_pruned(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_storage: dict[str, Any],
    products: dict[str, Product],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test products that disappear, that lose their price and old history."""
    hass_storage[STORE_KEY] = _stored(
        {
            MILK: [(100, 400, None), (1, 485, None)],
            "OLD": [(95, 100, None)],
            FRESH_MILK: [(1, 129, 99)],
        },
        last_poll=NOW - timedelta(days=1),
        watched=["GONE"],
    )
    del products[MILK]
    products[FRESH_MILK] = replace(products[FRESH_MILK], price=None)

    await setup_integration(hass, mock_config_entry)

    overview = {
        product["sku"]: product for product in (await _history(hass))["products"]
    }
    assert set(overview) == {MILK, FRESH_MILK}
    assert overview[MILK]["available"] is False
    assert overview[MILK]["missing_since"] == NOW.isoformat()
    assert overview[FRESH_MILK]["available"] is False
    assert hass.states.get(DEALS).state == "0"
    history = await _history(hass, MILK, days=90)
    assert [point["date"] for point in history["history"]] == [
        (dt_util.as_local(NOW).date() - timedelta(days=1)).isoformat()
    ]

    await _poll(hass, freezer)
    # Still missing since the first poll that did not find it
    overview = {
        product["sku"]: product for product in (await _history(hass))["products"]
    }
    assert overview[MILK]["missing_since"] == NOW.isoformat()


@pytest.mark.usefixtures("mock_prices")
async def test_history_is_saved(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_storage: dict[str, Any],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that the history is stored, one price per day."""
    await setup_integration(hass, mock_config_entry)
    await _poll(hass, freezer)
    await _poll(hass, freezer)
    freezer.tick(timedelta(seconds=30))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    stored = hass_storage[STORE_KEY]["data"]
    assert stored["watched"] == []
    assert stored["last_poll"] == (NOW + timedelta(hours=24)).isoformat()
    assert stored["products"][FRESH_MILK]["history"] == [
        {
            "date": day,
            "price": 129,
            "promo_price": 99,
            "promotion": None,
            "promotion_start": None,
            "promotion_end": None,
        }
        for day in ("2026-12-18", "2026-12-19")
    ]


@pytest.mark.parametrize(
    ("field", "value"),
    [
        pytest.param(JumboServiceArgument.SKU, MILK_2L, id="sku"),
        pytest.param(JumboServiceArgument.BARCODE, "8718452066810", id="barcode"),
        pytest.param(JumboServiceArgument.NAME, "2 L", id="name"),
    ],
)
async def test_watch_and_unwatch(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_prices: MagicMock,
    products: dict[str, Product],
    hass_storage: dict[str, Any],
    freezer: FrozenDateTimeFactory,
    field: str,
    value: str,
) -> None:
    """Test watching a product, which records its price at once."""
    await setup_integration(hass, mock_config_entry)
    mock_prices.get_product_by_barcode.return_value = products[MILK_2L]
    mock_prices.search.return_value = ProductSearch(
        products=[products[MILK_2L]], count=1
    )

    response = await hass.services.async_call(
        DOMAIN,
        JumboService.WATCH_PRODUCT,
        {ATTR_CONFIG_ENTRY_ID: ENTRY_ID, field: value},
        blocking=True,
        return_response=True,
    )

    assert response is not None
    assert response["product"]["sku"] == MILK_2L
    assert response["watched"] == [MILK_2L]
    history = await _history(hass, MILK_2L)
    assert history["watched"] is True
    assert history["current"]["price"] == 1.99
    freezer.tick(timedelta(seconds=30))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass_storage[STORE_KEY]["data"]["watched"] == [MILK_2L]

    response = await hass.services.async_call(
        DOMAIN,
        JumboService.UNWATCH_PRODUCT,
        {ATTR_CONFIG_ENTRY_ID: ENTRY_ID, field: value},
        blocking=True,
        return_response=True,
    )

    assert response == {"sku": MILK_2L, "watched": []}
    # The history is kept
    assert (await _history(hass, MILK_2L))["watched"] is False


async def test_watch_product_without_price(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_prices: MagicMock
) -> None:
    """Test watching a product without a price, which is read on the next poll."""
    await setup_integration(hass, mock_config_entry)
    mock_prices.get_products.side_effect = None
    mock_prices.get_products.return_value = [Product(sku="NEWPAK", title="New")]

    await hass.services.async_call(
        DOMAIN,
        JumboService.WATCH_PRODUCT,
        {ATTR_CONFIG_ENTRY_ID: ENTRY_ID, JumboServiceArgument.SKU: "NEWPAK"},
        blocking=True,
    )

    assert "NEWPAK" not in {
        product["sku"] for product in (await _history(hass))["products"]
    }


@pytest.mark.parametrize(
    ("service", "data", "translation_key"),
    [
        pytest.param(
            JumboService.UNWATCH_PRODUCT,
            {JumboServiceArgument.SKU: MILK},
            "product_not_watched",
            id="unwatch_sku",
        ),
        pytest.param(
            JumboService.UNWATCH_PRODUCT,
            {JumboServiceArgument.NAME: "kaas"},
            "product_not_watched",
            id="unwatch_name",
        ),
        pytest.param(
            JumboService.GET_PRICE_HISTORY,
            {JumboServiceArgument.SKU: "999999ZZZ"},
            "product_not_tracked",
            id="history",
        ),
    ],
)
@pytest.mark.usefixtures("mock_prices")
async def test_action_errors(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    service: str,
    data: dict[str, Any],
    translation_key: str,
) -> None:
    """Test the errors of the price actions."""
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN,
            service,
            {ATTR_CONFIG_ENTRY_ID: ENTRY_ID, **data},
            blocking=True,
            return_response=service is JumboService.GET_PRICE_HISTORY,
        )

    assert err.value.translation_key == translation_key


@pytest.mark.usefixtures("mock_prices")
async def test_get_price_history(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_storage: dict[str, Any],
) -> None:
    """Test the history of one product over a number of days."""
    hass_storage[STORE_KEY] = _stored(
        {MILK: [(20, 499, None), (5, 485, 399), (1, 485, None)]},
        last_poll=NOW - timedelta(hours=1),
    )
    await setup_integration(hass, mock_config_entry)

    history = await _history(hass, MILK, days=10)

    assert history == {
        "sku": MILK,
        "title": f"Product {MILK}",
        "image": None,
        "watched": False,
        "tracked": True,
        "favourite": False,
        "available": True,
        "missing_since": None,
        "statistic_id": "jumbo:price_305425pak",
        "current": {
            "date": "2026-12-17",
            "price": 4.85,
            "promo_price": None,
            "effective": 4.85,
            "promotion": None,
            "promotion_start": None,
            "promotion_end": None,
        },
        "lowest": 3.99,
        "highest": 4.85,
        "history": [
            {
                "date": "2026-12-13",
                "price": 4.85,
                "promo_price": 3.99,
                "effective": 3.99,
                "promotion": None,
                "promotion_start": None,
                "promotion_end": None,
            },
            {
                "date": "2026-12-17",
                "price": 4.85,
                "promo_price": None,
                "effective": 4.85,
                "promotion": None,
                "promotion_start": None,
                "promotion_end": None,
            },
        ],
    }


@pytest.mark.usefixtures("mock_prices")
async def test_websocket(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test the price history websocket command."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/price_history", "entry_id": ENTRY_ID}
    )
    overview = await client.receive_json()
    assert overview["success"]
    assert len(overview["result"]["products"]) == 2

    await client.send_json_auto_id(
        {"type": "jumbo/price_history", "entry_id": ENTRY_ID, "sku": FRESH_MILK}
    )
    product = await client.receive_json()
    assert product["result"]["history"][0]["effective"] == 0.99

    await client.send_json_auto_id(
        {"type": "jumbo/price_history", "entry_id": ENTRY_ID, "sku": "999999ZZZ"}
    )
    missing = await client.receive_json()
    assert missing["error"]["code"] == "product_not_found"

    await client.send_json_auto_id(
        {"type": "jumbo/price_history", "entry_id": "unknown"}
    )
    assert (await client.receive_json())["error"]["code"] == "not_found"


async def test_disabled(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_prices: MagicMock,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test that without price tracking there are no entities and no polls."""
    mock_config_entry.add_to_hass(hass)
    hass.config_entries.async_update_entry(
        mock_config_entry, options={CONF_PRICE_TRACKING: False}
    )
    await hass.config_entries.async_setup(ENTRY_ID)
    await hass.async_block_till_done()

    assert hass.states.get(PRICE_ALERT) is None
    assert hass.states.get(DEALS) is None
    assert _price_polls(mock_prices) == 0
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN,
            JumboService.WATCH_PRODUCT,
            {ATTR_CONFIG_ENTRY_ID: ENTRY_ID, JumboServiceArgument.SKU: MILK},
            blocking=True,
        )
    assert err.value.translation_key == "price_tracking_disabled"
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {"type": "jumbo/price_history", "entry_id": ENTRY_ID}
    )
    assert (await client.receive_json())["error"]["code"] == "price_tracking_disabled"


async def test_remove_entry(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_storage: dict[str, Any],
    mock_prices: MagicMock,
) -> None:
    """Test that removing the entry removes the price history."""
    hass_storage[STORE_KEY] = _stored({MILK: [(1, 485, None)]})
    await setup_integration(hass, mock_config_entry)

    await hass.config_entries.async_remove(mock_config_entry.entry_id)
    await hass.async_block_till_done()

    assert STORE_KEY not in hass_storage


RESTOCK_KEY = f"{DOMAIN}.{ENTRY_ID}.purchases"
PROMOTION_END = datetime(2026, 12, 22, 23, 0, tzinfo=dt_util.UTC)


def _bought_three_times(hass_storage: dict[str, Any], sku: str) -> None:
    """Store three orders with a product, which makes it frequently bought."""
    hass_storage[RESTOCK_KEY] = {
        "version": 1,
        "minor_version": 1,
        "key": RESTOCK_KEY,
        "data": {
            "orders": {
                f"20{index}": {"date": day, "products": {sku: 1}}
                for index, day in enumerate(("2026-11-20", "2026-11-27", "2026-12-04"))
            },
            "products": {sku: {"title": "Melk 2 L", "image": None}},
        },
    }


def _promote(
    products: dict[str, Product], sku: str, text: str, end: datetime = PROMOTION_END
) -> None:
    products[sku] = replace(
        products[sku],
        promotions=[
            ProductPromotion(
                id=f"promotion-{text}", tags=[PromotionTag(text=text)], end=end
            )
        ],
    )


def _offers(events: list[Event]) -> list[dict[str, Any]]:
    """Return the data of the favourite_on_offer events that were fired.

    A state restored after a reload is the same event again, at the same time.
    """
    fired = {
        state.state: {
            key: value
            for key, value in state.attributes.items()
            if key not in ("event_types", "friendly_name")
        }
        for event in events
        if event.data["entity_id"] == PRICE_ALERT
        and (state := event.data["new_state"]) is not None
        and state.attributes.get("event_type") == "favourite_on_offer"
    }
    return list(fired.values())


@pytest.mark.usefixtures("mock_prices")
async def test_favourite_on_offer(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_storage: dict[str, Any],
    products: dict[str, Product],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test the alert for a frequently bought product, once per promotion."""
    _bought_three_times(hass_storage, MILK_2L)
    _promote(products, MILK_2L, "2e halve prijs")
    events = async_capture_events(hass, EVENT_STATE_CHANGED)

    await setup_integration(hass, mock_config_entry)

    assert _offers(events) == [
        {
            "event_type": "favourite_on_offer",
            "sku": MILK_2L,
            "title": products[MILK_2L].title,
            "image": products[MILK_2L].image,
            "old_price": 1.99,
            "new_price": 1.99,
            "regular_price": 1.99,
            "on_promotion": True,
            "promotion": "2e halve prijs",
            "promotion_start": None,
            "promotion_end": PROMOTION_END.isoformat(),
            "watched": False,
            "favourite": True,
            "frequently_bought": True,
            "on_favourites_list": False,
        }
    ]
    deals = hass.states.get(DEALS).attributes["deals"]
    assert [(deal["sku"], deal["favourite"]) for deal in deals] == [
        (FRESH_MILK, False),
        (MILK_2L, True),
    ]
    assert (await _history(hass, MILK_2L))["favourite"] is True

    # The same promotion does not alert again, also not after a restart
    await _poll(hass, freezer)
    await hass.config_entries.async_reload(ENTRY_ID)
    await hass.async_block_till_done()
    await _poll(hass, freezer)
    assert len(_offers(events)) == 1

    # The promotion ends; the next one alerts again
    products[MILK_2L] = replace(products[MILK_2L], promotions=[])
    await _poll(hass, freezer)
    _promote(products, MILK_2L, "2e halve prijs", PROMOTION_END + timedelta(days=7))
    await _poll(hass, freezer)
    assert len(_offers(events)) == 2


@pytest.mark.usefixtures("mock_prices")
async def test_favourites_list_on_offer(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    products: dict[str, Product],
) -> None:
    """Test the alert for a product on the favourites list, with a promo price."""
    mock_jumbo.get_product_list_skus.return_value = [MILK_2L]
    _set_price(products, MILK_2L, 199, 149)
    events = async_capture_events(hass, EVENT_STATE_CHANGED)

    await setup_integration(hass, mock_config_entry)

    mock_jumbo.get_product_lists.assert_awaited_once_with(limit=1)
    mock_jumbo.get_product_list_skus.assert_awaited_once_with("list-fav")
    (offer,) = _offers(events)
    assert offer["sku"] == MILK_2L
    assert offer["old_price"] == 1.99
    assert offer["new_price"] == 1.49
    assert offer["frequently_bought"] is False
    assert offer["on_favourites_list"] is True


@pytest.mark.usefixtures("mock_prices")
async def test_favourite_unavailable(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    products: dict[str, Product],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that a favourite on offer that cannot be ordered alerts once it can."""
    mock_jumbo.get_product_list_skus.return_value = [MILK_2L]
    _promote(products, MILK_2L, "1+1 gratis")
    products[MILK_2L] = replace(
        products[MILK_2L], availability=Availability(is_available=False)
    )
    events = async_capture_events(hass, EVENT_STATE_CHANGED)

    await setup_integration(hass, mock_config_entry)
    assert _offers(events) == []

    products[MILK_2L] = replace(
        products[MILK_2L], availability=Availability(is_available=True)
    )
    await _poll(hass, freezer)
    assert len(_offers(events)) == 1


@pytest.mark.usefixtures("mock_prices")
async def test_no_favourites_list(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
) -> None:
    """Test a customer without a favourites list."""
    mock_jumbo.get_product_lists.return_value = replace(
        mock_jumbo.get_product_lists.return_value,
        favourite_lists=ProductListPage(total=0),
    )

    await setup_integration(hass, mock_config_entry)

    mock_jumbo.get_product_lists.assert_awaited_once_with(limit=1)
    mock_jumbo.get_product_list_skus.assert_not_awaited()
    assert hass.states.get(DEALS).state == "1"


async def test_favourites_off(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_prices: MagicMock,
    hass_storage: dict[str, Any],
    products: dict[str, Product],
) -> None:
    """Test that without tracking favourites they are not tracked nor alerted."""
    _bought_three_times(hass_storage, MILK_2L)
    _promote(products, MILK_2L, "2e halve prijs")
    mock_prices.get_product_list_skus.return_value = [MILK_2L]
    events = async_capture_events(hass, EVENT_STATE_CHANGED)
    mock_config_entry.add_to_hass(hass)
    hass.config_entries.async_update_entry(
        mock_config_entry, options={CONF_TRACK_FAVOURITES: False}
    )

    await hass.config_entries.async_setup(ENTRY_ID)
    await hass.async_block_till_done()

    mock_prices.get_product_lists.assert_not_awaited()
    assert _offers(events) == []
    assert [deal["sku"] for deal in hass.states.get(DEALS).attributes["deals"]] == [
        FRESH_MILK
    ]
    assert (await _history(hass))["products"][-1]["sku"] == FRESH_MILK
