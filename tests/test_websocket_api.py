"""Tests for the websocket commands of the Jumbo card."""

from dataclasses import replace
from typing import Any
from unittest.mock import MagicMock

from aiojumbo import (
    EarlierBoughtProducts,
    JumboAuthenticationError,
    JumboBasketError,
    JumboConnectionError,
    ProductList,
)
from homeassistant.config_entries import SOURCE_REAUTH
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import WebSocketGenerator
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import DOMAIN

from . import setup_integration

ENTRY_ID = "01JUMBO0000000000000000000"


@pytest.mark.parametrize(
    ("command", "method", "call_args", "call_kwargs"),
    [
        pytest.param(
            {"type": "jumbo/search", "query": "melk"},
            "search",
            ("melk",),
            {"offset": 0, "limit": 24},
            id="search",
        ),
        pytest.param(
            {"type": "jumbo/search", "query": "melk", "offset": 24, "limit": 12},
            "search",
            ("melk",),
            {"offset": 24, "limit": 12},
            id="search_page",
        ),
        pytest.param(
            {"type": "jumbo/suggestions", "query": "mel"},
            "get_search_suggestions",
            ("mel",),
            {},
            id="suggestions",
        ),
        pytest.param(
            {"type": "jumbo/product", "sku": "498518PAK"},
            "get_product",
            ("498518PAK",),
            {},
            id="product",
        ),
        pytest.param(
            {"type": "jumbo/basket/set_quantity", "sku": "305425PAK", "quantity": 12},
            "set_basket_quantity",
            ("305425PAK", 12),
            {},
            id="set_quantity",
        ),
        pytest.param(
            {"type": "jumbo/earlier_bought"},
            "get_earlier_bought_products",
            (),
            {"offset": 0, "limit": 24},
            id="earlier_bought",
        ),
        pytest.param({"type": "jumbo/lists"}, "get_product_lists", (), {}, id="lists"),
        pytest.param(
            {"type": "jumbo/promotions"}, "get_promotions", (), {}, id="promotions"
        ),
        pytest.param(
            {"type": "jumbo/recipe/search", "query": "lasagne"},
            "search_recipes",
            ("lasagne",),
            {"offset": 0, "limit": 24},
            id="recipe_search",
        ),
        pytest.param(
            {"type": "jumbo/recipe", "recipe_id": "506082", "portions": 4},
            "get_recipe",
            ("506082", 4),
            {},
            id="recipe",
        ),
        pytest.param(
            {"type": "jumbo/list", "list_id": "list-1", "offset": 2},
            "get_product_list",
            ("list-1",),
            {"offset": 2, "limit": 24},
            id="list",
        ),
    ],
)
async def test_commands(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    hass_ws_client: WebSocketGenerator,
    snapshot: SnapshotAssertion,
    command: dict[str, Any],
    method: str,
    call_args: tuple[object, ...],
    call_kwargs: dict[str, object],
) -> None:
    """Test the answer of each command."""
    await setup_integration(hass, mock_config_entry)
    getattr(mock_jumbo, method).reset_mock()
    client = await hass_ws_client(hass)

    await client.send_json_auto_id({**command, "entry_id": ENTRY_ID})
    response = await client.receive_json()

    assert response["success"]
    assert response["result"] == snapshot
    getattr(mock_jumbo, method).assert_awaited_once_with(*call_args, **call_kwargs)


@pytest.mark.parametrize(
    ("command", "method", "return_value", "total"),
    [
        pytest.param(
            {"type": "jumbo/earlier_bought"},
            "get_earlier_bought_products",
            EarlierBoughtProducts(),
            0,
            id="earlier_bought",
        ),
        pytest.param(
            {"type": "jumbo/list", "list_id": "list-1"},
            "get_product_list",
            ProductList(id="list-1"),
            0,
            id="list",
        ),
    ],
)
async def test_total_without_count(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    hass_ws_client: WebSocketGenerator,
    command: dict[str, Any],
    method: str,
    return_value: EarlierBoughtProducts | ProductList,
    total: int,
) -> None:
    """Test that the total falls back to the number of products."""
    await setup_integration(hass, mock_config_entry)
    getattr(mock_jumbo, method).return_value = return_value
    client = await hass_ws_client(hass)

    await client.send_json_auto_id({**command, "entry_id": ENTRY_ID})
    response = await client.receive_json()

    assert response["result"]["total"] == total
    assert response["result"]["products"] == []


async def test_product_not_found(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test the details of a product Jumbo does not know."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_product.return_value = None
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/product", "entry_id": ENTRY_ID, "sku": "000000XXX"}
    )
    response = await client.receive_json()

    assert response["error"] == {
        "code": "product_not_found",
        "message": "Product not found",
    }


async def test_basket_subscription(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    hass_ws_client: WebSocketGenerator,
    snapshot: SnapshotAssertion,
) -> None:
    """Test that a subscriber gets the basket at once and on every change."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/basket/subscribe", "entry_id": ENTRY_ID}
    )
    response = await client.receive_json()
    subscription = response["id"]

    assert response["success"]
    event = await client.receive_json()
    assert event["id"] == subscription
    assert event["event"] == snapshot(name="basket")

    await client.send_json_auto_id(
        {
            "type": "jumbo/basket/set_quantity",
            "entry_id": ENTRY_ID,
            "sku": "305425PAK",
            "quantity": 12,
        }
    )
    event = await client.receive_json()
    assert event["id"] == subscription
    assert event["event"] == snapshot(name="changed_basket")
    response = await client.receive_json()
    assert response["result"] == event["event"]
    assert hass.states.get("sensor.jumbo_basket_total").state == "58.20"

    await client.send_json_auto_id(
        {"type": "unsubscribe_events", "subscription": subscription}
    )
    response = await client.receive_json()
    assert response["success"]

    await client.send_json_auto_id(
        {
            "type": "jumbo/basket/set_quantity",
            "entry_id": ENTRY_ID,
            "sku": "305425PAK",
            "quantity": 0,
        }
    )
    response = await client.receive_json()
    assert response["type"] == "result"


@pytest.mark.usefixtures("mock_jumbo")
async def test_orders_subscription(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    snapshot: SnapshotAssertion,
) -> None:
    """Test that a subscriber gets the orders at once and on every update."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/orders/subscribe", "entry_id": ENTRY_ID}
    )
    response = await client.receive_json()
    subscription = response["id"]

    assert response["success"]
    event = await client.receive_json()
    assert event["id"] == subscription
    assert event["event"] == snapshot

    coordinator = mock_config_entry.runtime_data.orders
    coordinator.async_set_updated_data(
        replace(coordinator.data, orders=(), next_order=None, eta=None)
    )
    event = await client.receive_json()
    assert event["id"] == subscription
    assert event["event"] == {"orders": []}


@pytest.mark.usefixtures("mock_jumbo")
async def test_orders_subscription_unknown_entry(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test that subscribing to the orders of an unknown entry fails."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/orders/subscribe", "entry_id": "unknown"}
    )
    response = await client.receive_json()

    assert response["error"]["code"] == "not_found"


@pytest.mark.parametrize(
    ("side_effect", "code", "message", "reauth_sources"),
    [
        pytest.param(
            JumboAuthenticationError,
            "auth_failed",
            "Jumbo no longer accepts the login",
            [SOURCE_REAUTH],
            id="authentication",
        ),
        pytest.param(
            JumboConnectionError,
            "unavailable",
            "Jumbo is not reachable",
            [],
            id="connection",
        ),
        pytest.param(
            JumboBasketError("INVALID_INPUT", "Quantity too high"),
            "invalid",
            "INVALID_INPUT: Quantity too high",
            [],
            id="refused",
        ),
    ],
)
async def test_errors(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    hass_ws_client: WebSocketGenerator,
    side_effect: type[Exception] | Exception,
    code: str,
    message: str,
    reauth_sources: list[str],
) -> None:
    """Test the errors of Jumbo."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.set_basket_quantity.side_effect = side_effect
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {
            "type": "jumbo/basket/set_quantity",
            "entry_id": ENTRY_ID,
            "sku": "305425PAK",
            "quantity": 99,
        }
    )
    response = await client.receive_json()
    await hass.async_block_till_done()

    assert not response["success"]
    assert response["error"] == {"code": code, "message": message}
    flows = hass.config_entries.flow.async_progress_by_handler(DOMAIN)
    assert [flow["context"]["source"] for flow in flows] == reauth_sources


@pytest.mark.parametrize(
    "command",
    [
        pytest.param({"type": "jumbo/lists"}, id="command"),
        pytest.param({"type": "jumbo/basket/subscribe"}, id="subscription"),
    ],
)
@pytest.mark.usefixtures("mock_jumbo")
async def test_unknown_entry(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    command: dict[str, str],
) -> None:
    """Test a command for a config entry that does not exist."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id({**command, "entry_id": "unknown"})
    response = await client.receive_json()

    assert response["error"]["code"] == "not_found"


@pytest.mark.usefixtures("mock_jumbo")
async def test_entry_not_loaded(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test a command for a config entry that is not loaded."""
    await setup_integration(hass, mock_config_entry)
    await hass.config_entries.async_unload(mock_config_entry.entry_id)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id({"type": "jumbo/lists", "entry_id": ENTRY_ID})
    response = await client.receive_json()

    assert response["error"]["code"] == "unavailable"


async def test_recipe_not_found(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test asking for a recipe that does not exist."""
    mock_jumbo.get_recipe.return_value = None
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "jumbo/recipe", "entry_id": ENTRY_ID, "recipe_id": "1"}
    )
    response = await client.receive_json()

    assert response["error"]["code"] == "recipe_not_found"
    mock_jumbo.get_recipe.assert_awaited_once_with("1", None)
