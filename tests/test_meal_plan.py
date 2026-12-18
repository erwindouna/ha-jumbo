"""Tests for the Jumbo meal plan."""

from collections.abc import Generator
from itertools import count
from typing import Any
from unittest.mock import MagicMock, patch

from aiojumbo import Basket, JumboConnectionError, NewBasketLine, Recipe
from homeassistant.components.calendar import DOMAIN as CALENDAR_DOMAIN
from homeassistant.const import ATTR_CONFIG_ENTRY_ID, ATTR_ENTITY_ID
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.typing import WebSocketGenerator
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import DOMAIN

from . import load_fixture, setup_integration
from .test_llm_api import _async_call_tool
from .test_recipes import RECIPE_SKUS

CALENDAR = "calendar.jumbo_meal_plan"
ENTRY_ID = "01JUMBO0000000000000000000"
STORAGE_KEY = f"{DOMAIN}.{ENTRY_ID}.meal_plan"
RECIPE_URL = "https://www.jumbo.com/recepten/lasagne-met-courgette-en-ricotta-506082"

ALL_DAY = {"start_date": "2026-12-24", "end_date": "2026-12-25"}

pytestmark = pytest.mark.freeze_time("2026-12-18 12:00:00+00:00")


def _meal(meal_id: str, day: str, portions: int | None = 4) -> dict[str, Any]:
    return {
        "id": meal_id,
        "date": day,
        "recipe_id": "506082",
        "title": "Lasagne met courgette en ricotta",
        "url": RECIPE_URL,
        "image": None,
        "portions": portions,
    }


@pytest.fixture(autouse=True)
def mock_ulid() -> Generator[None]:
    """Give planned meals predictable ids."""
    ids = count(1)
    with patch(
        "custom_components.jumbo.meal_plan.ulid_now",
        side_effect=lambda: f"meal{next(ids)}",
    ):
        yield


@pytest.fixture
def stored_meals(hass_storage: dict[str, Any]) -> list[dict[str, Any]]:
    """Store a meal plan before the integration is set up."""
    meals = [
        _meal("old", "2025-12-01"),
        _meal("yesterday", "2026-12-17"),
        _meal("today", "2026-12-18", portions=None),
        _meal("sunday", "2026-12-20"),
        _meal("next_month", "2027-01-20"),
    ]
    hass_storage[STORAGE_KEY] = {
        "version": 1,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": {"meals": meals},
    }
    return meals


async def _call(hass: HomeAssistant, action: str, **data: Any) -> dict[str, Any] | None:
    return await hass.services.async_call(
        DOMAIN,
        action,
        {ATTR_CONFIG_ENTRY_ID: ENTRY_ID, **data},
        blocking=True,
        return_response=True,
    )


async def _meal_ids(hass: HomeAssistant, **data: Any) -> list[str]:
    response = await _call(hass, "get_meal_plan", **data)
    assert response is not None
    return [meal["id"] for meal in response["meals"]]


@pytest.mark.parametrize(
    ("data", "recipe_id"),
    [
        pytest.param({"recipe_id": "506082"}, "506082", id="recipe_id"),
        pytest.param({"url": RECIPE_URL}, "506082", id="url"),
        pytest.param({"query": "lasagne"}, "1001020", id="query"),
    ],
)
async def test_plan_meal(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    hass_storage: dict[str, Any],
    snapshot: SnapshotAssertion,
    data: dict[str, Any],
    recipe_id: str,
) -> None:
    """Test planning a recipe on a day, kept in the store."""
    await setup_integration(hass, mock_config_entry)

    response = await _call(hass, "plan_meal", date="2026-12-24", **data)
    await hass.async_block_till_done()

    mock_jumbo.get_recipe.assert_awaited_once_with(recipe_id, None)
    assert response == snapshot
    assert hass_storage[STORAGE_KEY]["data"] == {"meals": [response]}


async def test_plan_meal_portions(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test planning a recipe for a number of persons."""
    await setup_integration(hass, mock_config_entry)

    response = await _call(
        hass, "plan_meal", date="2026-12-24", recipe_id="506082", portions=6
    )

    mock_jumbo.get_recipe.assert_awaited_once_with("506082", 6)
    assert response is not None
    assert response["portions"] == 6


async def test_plan_meal_errors(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that unknown recipes and errors of Jumbo are translated."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_recipe.return_value = None

    with pytest.raises(ServiceValidationError) as err:
        await _call(hass, "plan_meal", date="2026-12-24", recipe_id="1")
    assert err.value.translation_key == "recipe_not_found"

    mock_jumbo.get_recipe.side_effect = JumboConnectionError
    with pytest.raises(HomeAssistantError) as err:
        await _call(hass, "plan_meal", date="2026-12-24", recipe_id="506082")
    assert err.value.translation_key == "cannot_connect"
    assert await _meal_ids(hass) == []


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
@pytest.mark.parametrize(
    ("data", "meal_ids"),
    [
        pytest.param({}, ["today", "sunday"], id="coming_week"),
        pytest.param(
            {"start_date": "2026-12-17"}, ["yesterday", "today", "sunday"], id="start"
        ),
        pytest.param(
            {"start_date": "2026-12-01", "end_date": "2027-01-31"},
            ["yesterday", "today", "sunday", "next_month"],
            id="range",
        ),
        pytest.param({"end_date": "2026-12-18"}, ["today"], id="end"),
    ],
)
async def test_get_meal_plan(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    data: dict[str, Any],
    meal_ids: list[str],
) -> None:
    """Test reading the plan; meals of more than a year ago are forgotten."""
    await setup_integration(hass, mock_config_entry)

    assert await _meal_ids(hass, **data) == meal_ids


@pytest.mark.usefixtures("mock_jumbo")
async def test_get_meal_plan_invalid_range(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test that the end cannot be before the start."""
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(ServiceValidationError) as err:
        await _call(
            hass, "get_meal_plan", start_date="2026-12-20", end_date="2026-12-19"
        )

    assert err.value.translation_key == "invalid_date_range"


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
@pytest.mark.parametrize(
    ("data", "removed", "stored"),
    [
        pytest.param(
            {"meal_id": "sunday"},
            ["sunday"],
            ["yesterday", "today", "next_month"],
            id="meal_id",
        ),
        pytest.param(
            {"date": "2026-12-18"},
            ["today"],
            ["yesterday", "sunday", "next_month"],
            id="date",
        ),
        pytest.param(
            {"date": "2026-12-19"},
            [],
            ["old", "yesterday", "today", "sunday", "next_month"],
            id="no_meal",
        ),
    ],
)
async def test_unplan_meal(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_storage: dict[str, Any],
    data: dict[str, Any],
    removed: list[str],
    stored: list[str],
) -> None:
    """Test removing meals from the plan; the store is only written on a change."""
    await setup_integration(hass, mock_config_entry)

    response = await _call(hass, "unplan_meal", **data)
    await hass.async_block_till_done()

    assert response is not None
    assert [meal["id"] for meal in response["removed"]] == removed
    assert [meal["id"] for meal in hass_storage[STORAGE_KEY]["data"]["meals"]] == stored


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
async def test_unplan_unknown_meal(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test removing a meal that is not planned."""
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(ServiceValidationError) as err:
        await _call(hass, "unplan_meal", meal_id="unknown")

    assert err.value.translation_key == "meal_not_found"
    assert err.value.translation_placeholders == {"meal": "unknown"}


@pytest.mark.usefixtures("stored_meals")
async def test_add_meal_plan_to_basket(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
) -> None:
    """Test adding the ingredients of the planned meals together."""
    await setup_integration(hass, mock_config_entry)

    response = await _call(hass, "add_meal_plan_to_basket")

    assert [call.args for call in mock_jumbo.get_recipe.await_args_list] == [
        ("506082", None),
        ("506082", 4),
    ]
    # Both meals need the same products: each is added once, with both quantities
    mock_jumbo.add_basket_lines.assert_awaited_once_with(
        [NewBasketLine(sku=sku, quantity=2) for sku in RECIPE_SKUS]
    )
    assert response == snapshot


@pytest.mark.usefixtures("stored_meals")
async def test_add_meal_plan_to_basket_skips(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test skipping products and meals whose recipe no longer exists."""
    basket = load_fixture("basket.json")
    basket["lines"][0]["sku"] = "82080NET"
    mock_jumbo.get_basket.return_value = Basket.from_dict(basket)
    recipe = load_fixture("recipe.json")
    recipe["ingredients"][2]["product"]["availability"]["isAvailable"] = False
    mock_jumbo.get_recipe.side_effect = [None, Recipe.from_dict(recipe)]
    await setup_integration(hass, mock_config_entry)

    response = await _call(
        hass,
        "add_meal_plan_to_basket",
        only_missing=True,
        skip_skus=["418264FLS"],
    )

    mock_jumbo.add_basket_lines.assert_awaited_once_with(
        [
            NewBasketLine(sku=sku, quantity=1)
            for sku in ("302245STK", "711295STK", "630264BKR", "223009ZK")
        ]
    )
    assert response is not None
    assert [meal["id"] for meal in response["recipes_not_found"]] == ["today"]
    assert [product["sku"] for product in response["skipped"]] == [
        "82080NET",
        "418264FLS",
    ]
    assert [product["sku"] for product in response["unavailable"]] == ["723887PAK"]


async def test_add_empty_meal_plan_to_basket(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that nothing is added without planned meals."""
    await setup_integration(hass, mock_config_entry)

    response = await _call(hass, "add_meal_plan_to_basket")

    mock_jumbo.add_basket_lines.assert_not_awaited()
    assert response is not None
    assert response["meals"] == []


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
async def test_calendar(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, snapshot: SnapshotAssertion
) -> None:
    """Test the calendar with the meal of today and the meals of a period."""
    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(CALENDAR) == snapshot(name="state")
    response = await hass.services.async_call(
        CALENDAR_DOMAIN,
        "get_events",
        {
            "start_date_time": "2026-12-17T00:00:00",
            "end_date_time": "2026-12-21T00:00:00",
        },
        target={ATTR_ENTITY_ID: CALENDAR},
        blocking=True,
        return_response=True,
    )
    assert response == snapshot(name="events")


@pytest.mark.usefixtures("mock_jumbo")
async def test_calendar_without_meals(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test that the calendar is off without planned meals."""
    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(CALENDAR).state == "off"


@pytest.mark.parametrize(
    ("period", "summary", "recipe_id"),
    [
        pytest.param(ALL_DAY, "lasagne", "1001020", id="search"),
        pytest.param(
            {
                "start_date_time": "2026-12-24T18:00:00+01:00",
                "end_date_time": "2026-12-24T19:00:00+01:00",
            },
            "506082",
            "506082",
            id="id_at_dinner_time",
        ),
        pytest.param(ALL_DAY, RECIPE_URL, "506082", id="link"),
    ],
)
async def test_calendar_create_event(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    period: dict[str, str],
    summary: str,
    recipe_id: str,
) -> None:
    """Test planning a meal by creating an event in the calendar."""
    await setup_integration(hass, mock_config_entry)

    await hass.services.async_call(
        CALENDAR_DOMAIN,
        "create_event",
        {"summary": summary, **period},
        target={ATTR_ENTITY_ID: CALENDAR},
        blocking=True,
    )

    mock_jumbo.get_recipe.assert_awaited_once_with(recipe_id, None)
    response = await _call(hass, "get_meal_plan")
    assert response is not None
    assert [(meal["date"], meal["title"]) for meal in response["meals"]] == [
        ("2026-12-24", "Lasagne met courgette en ricotta")
    ]


@pytest.mark.usefixtures("mock_jumbo")
async def test_calendar_create_recurring_event(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test that meals cannot repeat."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {
            "type": "calendar/event/create",
            "entity_id": CALENDAR,
            "event": {
                "summary": "lasagne",
                "dtstart": "2026-12-24",
                "dtend": "2026-12-25",
                "rrule": "FREQ=WEEKLY",
            },
        }
    )
    response = await client.receive_json()

    assert not response["success"]
    assert await _meal_ids(hass) == []


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
async def test_calendar_delete_event(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test removing a meal by deleting its event."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "calendar/event/delete", "entity_id": CALENDAR, "uid": "today"}
    )
    response = await client.receive_json()

    assert response["success"]
    assert await _meal_ids(hass) == ["sunday"]
    assert hass.states.get(CALENDAR).attributes["start_time"] == "2026-12-20 00:00:00"


@pytest.mark.usefixtures("stored_meals")
@pytest.mark.parametrize(
    ("summary", "recipe_calls"),
    [
        pytest.param("Lasagne met courgette en ricotta", [], id="moved"),
        pytest.param("no-bake lasagne", [("1001020", 4)], id="other_recipe"),
    ],
)
async def test_calendar_update_event(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    hass_ws_client: WebSocketGenerator,
    summary: str,
    recipe_calls: list[tuple[str, int]],
) -> None:
    """Test moving a meal, or planning another recipe by renaming its event."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {
            "type": "calendar/event/update",
            "entity_id": CALENDAR,
            "uid": "sunday",
            "event": {
                "summary": summary,
                "dtstart": "2026-12-22",
                "dtend": "2026-12-23",
            },
        }
    )
    response = await client.receive_json()

    assert response["success"]
    assert [call.args for call in mock_jumbo.get_recipe.await_args_list] == (
        recipe_calls
    )
    response = await _call(hass, "get_meal_plan")
    assert response is not None
    assert [
        (meal["id"], meal["date"], meal["title"], meal["portions"])
        for meal in response["meals"]
    ] == [
        ("today", "2026-12-18", "Lasagne met courgette en ricotta", None),
        ("sunday", "2026-12-22", "Lasagne met courgette en ricotta", 4),
    ]


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
async def test_calendar_unknown_event(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test changing an event that is not in the plan."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": "calendar/event/delete", "entity_id": CALENDAR, "uid": "unknown"}
    )
    response = await client.receive_json()

    assert not response["success"]
    assert await _meal_ids(hass) == ["today", "sunday"]


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
async def test_ws_meal_plan(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    snapshot: SnapshotAssertion,
) -> None:
    """Test reading the meal plan for the panel."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id({"type": "jumbo/meal_plan", "entry_id": ENTRY_ID})
    response = await client.receive_json()

    assert response["success"]
    assert response["result"] == snapshot


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
async def test_ws_meal_plan_subscribe(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test that the panel is told about every change of the plan."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {
            "type": "jumbo/meal_plan/subscribe",
            "entry_id": ENTRY_ID,
            "start_date": "2026-12-20",
            "end_date": "2026-12-31",
        }
    )
    assert (await client.receive_json())["success"]
    event = (await client.receive_json())["event"]
    assert [meal["id"] for meal in event["meals"]] == ["sunday"]

    await _call(hass, "plan_meal", date="2026-12-24", recipe_id="506082")

    event = (await client.receive_json())["event"]
    assert [meal["id"] for meal in event["meals"]] == ["sunday", "meal1"]


@pytest.mark.usefixtures("mock_jumbo")
@pytest.mark.parametrize(
    ("command", "error"),
    [
        pytest.param(
            {"start_date": "2026-12-20", "end_date": "2026-12-19"},
            "invalid",
            id="invalid_range",
        ),
        pytest.param({"entry_id": "unknown"}, "not_found", id="unknown_entry"),
    ],
)
@pytest.mark.parametrize(
    "command_type", ["jumbo/meal_plan", "jumbo/meal_plan/subscribe"]
)
async def test_ws_meal_plan_errors(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    command_type: str,
    command: dict[str, Any],
    error: str,
) -> None:
    """Test the errors of the meal plan commands."""
    await setup_integration(hass, mock_config_entry)
    client = await hass_ws_client(hass)

    await client.send_json_auto_id(
        {"type": command_type, "entry_id": ENTRY_ID, **command}
    )
    response = await client.receive_json()

    assert not response["success"]
    assert response["error"]["code"] == error


async def test_plan_meal_tool(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
) -> None:
    """Test planning a recipe by voice."""
    await setup_integration(hass, mock_config_entry)

    result = await _async_call_tool(
        hass, "plan_meal", {"recipe": "lasagne", "date": "2026-12-25", "portions": 3}
    )

    mock_jumbo.search_recipes.assert_awaited_once_with("lasagne", limit=1)
    mock_jumbo.get_recipe.assert_awaited_once_with("1001020", 3)
    assert result.data == snapshot


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
async def test_get_meal_plan_tool(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, snapshot: SnapshotAssertion
) -> None:
    """Test reading the meal plan by voice."""
    await setup_integration(hass, mock_config_entry)

    result = await _async_call_tool(hass, "get_meal_plan", {})

    assert result.data == snapshot


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
@pytest.mark.parametrize(
    ("args", "removed"),
    [
        pytest.param({"date": "2026-12-20"}, ["sunday"], id="day"),
        pytest.param(
            {"date": "2026-12-20", "recipe": "LASAGNE"}, ["sunday"], id="by_name"
        ),
        pytest.param({"date": "2026-12-20", "recipe": "pizza"}, [], id="other_name"),
    ],
)
async def test_unplan_meal_tool(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    args: dict[str, str],
    removed: list[str],
) -> None:
    """Test removing meals by voice."""
    await setup_integration(hass, mock_config_entry)

    result = await _async_call_tool(hass, "unplan_meal", args)

    assert [meal["id"] for meal in result.data["removed"]] == removed


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
async def test_add_meal_plan_to_basket_tool(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, snapshot: SnapshotAssertion
) -> None:
    """Test adding this week's meals to the basket by voice."""
    await setup_integration(hass, mock_config_entry)

    result = await _async_call_tool(
        hass,
        "add_meal_plan_to_basket",
        {"start_date": "2026-12-14", "end_date": "2026-12-20"},
    )

    assert result.data == snapshot


@pytest.mark.usefixtures("mock_jumbo", "stored_meals")
async def test_remove_entry(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_storage: dict[str, Any],
) -> None:
    """Test that the meal plan is removed with the entry."""
    await setup_integration(hass, mock_config_entry)

    await hass.config_entries.async_remove(mock_config_entry.entry_id)
    await hass.async_block_till_done()

    assert STORAGE_KEY not in hass_storage
