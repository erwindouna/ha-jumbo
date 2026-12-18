"""Tests for the statistics of the money spent at Jumbo."""

from datetime import date, datetime, timedelta
from decimal import Decimal
from typing import Any
from unittest.mock import MagicMock, patch

from aiojumbo import Money, OrderPage, OrderStatus, OrderStatusCategory, OrderSummary
from freezegun.api import FrozenDateTimeFactory
from homeassistant.components.recorder.models import (
    StatisticData,
    StatisticMeanType,
    StatisticMetaData,
)
from homeassistant.components.recorder.statistics import (
    async_add_external_statistics,
    statistics_during_period,
)
from homeassistant.const import CURRENCY_EURO
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.components.recorder.common import (
    async_wait_recording_done,
)
from pytest_homeassistant_custom_component.typing import RecorderInstanceGenerator

from custom_components.jumbo.const import DOMAIN

from . import setup_integration

STATISTIC_ID = "jumbo:spent_12345"
SENSOR = "sensor.jumbo_spent_this_month"
DAIRY_STATISTIC_ID = "jumbo:spending_12345_zuivel_boter_en_eieren"
OTHER_STATISTIC_ID = "jumbo:spending_12345_other"
RESTOCK_STORAGE_KEY = "jumbo.01JUMBO0000000000000000000.purchases"

pytestmark = pytest.mark.freeze_time("2026-12-17 12:00:00+00:00")


@pytest.fixture(autouse=True)
def mock_recorder_before_hass(
    async_setup_recorder_instance: RecorderInstanceGenerator,
) -> None:
    """Set up the recorder before Home Assistant."""


def _order(
    order_id: int,
    delivery_date: str | None,
    amount: str,
    status: OrderStatus = OrderStatus.COMPLETED,
) -> OrderSummary:
    return OrderSummary(
        order_id=str(order_id),
        delivery_date=delivery_date,
        status=status,
        total_to_pay=Money(amount=Decimal(amount), currency="EUR"),
    )


async def _sums(hass: HomeAssistant) -> dict[date, tuple[float, float]]:
    """Return the state and sum of every row, by its date in Home Assistant."""
    await async_wait_recording_done(hass)
    stats = await hass.async_add_executor_job(
        statistics_during_period,
        hass,
        datetime(2026, 1, 1, tzinfo=dt_util.UTC),
        None,
        {STATISTIC_ID},
        "hour",
        None,
        {"state", "sum"},
    )
    return {
        dt_util.as_local(dt_util.utc_from_timestamp(row["start"])).date(): (
            row["state"],
            row["sum"],
        )
        for row in stats[STATISTIC_ID]
    }


@pytest.mark.usefixtures("recorder_mock", "mock_jumbo")
async def test_import(hass: HomeAssistant, mock_config_entry: MockConfigEntry) -> None:
    """Test that completed orders are imported per day, until today."""
    await setup_integration(hass, mock_config_entry)

    sums = await _sums(hass)

    # Only the completed order counts, not the cancelled one
    assert min(sums) == date(2026, 12, 5)
    assert max(sums) == date(2026, 12, 17)
    assert len(sums) == 13
    assert sums[date(2026, 12, 5)] == (63.12, 63.12)
    assert sums[date(2026, 12, 12)] == (0.0, 63.12)
    assert sums[date(2026, 12, 17)] == (0.0, 63.12)
    assert hass.states.get(SENSOR).state == "63.12"


@pytest.mark.usefixtures("recorder_mock", "mock_jumbo")
async def test_reimport_keeps_older_sums(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    orders: dict[OrderStatusCategory, OrderPage],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that importing the same days again does not count them twice."""
    orders[OrderStatusCategory.CLOSED] = OrderPage(
        orders=[
            _order(3, "2026-12-05T00:00:00.000Z", "63.12"),
            _order(2, "2026-10-10T00:00:00.000Z", "30.00"),
        ]
    )
    await setup_integration(hass, mock_config_entry)
    assert (await _sums(hass))[date(2026, 12, 5)] == (63.12, 93.12)

    # The October order is no longer returned and a new order was completed
    orders[OrderStatusCategory.CLOSED] = OrderPage(
        orders=[
            _order(4, "2026-12-17T00:00:00.000Z", "10.00"),
            _order(3, "2026-12-05T00:00:00.000Z", "63.12"),
        ]
    )
    freezer.tick(timedelta(hours=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done(wait_background_tasks=True)

    sums = await _sums(hass)
    assert sums[date(2026, 10, 10)] == (30.0, 30.0)
    assert sums[date(2026, 10, 31)] == (0.0, 30.0)
    assert sums[date(2026, 12, 5)] == (63.12, 93.12)
    assert sums[date(2026, 12, 17)] == (10.0, 103.12)
    assert hass.states.get(SENSOR).state == "73.12"


@pytest.mark.usefixtures("recorder_mock")
async def test_paging(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
) -> None:
    """Test that all closed orders are read on the first import."""
    first_page = OrderPage(
        orders=[
            _order(100 + day, f"2026-12-{day:02d}T00:00:00.000Z", "1.00")
            for day in range(17, 7, -1)
            for _ in range(5)
        ],
        has_next=True,
    )
    pages = {
        0: first_page,
        50: OrderPage(
            orders=[
                _order(2, None, "5.00"),
                _order(1, "2026-11-20T00:00:00.000Z", "2.00", OrderStatus.REJECTED),
            ],
            has_next=False,
        ),
    }

    async def get_orders(
        status_category: OrderStatusCategory, *, offset: int = 0, limit: int = 5
    ) -> OrderPage:
        if status_category is OrderStatusCategory.CLOSED and limit == 50:
            return pages[offset]
        return orders[status_category]

    mock_jumbo.get_orders.side_effect = get_orders

    await setup_integration(hass, mock_config_entry)

    sums = await _sums(hass)
    assert min(sums) == date(2026, 12, 8)
    assert sums[date(2026, 12, 17)] == (5.0, 50.0)
    assert hass.states.get(SENSOR).state == "50.00"


@pytest.mark.usefixtures("recorder_mock")
async def test_paging_stops_at_lookback(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that later updates only read the orders since the lookback date."""
    await setup_integration(hass, mock_config_entry)
    # The next update looks up the statistics the first one imported
    await async_wait_recording_done(hass)
    orders[OrderStatusCategory.CLOSED] = OrderPage(
        orders=[
            _order(order_id, "2026-10-01T00:00:00.000Z", "1.00")
            for order_id in range(50)
        ],
        has_next=True,
    )
    mock_jumbo.get_orders.reset_mock()

    freezer.tick(timedelta(hours=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done(wait_background_tasks=True)

    closed_calls = [
        call
        for call in mock_jumbo.get_orders.await_args_list
        if call.kwargs.get("limit") == 50
    ]
    assert len(closed_calls) == 1
    assert hass.states.get(SENSOR).state == "0"


def _department_rows(
    hass: HomeAssistant, statistic_ids: set[str]
) -> dict[str, dict[date, tuple[float, float]]]:
    stats = statistics_during_period(
        hass,
        datetime(2026, 1, 1, tzinfo=dt_util.UTC),
        None,
        statistic_ids,
        "hour",
        None,
        {"state", "sum"},
    )
    return {
        statistic_id: {
            dt_util.as_local(dt_util.utc_from_timestamp(row["start"])).date(): (
                row["state"],
                row["sum"],
            )
            for row in rows
        }
        for statistic_id, rows in stats.items()
    }


@pytest.mark.usefixtures("recorder_mock", "mock_jumbo")
async def test_department_import(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_storage: dict[str, Any],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test the monthly statistics per department, after the rows written before."""
    hass_storage[RESTOCK_STORAGE_KEY] = {
        "version": 1,
        "minor_version": 1,
        "key": RESTOCK_STORAGE_KEY,
        "data": {
            "orders": {
                "1234490": {
                    "date": "2026-12-05",
                    "products": {},
                    "lines": {"305425PAK": "10.00", "100001STK": "3.12"},
                },
                "50": {
                    "date": "2026-08-10",
                    "products": {},
                    "lines": {"305425PAK": "5.00"},
                },
                # Before the months of which every order is read
                "40": {
                    "date": "2026-05-10",
                    "products": {},
                    "lines": {"305425PAK": "7.00"},
                },
            },
            "products": {},
            "departments": {"305425PAK": "Zuivel, boter en eieren", "100001STK": None},
        },
    }
    async_add_external_statistics(
        hass,
        StatisticMetaData(
            mean_type=StatisticMeanType.NONE,
            has_sum=True,
            name="Jumbo Zuivel, boter en eieren",
            source=DOMAIN,
            statistic_id=DAIRY_STATISTIC_ID,
            unit_class=None,
            unit_of_measurement=CURRENCY_EURO,
        ),
        [
            StatisticData(
                start=dt_util.start_of_local_day(date(2026, 6, 1)),
                state=100.0,
                sum=100.0,
            )
        ],
    )
    await async_wait_recording_done(hass)

    await setup_integration(hass, mock_config_entry)
    await async_wait_recording_done(hass)

    rows = await hass.async_add_executor_job(
        _department_rows, hass, {DAIRY_STATISTIC_ID, OTHER_STATISTIC_ID}
    )
    assert rows[DAIRY_STATISTIC_ID] == {
        date(2026, 6, 1): (100.0, 100.0),
        date(2026, 7, 1): (0.0, 100.0),
        date(2026, 8, 1): (5.0, 105.0),
        date(2026, 9, 1): (0.0, 105.0),
        date(2026, 10, 1): (0.0, 105.0),
        date(2026, 11, 1): (0.0, 105.0),
        date(2026, 12, 1): (10.0, 115.0),
    }
    assert rows[OTHER_STATISTIC_ID][date(2026, 12, 1)] == (3.12, 3.12)

    # Unchanged months are not written again
    with patch(
        "custom_components.jumbo.coordinator.async_add_external_statistics"
    ) as mock_add:
        freezer.tick(timedelta(hours=1))
        async_fire_time_changed(hass)
        await hass.async_block_till_done(wait_background_tasks=True)
    assert mock_add.call_count == 1
