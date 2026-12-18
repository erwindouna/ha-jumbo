"""Tests for the products that are expected to run out."""

from datetime import date, timedelta
from typing import Any
from unittest.mock import MagicMock

from aiojumbo import (
    Basket,
    JumboConnectionError,
    Order,
    OrderPage,
    OrderStatus,
    OrderStatusCategory,
    OrderSummary,
    ProductSearch,
)
from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import STATE_UNAVAILABLE
from homeassistant.core import HomeAssistant
from homeassistant.helpers import llm
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.typing import WebSocketGenerator
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import DOMAIN
from custom_components.jumbo.restock import (
    Confidence,
    Purchase,
    due,
    order_purchases,
    predict,
)

from . import load_fixture, setup_integration

pytestmark = pytest.mark.freeze_time("2026-12-17 12:00:00+00:00")

SENSOR = "sensor.jumbo_products_running_out"
STORAGE_KEY = "jumbo.01JUMBO0000000000000000000.purchases"
LLM_CONTEXT = llm.LLMContext(
    platform="test",
    context=None,
    language="nl",
    assistant="conversation",
    device_id=None,
)
# Every week milk, every other week coffee (which cannot be ordered now) and
# every other week fruit, which is in the basket already
PURCHASES: dict[str, dict[str, int]] = {
    "2026-12-10": {"771364CAN": 2, "305425PAK": 1},
    "2026-12-03": {"771364CAN": 2, "47868DSL": 1},
    "2026-11-26": {"771364CAN": 2, "305425PAK": 1, "999999PAK": 1},
    "2026-11-19": {"771364CAN": 2, "47868DSL": 1},
    "2026-11-12": {"771364CAN": 3, "305425PAK": 1, "999999PAK": 1},
    "2026-11-05": {"771364CAN": 2, "47868DSL": 1},
}


def _summary(order_id: str, day: str, status: OrderStatus) -> OrderSummary:
    return OrderSummary(
        order_id=order_id, delivery_date=f"{day}T00:00:00.000Z", status=status
    )


def _order(order_id: str, products: dict[str, int]) -> Order:
    return Order.from_dict(
        {
            "orderId": order_id,
            "items": [
                {
                    "sku": sku,
                    "quantity": quantity,
                    "pickedQuantity": quantity,
                    "unit": "pieces",
                    "linePriceIncDiscount": {
                        "amount": f"{quantity}.50",
                        "currency": "EUR",
                    },
                    "details": {
                        "sku": sku,
                        "title": f"Product {sku}",
                        "image": f"https://example.com/{sku}.png",
                    },
                }
                for sku, quantity in products.items()
            ],
        }
    )


def _serve_orders(
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
    closed: list[OrderSummary],
    details: dict[str, Order],
) -> None:
    """Serve closed orders in pages, the way Jumbo does."""

    async def get_orders(
        status_category: OrderStatusCategory, *, offset: int = 0, limit: int = 5
    ) -> OrderPage:
        if status_category is not OrderStatusCategory.CLOSED:
            return orders[status_category]
        return OrderPage(
            orders=closed[offset : offset + limit],
            has_next=offset + limit < len(closed),
        )

    async def get_order(order_id: str) -> Order | None:
        return details.get(order_id)

    mock_jumbo.get_orders.side_effect = get_orders
    mock_jumbo.get_order.side_effect = get_order


@pytest.fixture
def mock_orders(
    mock_jumbo: MagicMock, orders: dict[OrderStatusCategory, OrderPage]
) -> MagicMock:
    """Serve six weeks of completed orders and a cancelled one."""
    closed = [
        _summary(f"10{index}", day, OrderStatus.COMPLETED)
        for index, day in enumerate(PURCHASES)
    ]
    closed.insert(1, _summary("999", "2026-12-08", OrderStatus.CANCELLED))
    _serve_orders(
        mock_jumbo,
        orders,
        closed,
        {
            f"10{index}": _order(f"10{index}", products)
            for index, products in enumerate(PURCHASES.values())
        },
    )
    search = ProductSearch.from_dict(load_fixture("search.json"))
    mock_jumbo.get_products.return_value = [search.products[2], search.products[3]]
    return mock_jumbo


async def _async_write_store(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    freezer.tick(timedelta(seconds=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


def _purchases(*days: tuple[str, int]) -> list[tuple[date, list[Purchase]]]:
    return [
        (date.fromisoformat(day), [Purchase(sku="1PAK", quantity=quantity)])
        for day, quantity in days
    ]


def test_order_purchases() -> None:
    """Test what an order brought: replacements count for what they replace."""
    order = Order.from_dict(
        {
            "orderId": "1",
            "items": [
                {"sku": "1PAK", "quantity": 2, "pickedQuantity": 2, "unit": "pieces"},
                {"sku": "2PAK", "quantity": 1, "pickedQuantity": 0, "unit": "pieces"},
                {
                    "sku": "3PAK",
                    "quantity": 1,
                    "pickedQuantity": 1,
                    "substitution": {"substituteFor": "2PAK"},
                },
                {"sku": "4KG", "quantity": 0.5, "pickedQuantity": 0.6, "unit": "kg"},
                {"sku": "5PAK", "quantity": 3},
                {"sku": "1PAK", "quantity": 1, "pickedQuantity": 1, "unit": "pieces"},
            ],
        }
    )

    assert order_purchases(order) == [
        Purchase(sku="1PAK", quantity=3),
        Purchase(sku="2PAK", quantity=1),
        Purchase(sku="4KG", quantity=1),
        Purchase(sku="5PAK", quantity=3),
    ]


@pytest.mark.parametrize(
    ("purchases", "expected", "interval", "confidence"),
    [
        pytest.param(
            _purchases(
                ("2026-11-01", 1),
                ("2026-11-08", 1),
                ("2026-11-15", 1),
                ("2026-11-22", 1),
                ("2026-11-29", 1),
            ),
            date(2026, 12, 6),
            7,
            Confidence.HIGH,
            id="regular",
        ),
        pytest.param(
            _purchases(("2026-11-01", 1), ("2026-11-08", 1), ("2026-11-15", 1)),
            date(2026, 11, 22),
            7,
            Confidence.MEDIUM,
            id="few",
        ),
        pytest.param(
            _purchases(
                ("2026-10-01", 1),
                ("2026-10-03", 1),
                ("2026-10-23", 1),
                ("2026-10-27", 1),
                ("2026-11-20", 1),
            ),
            date(2026, 12, 2),
            12,
            Confidence.LOW,
            id="irregular",
        ),
    ],
)
def test_predict(
    purchases: list[tuple[date, list[Purchase]]],
    expected: date,
    interval: int,
    confidence: Confidence,
) -> None:
    """Test that the median interval predicts the next purchase."""
    (prediction,) = predict(purchases, {})

    assert prediction.expected == expected
    assert prediction.interval_days == interval
    assert prediction.confidence is confidence


def test_predict_needs_three_days() -> None:
    """Test that products bought on fewer than 3 days are not predicted."""
    assert not predict(
        _purchases(("2026-11-01", 1), ("2026-11-01", 2), ("2026-11-08", 1)), {}
    )


def test_due() -> None:
    """Test that products overdue by more than their interval are left out."""
    (prediction,) = predict(
        _purchases(("2026-11-01", 1), ("2026-11-08", 1), ("2026-11-15", 1)), {}
    )

    assert due([prediction], date(2026, 11, 15), 7) == [prediction]
    assert due([prediction], date(2026, 11, 29), 7) == [prediction]
    assert not due([prediction], date(2026, 11, 15), 6)
    assert not due([prediction], date(2026, 11, 30), 7)


@pytest.mark.usefixtures("mock_orders")
async def test_sensor(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    freezer: FrozenDateTimeFactory,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the sensor after reading all orders, a few per update."""
    await setup_integration(hass, mock_config_entry)

    # The coffee was bought twice in the first five orders
    state = hass.states.get(SENSOR)
    assert state is not None
    assert state.state == "1"
    assert [product["sku"] for product in state.attributes["products"]] == [
        "771364CAN",
        "305425PAK",
    ]

    freezer.tick(timedelta(minutes=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    state = hass.states.get(SENSOR)
    assert state is not None
    assert state.state == "2"
    assert state.attributes == snapshot


async def test_backfill_is_spread(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_orders: MagicMock,
    freezer: FrozenDateTimeFactory,
    hass_storage: dict[str, Any],
) -> None:
    """Test that orders are read five per update, once, and kept in the store."""
    await setup_integration(hass, mock_config_entry)
    restock = mock_config_entry.runtime_data.restock
    assert len(restock.orders) == 5
    assert restock.update_interval == timedelta(minutes=5)

    freezer.tick(timedelta(minutes=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert len(restock.orders) == 6
    assert restock.update_interval == timedelta(hours=6)
    read = mock_orders.get_order.await_count

    freezer.tick(timedelta(hours=6))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert mock_orders.get_order.await_count == read

    await _async_write_store(hass, freezer)
    stored = hass_storage[STORAGE_KEY]["data"]
    assert stored["orders"]["100"] == {
        "date": "2026-12-10",
        "products": {"771364CAN": 2, "305425PAK": 1},
        "lines": {"771364CAN": "2.50", "305425PAK": "1.50"},
    }
    assert "999" not in stored["orders"]
    assert stored["products"]["771364CAN"] == {
        "title": "Product 771364CAN",
        "image": "https://example.com/771364CAN.png",
    }


async def test_paging(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
) -> None:
    """Test that pages are read until an order is older than 26 weeks."""
    closed = [
        _summary(
            str(week),
            (date(2026, 12, 14) - timedelta(weeks=week)).isoformat(),
            OrderStatus.COMPLETED,
        )
        for week in range(60)
    ]
    _serve_orders(mock_jumbo, orders, closed, {})

    await setup_integration(hass, mock_config_entry)

    closed_offsets = [
        call.kwargs["offset"]
        for call in mock_jumbo.get_orders.await_args_list
        if call.args == (OrderStatusCategory.CLOSED,) and call.kwargs["limit"] == 25
    ]
    assert closed_offsets == [0, 25]
    # Orders Jumbo does not know any more brought nothing
    assert mock_config_entry.runtime_data.restock.orders["0"] == {
        "date": "2026-12-14",
        "products": {},
        "lines": {},
    }


async def test_stored_orders(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_orders: MagicMock,
    freezer: FrozenDateTimeFactory,
    hass_storage: dict[str, Any],
) -> None:
    """Test that stored orders are not read again and old ones are forgotten."""
    hass_storage[STORAGE_KEY] = {
        "version": 1,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": {
            "orders": {
                f"10{index}": {"date": day, "products": products, "lines": {}}
                for index, (day, products) in enumerate(PURCHASES.items())
            }
            | {
                "1": {
                    "date": "2025-12-01",
                    "products": {"1PAK": 1},
                    "lines": {"1PAK": "1.00"},
                }
            },
            "products": {"1PAK": {"title": "Old", "image": None}},
            "departments": {"1PAK": "Diepvries"},
        },
    }

    await setup_integration(hass, mock_config_entry)

    # Only the check for missing products of the last order reads it
    mock_orders.get_order.assert_awaited_once_with("100")
    state = hass.states.get(SENSOR)
    assert state is not None
    assert state.state == "2"
    await _async_write_store(hass, freezer)
    stored = hass_storage[STORAGE_KEY]["data"]
    assert "1" not in stored["orders"]
    assert stored["products"] == {}
    assert stored["departments"] == {}


async def test_orders_without_lines_read_again(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_orders: MagicMock,
    hass_storage: dict[str, Any],
) -> None:
    """Test that orders stored before the spending per department are read again."""
    hass_storage[STORAGE_KEY] = {
        "version": 1,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": {
            "orders": {
                f"10{index}": {"date": day, "products": products}
                for index, (day, products) in enumerate(PURCHASES.items())
            },
            "products": {},
        },
    }

    await setup_integration(hass, mock_config_entry)

    restock = mock_config_entry.runtime_data.restock
    assert restock.orders["100"]["lines"] == {
        "771364CAN": "2.50",
        "305425PAK": "1.50",
    }
    assert "lines" not in restock.orders["105"]
    assert "771364CAN" in restock.departments


async def test_error_keeps_setup(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_orders: MagicMock,
    freezer: FrozenDateTimeFactory,
    hass_storage: dict[str, Any],
) -> None:
    """Test that a failed update keeps the orders read and the rest of the entry."""
    read_order = mock_orders.get_order.side_effect

    async def get_order(order_id: str) -> Order | None:
        if order_id != "100":
            raise JumboConnectionError
        return await read_order(order_id)

    mock_orders.get_order.side_effect = get_order

    await setup_integration(hass, mock_config_entry)

    assert mock_config_entry.state is ConfigEntryState.LOADED
    state = hass.states.get(SENSOR)
    assert state is not None
    assert state.state == STATE_UNAVAILABLE
    await _async_write_store(hass, freezer)
    assert list(hass_storage[STORAGE_KEY]["data"]["orders"]) == ["100"]

    mock_orders.get_order.side_effect = read_order
    freezer.tick(timedelta(hours=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    state = hass.states.get(SENSOR)
    assert state is not None
    assert state.state == "2"
    assert len(mock_config_entry.runtime_data.restock.orders) == 6


@pytest.mark.usefixtures("mock_orders")
async def test_remove_entry(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    freezer: FrozenDateTimeFactory,
    hass_storage: dict[str, Any],
) -> None:
    """Test that the stored orders are removed with the entry."""
    await setup_integration(hass, mock_config_entry)
    await _async_write_store(hass, freezer)
    assert STORAGE_KEY in hass_storage

    await hass.config_entries.async_remove(mock_config_entry.entry_id)
    await hass.async_block_till_done()

    assert STORAGE_KEY not in hass_storage


async def _setup_all_orders(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    freezer: FrozenDateTimeFactory,
) -> None:
    await setup_integration(hass, mock_config_entry)
    freezer.tick(timedelta(minutes=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


@pytest.mark.usefixtures("mock_orders")
async def test_get_restock_suggestions(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    freezer: FrozenDateTimeFactory,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the suggestions without adding them."""
    await _setup_all_orders(hass, mock_config_entry, freezer)

    response = await hass.services.async_call(
        DOMAIN,
        "get_restock_suggestions",
        {"config_entry_id": mock_config_entry.entry_id, "days": 3},
        blocking=True,
        return_response=True,
    )

    assert response == snapshot
    mock_config_entry.runtime_data.client.add_basket_lines.assert_not_awaited()


async def test_get_restock_suggestions_add(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_orders: MagicMock,
    freezer: FrozenDateTimeFactory,
    snapshot: SnapshotAssertion,
) -> None:
    """Test that products that can be ordered and are not in the basket are added."""
    await _setup_all_orders(hass, mock_config_entry, freezer)
    mock_orders.get_products.reset_mock()

    response = await hass.services.async_call(
        DOMAIN,
        "get_restock_suggestions",
        {"config_entry_id": mock_config_entry.entry_id, "add_to_basket": True},
        blocking=True,
        return_response=True,
    )

    assert response is not None
    assert response["added"] == snapshot(name="added")
    assert response["skipped"] == snapshot(name="skipped")
    mock_orders.get_products.assert_awaited_once_with(["47868DSL", "771364CAN"])
    (call,) = mock_orders.add_basket_lines.await_args_list
    assert [(line.sku, line.quantity) for line in call.args[0]] == [("771364CAN", 2)]


async def test_get_restock_suggestions_add_nothing(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
) -> None:
    """Test that nothing is asked from Jumbo when nothing runs out."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_products.reset_mock()

    response = await hass.services.async_call(
        DOMAIN,
        "get_restock_suggestions",
        {"config_entry_id": mock_config_entry.entry_id, "add_to_basket": True},
        blocking=True,
        return_response=True,
    )

    assert response == {"products": [], "added": [], "skipped": []}
    mock_jumbo.get_products.assert_not_awaited()


@pytest.mark.usefixtures("mock_orders")
async def test_websocket(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    freezer: FrozenDateTimeFactory,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test the websocket command for the panel."""
    await _setup_all_orders(hass, mock_config_entry, freezer)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/restock", "entry_id": mock_config_entry.entry_id, "days": 3}
    )
    response = await client.receive_json()

    assert response["success"]
    assert [product["sku"] for product in response["result"]["products"]] == [
        "47868DSL",
        "771364CAN",
    ]


@pytest.mark.usefixtures("mock_jumbo")
async def test_websocket_unknown_entry(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test the websocket command for an unknown entry."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id({"type": "jumbo/restock", "entry_id": "unknown"})
    response = await client.receive_json()

    assert not response["success"]
    assert response["error"]["code"] == "not_found"


@pytest.mark.usefixtures("mock_orders")
async def test_llm_tool(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    freezer: FrozenDateTimeFactory,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the tool that tells what runs out."""
    await _setup_all_orders(hass, mock_config_entry, freezer)
    api = await llm.async_get_api(
        hass, f"{DOMAIN}-{mock_config_entry.entry_id}", LLM_CONTEXT
    )
    tool = next(tool for tool in api.tools if tool.name == "get_running_out")

    result = await tool.async_call(
        hass,
        llm.ToolInput(tool_name="get_running_out", tool_args={}),
        LLM_CONTEXT,
    )

    assert isinstance(result, llm.ToolResult)
    assert result.data == snapshot


async def test_sensor_follows_basket(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_orders: MagicMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that a product put in the basket no longer counts."""
    await _setup_all_orders(hass, mock_config_entry, freezer)
    read = mock_orders.get_order.await_count
    basket = load_fixture("basket.json")
    basket["lines"][2]["sku"] = "771364CAN"
    mock_orders.get_basket.return_value = Basket.from_dict(basket)

    freezer.tick(timedelta(minutes=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    state = hass.states.get(SENSOR)
    assert state is not None
    assert state.state == "1"
    assert mock_orders.get_order.await_count == read
