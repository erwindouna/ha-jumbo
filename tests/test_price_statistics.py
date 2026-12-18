"""Tests for the price statistics of Jumbo."""

from datetime import datetime, timedelta
from functools import partial

from homeassistant.components.recorder.statistics import (
    get_metadata,
    statistics_during_period,
)
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.components.recorder.common import (
    async_wait_recording_done,
)
from pytest_homeassistant_custom_component.typing import RecorderInstanceGenerator

from . import setup_integration

NOW = datetime(2026, 12, 18, 12, 0, tzinfo=dt_util.UTC)

pytestmark = pytest.mark.freeze_time("2026-12-18 12:00:00+00:00")


@pytest.fixture(autouse=True)
def mock_recorder_before_hass(
    async_setup_recorder_instance: RecorderInstanceGenerator,
) -> None:
    """Set up the recorder before Home Assistant."""


@pytest.mark.usefixtures("recorder_mock", "mock_prices")
async def test_statistics(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test that every poll imports the price of each product as a statistic."""
    await setup_integration(hass, mock_config_entry)
    await async_wait_recording_done(hass)

    stats = await hass.async_add_executor_job(
        statistics_during_period,
        hass,
        NOW - timedelta(hours=1),
        None,
        {"jumbo:price_305425pak", "jumbo:price_498518pak"},
        "hour",
        None,
        {"mean", "min", "max"},
    )
    assert [
        (row["mean"], row["min"], row["max"]) for row in stats["jumbo:price_498518pak"]
    ] == [(0.99, 0.99, 0.99)]
    assert stats["jumbo:price_305425pak"][0]["mean"] == 4.85
    metadata = await hass.async_add_executor_job(
        partial(get_metadata, hass, statistic_ids={"jumbo:price_305425pak"})
    )
    assert metadata["jumbo:price_305425pak"][1]["name"] == (
        "Jumbo Houdbare Halfvolle Melk Voordeelverpakking 6 x 1 L"
    )
    assert metadata["jumbo:price_305425pak"][1]["unit_of_measurement"] == "€"
