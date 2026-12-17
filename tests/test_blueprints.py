"""Tests for the blueprints of the Jumbo integration."""

from collections.abc import AsyncGenerator
from datetime import timedelta
from pathlib import Path
from unittest.mock import patch

from freezegun.api import FrozenDateTimeFactory
from homeassistant.components import automation
from homeassistant.components.blueprint import models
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
import pytest
from pytest_homeassistant_custom_component.common import (
    async_fire_time_changed,
    async_mock_service,
)

BLUEPRINTS = Path(__file__).parents[1] / "blueprints" / "automation"
ORDER_CHANGE_REMINDER = "jumbo/order_change_reminder.yaml"
CUTOFF_SENSOR = "sensor.jumbo_order_changeable_until"
EDITABLE_SENSOR = "binary_sensor.jumbo_order_changeable"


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
