"""Tests for the blueprints of the Jumbo integration."""

import asyncio
from collections.abc import AsyncGenerator
from datetime import timedelta
from pathlib import Path
from typing import Any
from unittest.mock import MagicMock, patch

from freezegun.api import FrozenDateTimeFactory
from homeassistant.components import automation
from homeassistant.components.blueprint import models
from homeassistant.components.blueprint.models import Blueprint, BlueprintInputs
from homeassistant.components.blueprint.schemas import BLUEPRINT_SCHEMA
from homeassistant.const import (
    ATTR_ENTITY_ID,
    ENTITY_MATCH_ALL,
    SERVICE_TURN_OFF,
    STATE_OFF,
    STATE_ON,
)
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.setup import async_setup_component
from homeassistant.util import yaml as yaml_util
from homeassistant.util.yaml import load_yaml_dict
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from . import setup_integration

BLUEPRINTS = Path(__file__).parents[1] / "blueprints" / "automation"
ORDER_CHANGE_REMINDER = "jumbo/order_change_reminder.yaml"
CUTOFF_SENSOR = "sensor.jumbo_order_changeable_until"
EDITABLE_SENSOR = "binary_sensor.jumbo_order_changeable"
TAG_ID = "coffee-jar"


@pytest.fixture(autouse=True)
def load_blueprints_from_repository() -> None:
    """Load the blueprints from this repository instead of the configuration."""

    @callback
    def load_blueprint(self: models.DomainBlueprints, path: str) -> models.Blueprint:
        return models.Blueprint(
            yaml_util.load_yaml(BLUEPRINTS / path),
            expected_domain=self.domain,
            path=path,
            schema=automation.config.AUTOMATION_BLUEPRINT_SCHEMA,
        )

    with patch.object(models.DomainBlueprints, "_load_blueprint", load_blueprint):
        yield


@pytest.fixture(autouse=True)
async def turn_off_automations(hass: HomeAssistant) -> AsyncGenerator[None]:
    """Turn off the automations so the time listener of their trigger stops."""
    yield
    await hass.services.async_call(
        automation.DOMAIN,
        SERVICE_TURN_OFF,
        {ATTR_ENTITY_ID: ENTITY_MATCH_ALL},
        blocking=True,
    )


async def _setup_order_change_reminder(hass: HomeAssistant) -> list[ServiceCall]:
    calls = async_mock_service(hass, "test", "notify")
    assert await async_setup_component(
        hass,
        automation.DOMAIN,
        {
            automation.DOMAIN: {
                "use_blueprint": {
                    "path": ORDER_CHANGE_REMINDER,
                    "input": {
                        "cutoff_sensor": CUTOFF_SENSOR,
                        "editable_sensor": EDITABLE_SENSOR,
                        "hours_before": 2,
                        "actions": [
                            {
                                "action": "test.notify",
                                "data": {"message": "{{ cutoff_time }}"},
                            }
                        ],
                    },
                }
            }
        },
    )
    await hass.async_block_till_done()
    return calls


@pytest.mark.freeze_time("2026-12-19 19:59:00+00:00")
async def test_order_change_reminder(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    """Test that the reminder runs the actions the set time before the cutoff."""
    hass.states.async_set(CUTOFF_SENSOR, "2026-12-19T22:00:00+00:00")
    hass.states.async_set(EDITABLE_SENSOR, STATE_ON)
    calls = await _setup_order_change_reminder(hass)

    assert calls == []

    freezer.tick(timedelta(minutes=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert [call.data["message"] for call in calls] == ["14:00"]


@pytest.mark.freeze_time("2026-12-19 19:59:00+00:00")
async def test_order_change_reminder_order_not_changeable(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory
) -> None:
    """Test that there is no reminder for an order that cannot be changed."""
    hass.states.async_set(CUTOFF_SENSOR, "2026-12-19T22:00:00+00:00")
    hass.states.async_set(EDITABLE_SENSOR, STATE_OFF)
    calls = await _setup_order_change_reminder(hass)

    freezer.tick(timedelta(minutes=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert calls == []


def _notify_as_service(node: Any) -> Any:
    """Turn the mobile_app notify device actions into calls of test.notify.

    The companion app cannot be set up in these tests; the notification content is
    what matters.
    """
    if isinstance(node, list):
        return [_notify_as_service(item) for item in node]
    if isinstance(node, dict):
        if node.get("domain") == "mobile_app":
            fields = ("title", "message", "data")
            return {
                "action": "test.notify",
                "data": {key: node[key] for key in fields if key in node},
            }
        return {key: _notify_as_service(value) for key, value in node.items()}
    return node


class Notifications:
    """The calls of test.notify, to wait for while an automation run waits for Undo."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Register test.notify."""
        self.calls: list[ServiceCall] = []
        self._new = asyncio.Event()
        hass.services.async_register("test", "notify", self._notify)

    async def _notify(self, call: ServiceCall) -> None:
        self.calls.append(call)
        self._new.set()

    async def wait_for(self, count: int) -> list[dict[str, Any]]:
        """Wait until there are count notifications and return their data."""
        while len(self.calls) < count:
            self._new.clear()
            await asyncio.wait_for(self._new.wait(), 5)
        return [call.data for call in self.calls]


async def _setup_scan_automation(
    hass: HomeAssistant, entry: MockConfigEntry, product: str
) -> Notifications:
    """Set up the integration and an automation from the scan blueprint."""
    await setup_integration(hass, entry)
    notifications = Notifications(hass)
    blueprint = Blueprint(
        load_yaml_dict(BLUEPRINTS / "jumbo" / "scan_tag_add_product.yaml"),
        expected_domain="automation",
        schema=BLUEPRINT_SCHEMA,
    )
    inputs = BlueprintInputs(
        blueprint,
        {
            "use_blueprint": {
                "path": "jumbo/scan_tag_add_product.yaml",
                "input": {
                    "jumbo_account": entry.entry_id,
                    "tag": TAG_ID,
                    "product": product,
                    "notify_device": "phone",
                },
            }
        },
    )
    inputs.validate()
    config = _notify_as_service(inputs.async_substitute())
    assert await async_setup_component(hass, "automation", {"automation": config})
    await hass.async_block_till_done()
    return notifications


def _scan(hass: HomeAssistant) -> None:
    hass.bus.async_fire("tag_scanned", {"tag_id": TAG_ID, "device_id": None})


@pytest.mark.parametrize(
    ("product", "lookup", "lookup_args"),
    [
        pytest.param(" 8718452066810 ", "find_product", ("8718452066810",), id="ean13"),
        pytest.param("87654321", "find_product", ("87654321",), id="ean8"),
        pytest.param("305425PAK", "get_products", (["305425PAK"],), id="sku"),
    ],
)
async def test_scan_adds_product(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    product: str,
    lookup: str,
    lookup_args: tuple[object, ...],
) -> None:
    """Test that scanning the tag adds the product by barcode or SKU and notifies."""
    mock_jumbo.get_products.return_value = [mock_jumbo.find_product.return_value]
    notifications = await _setup_scan_automation(hass, mock_config_entry, product)
    # The shopping list looks up the titles of its products during setup
    getattr(mock_jumbo, lookup).reset_mock()

    _scan(hass)
    [notification] = await notifications.wait_for(1)

    getattr(mock_jumbo, lookup).assert_awaited_once_with(*lookup_args)
    mock_jumbo.update_basket_line.assert_awaited_once_with("line-1", 3)
    assert notification["title"] == "Added to your Jumbo basket"
    assert notification["message"] == (
        "1x Jumbo Houdbare Halfvolle Melk Voordeelverpakking 6 x 1 L (12 in basket)"
    )
    assert notification["data"]["image"] == "https://example.com/305425PAK.png"
    assert notification["data"]["actions"][0]["title"] == "Undo"


async def test_scan_undo(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that the Undo button of the notification takes the product off again."""
    notifications = await _setup_scan_automation(
        hass, mock_config_entry, "8718452066810"
    )
    _scan(hass)
    [notification] = await notifications.wait_for(1)

    hass.bus.async_fire(
        "mobile_app_notification_action",
        {"action": notification["data"]["actions"][0]["action"]},
    )
    _, undone = await notifications.wait_for(2)

    mock_jumbo.set_basket_quantity.assert_awaited_once_with("305425PAK", 11)
    assert undone["data"]["tag"] == notification["data"]["tag"]
    assert undone["message"] == (
        "Jumbo Houdbare Halfvolle Melk Voordeelverpakking 6 x 1 L"
        " is off your basket again."
    )


async def test_scan_undo_expires(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that the Undo button stops working after the undo window."""
    notifications = await _setup_scan_automation(
        hass, mock_config_entry, "8718452066810"
    )
    _scan(hass)
    [notification] = await notifications.wait_for(1)

    freezer.tick(timedelta(minutes=11))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    hass.bus.async_fire(
        "mobile_app_notification_action",
        {"action": notification["data"]["actions"][0]["action"]},
    )
    await hass.async_block_till_done()

    mock_jumbo.set_basket_quantity.assert_not_awaited()
    assert len(notifications.calls) == 1


async def test_scan_unknown_product(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test the notification when Jumbo does not know the product."""
    mock_jumbo.find_product.return_value = None
    notifications = await _setup_scan_automation(
        hass, mock_config_entry, "0000000000000"
    )

    _scan(hass)
    [notification] = await notifications.wait_for(1)
    await hass.async_block_till_done()

    mock_jumbo.update_basket_line.assert_not_awaited()
    mock_jumbo.add_to_basket.assert_not_awaited()
    assert notification["message"] == "Could not add 0000000000000 to your basket."
    assert len(notifications.calls) == 1


PRICE_ALERT = "event.jumbo_price_alert"
PRICE_ALERT_ATTRIBUTES = {
    "sku": "305425PAK",
    "title": "Halfvolle melk",
    "image": None,
    "old_price": 4.85,
    "new_price": 3.99,
    "regular_price": 4.85,
    "on_promotion": True,
    "promotion": None,
    "watched": True,
}


async def _setup_price_alert(hass: HomeAssistant) -> list[ServiceCall]:
    hass.states.async_set(PRICE_ALERT, "2026-12-18T12:00:00.000+00:00")
    calls = async_mock_service(hass, "test", "notify")
    assert await async_setup_component(
        hass,
        automation.DOMAIN,
        {
            automation.DOMAIN: {
                "use_blueprint": {
                    "path": "jumbo/price_alert_notification.yaml",
                    "input": {
                        "price_alert": PRICE_ALERT,
                        "actions": [
                            {
                                "action": "test.notify",
                                "data": {"message": "{{ message }}"},
                            }
                        ],
                    },
                }
            }
        },
    )
    await hass.async_block_till_done()
    return calls


@pytest.mark.parametrize(
    ("attributes", "message"),
    [
        pytest.param(
            {"event_type": "price_drop"},
            "Halfvolle melk is cheaper: € 3.99 instead of € 4.85.",
            id="price_drop",
        ),
        pytest.param(
            {"event_type": "promotion_started", "promotion": "1+1 gratis"},
            "Halfvolle melk is in a promotion: 1+1 gratis, now € 3.99.",
            id="promotion_started",
        ),
        pytest.param(
            {"event_type": "lowest_in_30_days"},
            "Halfvolle melk costs € 3.99, the lowest in 30 days (was € 4.85).",
            id="lowest_in_30_days",
        ),
        pytest.param(
            {
                "event_type": "favourite_on_offer",
                "promotion": "2e halve prijs",
                "watched": False,
                "favourite": True,
            },
            "Halfvolle melk, one of your favourites, is on offer: 2e halve prijs, "
            "now € 3.99.",
            id="favourite_on_offer",
        ),
    ],
)
async def test_price_alert_notification(
    hass: HomeAssistant, attributes: dict[str, Any], message: str
) -> None:
    """Test the notification of a price alert of a watched product."""
    calls = await _setup_price_alert(hass)

    hass.states.async_set(
        PRICE_ALERT,
        "2026-12-18T13:00:00.000+00:00",
        {**PRICE_ALERT_ATTRIBUTES, **attributes},
    )
    await hass.async_block_till_done()

    assert [call.data["message"] for call in calls] == [message]


async def test_price_alert_notification_not_watched(hass: HomeAssistant) -> None:
    """Test that by default there is no notification for products not watched."""
    calls = await _setup_price_alert(hass)

    hass.states.async_set(
        PRICE_ALERT,
        "2026-12-18T13:00:00.000+00:00",
        {**PRICE_ALERT_ATTRIBUTES, "event_type": "price_drop", "watched": False},
    )
    await hass.async_block_till_done()

    assert calls == []


async def test_price_alert_notification_favourite_promotion(
    hass: HomeAssistant,
) -> None:
    """Test that a favourite in a new promotion is only told as on offer."""
    calls = await _setup_price_alert(hass)

    hass.states.async_set(
        PRICE_ALERT,
        "2026-12-18T13:00:00.000+00:00",
        {
            **PRICE_ALERT_ATTRIBUTES,
            "event_type": "promotion_started",
            "favourite": True,
        },
    )
    await hass.async_block_till_done()

    assert calls == []


SWAP_EVENT = "event.jumbo_basket_availability"
UNAVAILABLE_ATTRIBUTES = {
    "event_type": "unavailable",
    "sku": "305425PAK",
    "title": "Houdbare melk",
    "image": "https://example.com/305425PAK.png",
    "quantity": 2,
    "alternatives": [
        {
            "sku": "751918PAK",
            "title": "Halfvolle Melk 1 L",
            "image": None,
            "price": 0.75,
        },
        {
            "sku": "753536PAK",
            "title": "Halfvolle Melk 1,5 L",
            "image": None,
            "price": None,
        },
    ],
}


async def _setup_swap_automation(
    hass: HomeAssistant, entry: MockConfigEntry
) -> Notifications:
    """Set up the integration and an automation from the swap blueprint."""
    await setup_integration(hass, entry)
    notifications = Notifications(hass)
    blueprint = Blueprint(
        load_yaml_dict(BLUEPRINTS / "jumbo" / "swap_unavailable_product.yaml"),
        expected_domain="automation",
        schema=BLUEPRINT_SCHEMA,
    )
    inputs = BlueprintInputs(
        blueprint,
        {
            "use_blueprint": {
                "path": "jumbo/swap_unavailable_product.yaml",
                "input": {
                    "jumbo_account": entry.entry_id,
                    "basket_availability": SWAP_EVENT,
                    "notify_device": "phone",
                },
            }
        },
    )
    inputs.validate()
    config = _notify_as_service(inputs.async_substitute())
    assert await async_setup_component(hass, "automation", {"automation": config})
    await hass.async_block_till_done()
    return notifications


async def test_swap_unavailable_product(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that a button of the notification swaps in that alternative."""
    notifications = await _setup_swap_automation(hass, mock_config_entry)

    hass.states.async_set(
        SWAP_EVENT, "2026-12-18T13:00:00.000+00:00", UNAVAILABLE_ATTRIBUTES
    )
    [notification] = await notifications.wait_for(1)

    assert notification["message"] == (
        "Houdbare melk in your basket is not available. Swap it for:"
    )
    assert [button["title"] for button in notification["data"]["actions"]] == [
        "Halfvolle Melk 1 L (€ 0.75)",
        "Halfvolle Melk 1,5 L",
    ]

    hass.bus.async_fire(
        "mobile_app_notification_action",
        {"action": notification["data"]["actions"][1]["action"]},
    )
    _, swapped = await notifications.wait_for(2)

    mock_jumbo.swap_basket_line.assert_awaited_once_with("line-1", "753536PAK", 2)
    assert swapped["message"] == ("Swapped Houdbare melk for Halfvolle Melk 1,5 L.")


@pytest.mark.usefixtures("mock_jumbo")
async def test_swap_unavailable_product_without_alternatives(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test the notifications without alternatives and when available again."""
    notifications = await _setup_swap_automation(hass, mock_config_entry)

    hass.states.async_set(
        SWAP_EVENT,
        "2026-12-18T13:00:00.000+00:00",
        {**UNAVAILABLE_ATTRIBUTES, "event_type": "available_again", "alternatives": []},
    )
    await hass.async_block_till_done()
    assert notifications.calls == []

    hass.states.async_set(
        SWAP_EVENT,
        "2026-12-18T14:00:00.000+00:00",
        {**UNAVAILABLE_ATTRIBUTES, "alternatives": []},
    )
    [notification] = await notifications.wait_for(1)

    assert notification["message"] == (
        "Houdbare melk in your basket is not available, and Jumbo has no alternative."
    )
