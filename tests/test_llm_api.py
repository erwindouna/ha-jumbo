"""Tests for the tools Jumbo offers to conversation agents."""

from typing import Any
from unittest.mock import MagicMock

from aiojumbo import JumboConnectionError, OrderPage, OrderStatusCategory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import llm
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from syrupy.assertion import SnapshotAssertion

from . import setup_integration

API_ID = "jumbo-01JUMBO0000000000000000000"
LLM_CONTEXT = llm.LLMContext(
    platform="test",
    context=None,
    language="nl",
    assistant="conversation",
    device_id=None,
)


async def _async_call_tool(
    hass: HomeAssistant, name: str, args: dict[str, Any]
) -> llm.ToolResult:
    # APIInstance.async_call_tool needs the conversation integration and its intents
    api = await llm.async_get_api(hass, API_ID, LLM_CONTEXT)
    tool = next(tool for tool in api.tools if tool.name == name)
    result = await tool.async_call(
        hass, llm.ToolInput(tool_name=name, tool_args=args), LLM_CONTEXT
    )
    assert isinstance(result, llm.ToolResult)
    return result


@pytest.mark.usefixtures("mock_jumbo")
@pytest.mark.freeze_time("2026-12-18 12:00:00+00:00")
async def test_api(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    snapshot: SnapshotAssertion,
) -> None:
    """Test that each account offers its tools while it is loaded."""
    await setup_integration(hass, mock_config_entry)

    api = await llm.async_get_api(hass, API_ID, LLM_CONTEXT)

    assert api.api.name == "Jumbo"
    assert api.api_prompt == snapshot
    assert [(tool.name, tool.annotations.read_only) for tool in api.tools] == [
        ("search_products", True),
        ("get_basket", True),
        ("add_product", False),
        ("remove_product", False),
        ("get_next_delivery", True),
        ("get_previously_bought", True),
        ("get_running_out", True),
        ("add_recipe_to_basket", False),
        ("plan_meal", False),
        ("get_meal_plan", True),
        ("unplan_meal", False),
        ("add_meal_plan_to_basket", False),
    ]

    await hass.config_entries.async_unload(mock_config_entry.entry_id)

    assert API_ID not in [api.id for api in llm.async_get_apis(hass)]


@pytest.mark.parametrize(
    ("name", "args"),
    [
        pytest.param(
            "search_products", {"query": "melk", "limit": 2}, id="search_products"
        ),
        pytest.param("get_basket", {}, id="get_basket"),
        pytest.param("get_next_delivery", {}, id="get_next_delivery"),
        pytest.param("get_previously_bought", {}, id="get_previously_bought"),
        pytest.param(
            "get_previously_bought",
            {"name": "brood", "limit": 1},
            id="get_previously_bought_by_name",
        ),
    ],
)
@pytest.mark.usefixtures("mock_jumbo")
async def test_read_tools(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    snapshot: SnapshotAssertion,
    name: str,
    args: dict[str, Any],
) -> None:
    """Test the tools that only read."""
    await hass.config.async_set_time_zone("Europe/Amsterdam")
    await setup_integration(hass, mock_config_entry)

    result = await _async_call_tool(hass, name, args)

    assert not result.error
    assert result.data == snapshot


async def test_no_next_delivery(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
) -> None:
    """Test the next delivery when no order is coming."""
    orders.update(dict.fromkeys(OrderStatusCategory, OrderPage()))
    await setup_integration(hass, mock_config_entry)

    result = await _async_call_tool(hass, "get_next_delivery", {})

    assert result.data == {"next_order": None}


async def test_next_delivery_not_on_its_way(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
) -> None:
    """Test the next delivery before it is on its way, without an expected arrival."""
    orders[OrderStatusCategory.PROCESSING] = OrderPage()
    await setup_integration(hass, mock_config_entry)

    result = await _async_call_tool(hass, "get_next_delivery", {})

    assert result.data["next_order"]["status"] == "open"
    assert result.data["next_order"]["expected_arrival_start"] is None
    mock_jumbo.get_order_eta.assert_not_awaited()


@pytest.mark.parametrize(
    ("args", "change", "change_args"),
    [
        pytest.param(
            {"name": "volkoren brood"},
            "update_basket_line",
            ("line-2", 2),
            id="previously_bought",
        ),
        pytest.param(
            {"name": "halfvolle melk 2 l", "quantity": 2},
            "update_basket_line",
            ("line-1", 4),
            id="searched",
        ),
        pytest.param(
            {"name": "771364CAN"}, "add_to_basket", ("771364CAN", 1), id="sku"
        ),
    ],
)
async def test_add_product(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
    args: dict[str, Any],
    change: str,
    change_args: tuple[object, ...],
) -> None:
    """Test adding a product and what is told back."""
    await setup_integration(hass, mock_config_entry)

    result = await _async_call_tool(hass, "add_product", args)

    assert result.data == snapshot
    getattr(mock_jumbo, change).assert_awaited_once_with(*change_args)


@pytest.mark.parametrize(
    ("args", "sku", "quantity"),
    [
        pytest.param({"name": "verse halfvolle melk"}, "498518PAK", 0, id="by_title"),
        pytest.param({"name": "houdbare", "quantity": 1}, "305425PAK", 1, id="some"),
        pytest.param({"name": "houdbare", "quantity": 5}, "305425PAK", 0, id="more"),
        pytest.param({"name": "000000XXX"}, "000000XXX", 0, id="by_sku"),
    ],
)
async def test_remove_product(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
    args: dict[str, Any],
    sku: str,
    quantity: int,
) -> None:
    """Test removing a product, or some of it, from the basket."""
    await setup_integration(hass, mock_config_entry)

    result = await _async_call_tool(hass, "remove_product", args)

    assert result.data == snapshot
    mock_jumbo.set_basket_quantity.assert_awaited_once_with(sku, quantity)


async def test_remove_product_more_than_one(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
) -> None:
    """Test that a name that matches more products removes nothing."""
    await setup_integration(hass, mock_config_entry)

    result = await _async_call_tool(hass, "remove_product", {"name": "halfvolle melk"})

    assert result.data["error"] == "more_than_one_product"
    assert [product["sku"] for product in result.data["products"]] == [
        "305425PAK",
        "498518PAK",
    ]
    mock_jumbo.set_basket_quantity.assert_not_awaited()


async def test_remove_product_not_in_basket(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
) -> None:
    """Test removing a product that is not in the basket."""
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(ServiceValidationError) as err:
        await _async_call_tool(hass, "remove_product", {"name": "eenhoorn"})

    assert err.value.translation_key == "product_not_in_basket"
    mock_jumbo.set_basket_quantity.assert_not_awaited()


async def test_connection_error(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
) -> None:
    """Test that a tool reports that Jumbo cannot be reached."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.search.side_effect = JumboConnectionError

    with pytest.raises(HomeAssistantError) as err:
        await _async_call_tool(hass, "search_products", {"query": "melk"})

    assert err.value.translation_key == "cannot_connect"
