"""Tests for adding the ingredients of Jumbo recipes to the basket."""

from typing import Any
from unittest.mock import MagicMock

from aiojumbo import (
    Basket,
    JumboConnectionError,
    NewBasketLine,
    Recipe,
    RecipeSearch,
)
from homeassistant.const import ATTR_CONFIG_ENTRY_ID
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import DOMAIN

from . import load_fixture, setup_integration
from .test_llm_api import _async_call_tool

RECIPE_SKUS = [
    "82080NET",
    "418264FLS",
    "723887PAK",
    "302245STK",
    "711295STK",
    "630264BKR",
    "223009ZK",
]


async def _add_recipe(
    hass: HomeAssistant, entry: MockConfigEntry, **data: Any
) -> dict[str, Any]:
    response = await hass.services.async_call(
        DOMAIN,
        "add_recipe_to_basket",
        {ATTR_CONFIG_ENTRY_ID: entry.entry_id, **data},
        blocking=True,
        return_response=True,
    )
    assert response is not None
    return response


@pytest.mark.usefixtures("mock_jumbo")
async def test_search_recipes(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, snapshot: SnapshotAssertion
) -> None:
    """Test searching recipes."""
    await setup_integration(hass, mock_config_entry)

    response = await hass.services.async_call(
        DOMAIN,
        "search_recipes",
        {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, "query": "lasagne"},
        blocking=True,
        return_response=True,
    )

    assert response == snapshot


@pytest.mark.parametrize(
    ("data", "recipe_id"),
    [
        pytest.param({"recipe_id": "506082"}, "506082", id="recipe_id"),
        pytest.param(
            {"url": "https://www.jumbo.com/recepten/lasagne-met-courgette-506082/"},
            "506082",
            id="url",
        ),
        pytest.param({"query": "lasagne"}, "1001020", id="query"),
    ],
)
async def test_add_recipe_to_basket(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
    data: dict[str, Any],
    recipe_id: str,
) -> None:
    """Test adding the products of a recipe to the basket."""
    await setup_integration(hass, mock_config_entry)

    response = await _add_recipe(hass, mock_config_entry, portions=4, **data)

    mock_jumbo.get_recipe.assert_awaited_once_with(recipe_id, 4)
    mock_jumbo.add_basket_lines.assert_awaited_once_with(
        [NewBasketLine(sku=sku, quantity=1) for sku in RECIPE_SKUS]
    )
    assert response == snapshot


async def test_add_recipe_skips_products(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test skipping products in the basket, chosen ones and unavailable ones."""
    basket = load_fixture("basket.json")
    basket["lines"][0]["sku"] = "82080NET"
    mock_jumbo.get_basket.return_value = Basket.from_dict(basket)
    recipe = load_fixture("recipe.json")
    recipe["ingredients"][2]["product"]["availability"]["isAvailable"] = False
    # The same product for two ingredients is added once, with both quantities
    recipe["ingredients"][4]["product"] = recipe["ingredients"][3]["product"]
    mock_jumbo.get_recipe.return_value = Recipe.from_dict(recipe)
    await setup_integration(hass, mock_config_entry)

    response = await _add_recipe(
        hass,
        mock_config_entry,
        recipe_id="506082",
        only_missing=True,
        skip_skus=["418264FLS"],
    )

    mock_jumbo.add_basket_lines.assert_awaited_once_with(
        [
            NewBasketLine(sku="302245STK", quantity=2),
            NewBasketLine(sku="630264BKR", quantity=1),
            NewBasketLine(sku="223009ZK", quantity=1),
        ]
    )
    assert [product["sku"] for product in response["skipped"]] == [
        "82080NET",
        "418264FLS",
    ]
    assert [product["sku"] for product in response["unavailable"]] == ["723887PAK"]
    assert response["without_product"] == ["ovenschaal (20 x 30 cm)"]


async def test_add_recipe_nothing_to_add(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test a recipe whose products are all skipped."""
    await setup_integration(hass, mock_config_entry)

    response = await _add_recipe(
        hass, mock_config_entry, recipe_id="506082", skip_skus=RECIPE_SKUS
    )

    mock_jumbo.add_basket_lines.assert_not_awaited()
    assert response["added"] == []


@pytest.mark.parametrize(
    ("data", "recipe"),
    [
        pytest.param(
            {"url": "https://www.jumbo.com/recepten/"},
            "https://www.jumbo.com/recepten/",
            id="url_without_id",
        ),
        pytest.param({"query": "eenhoorn"}, "eenhoorn", id="no_search_result"),
        pytest.param({"recipe_id": "1"}, "1", id="unknown_id"),
    ],
)
async def test_add_recipe_not_found(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    data: dict[str, Any],
    recipe: str,
) -> None:
    """Test adding a recipe that cannot be found."""
    mock_jumbo.search_recipes.return_value = RecipeSearch(count=0)
    mock_jumbo.get_recipe.return_value = None
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(ServiceValidationError) as err:
        await _add_recipe(hass, mock_config_entry, **data)

    assert err.value.translation_key == "recipe_not_found"
    assert err.value.translation_placeholders == {"recipe": recipe}
    mock_jumbo.add_basket_lines.assert_not_awaited()


async def test_add_recipe_connection_error(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that errors of Jumbo are translated."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_recipe.side_effect = JumboConnectionError

    with pytest.raises(HomeAssistantError) as err:
        await _add_recipe(hass, mock_config_entry, recipe_id="506082")

    assert err.value.translation_key == "cannot_connect"


async def test_add_recipe_tool(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the voice tool that adds the ingredients of a recipe."""
    await setup_integration(hass, mock_config_entry)

    result = await _async_call_tool(
        hass, "add_recipe_to_basket", {"recipe": "lasagne", "portions": 2}
    )

    mock_jumbo.search_recipes.assert_awaited_once_with("lasagne", limit=1)
    mock_jumbo.get_recipe.assert_awaited_once_with("1001020", 2)
    assert result.data == snapshot
