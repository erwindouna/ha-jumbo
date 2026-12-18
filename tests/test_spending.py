"""Tests for the money spent on online orders, per month and department."""

from datetime import date, timedelta
from decimal import Decimal
from typing import Any
from unittest.mock import MagicMock

from aiojumbo import (
    Money,
    Order,
    OrderPage,
    OrderStatus,
    OrderStatusCategory,
    OrderSummary,
)
from freezegun.api import FrozenDateTimeFactory
from homeassistant.const import ATTR_CONFIG_ENTRY_ID, CONF_TOKEN, STATE_OFF, STATE_ON
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.typing import WebSocketGenerator
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import CONF_MONTHLY_BUDGET, DOMAIN
from custom_components.jumbo.services import JumboService, JumboServiceArgument
from custom_components.jumbo.spending import (
    MonthSpending,
    add_months,
    department_spending,
    order_lines,
)

from . import setup_integration
from .conftest import CUSTOMER_ID, TOKENS

pytestmark = pytest.mark.freeze_time("2026-12-17 12:00:00+00:00")

ENTRY_ID = "01JUMBO0000000000000000000"
STORAGE_KEY = f"jumbo.{ENTRY_ID}.purchases"
THIS_MONTH = "sensor.jumbo_spent_this_month"
LAST_MONTH = "sensor.jumbo_spent_last_month"
BUDGET_LEFT = "sensor.jumbo_budget_left"
OVER_BUDGET = "binary_sensor.jumbo_over_budget"
DAIRY = "Zuivel, boter en eieren"
DRINKS = "Frisdrank en sappen"


def _order(
    order_id: int,
    day: str,
    amount: str,
    status: OrderStatus = OrderStatus.COMPLETED,
) -> OrderSummary:
    return OrderSummary(
        order_id=str(order_id),
        delivery_date=f"{day}T00:00:00.000Z",
        status=status,
        total_to_pay=Money(amount=Decimal(amount), currency="EUR"),
    )


@pytest.fixture(autouse=True)
def closed_orders(orders: dict[OrderStatusCategory, OrderPage]) -> None:
    """Serve completed orders of three months and of more than a year ago."""
    orders[OrderStatusCategory.CLOSED] = OrderPage(
        orders=[
            _order(1234490, "2026-12-05", "63.12"),
            _order(1234480, "2026-12-01", "20.00", OrderStatus.CANCELLED),
            _order(1234470, "2026-11-20", "40.00"),
            _order(1234460, "2026-11-02", "10.00"),
            _order(1234450, "2026-10-10", "30.00"),
            _order(1234440, "2025-12-31", "99.00"),
        ]
    )


@pytest.fixture(autouse=True)
def stored_lines(hass_storage: dict[str, Any]) -> None:
    """Store what the products of the December order cost and their departments."""
    hass_storage[STORAGE_KEY] = {
        "version": 1,
        "minor_version": 1,
        "key": STORAGE_KEY,
        "data": {
            "orders": {
                "1234490": {
                    "date": "2026-12-05",
                    "products": {"305425PAK": 2, "771364CAN": 3, "100001STK": 1},
                    "lines": {
                        "305425PAK": "10.00",
                        "771364CAN": "20.00",
                        "100001STK": "3.12",
                    },
                }
            },
            "products": {},
            "departments": {
                "305425PAK": DAIRY,
                "771364CAN": DRINKS,
                "100001STK": None,
            },
        },
    }


def _budget_entry(budget: float) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title="Jumbo",
        unique_id=CUSTOMER_ID,
        data={CONF_TOKEN: TOKENS.to_dict()},
        options={CONF_MONTHLY_BUDGET: budget},
        entry_id=ENTRY_ID,
    )


@pytest.mark.usefixtures("mock_jumbo")
async def test_spending(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the months, the departments and that there is no budget by default."""
    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(THIS_MONTH).state == "63.12"
    assert hass.states.get(LAST_MONTH).state == "50.00"
    assert hass.states.get(BUDGET_LEFT) is None
    assert hass.states.get(OVER_BUDGET) is None

    response = await hass.services.async_call(
        DOMAIN,
        JumboService.GET_SPENDING,
        {ATTR_CONFIG_ENTRY_ID: ENTRY_ID, JumboServiceArgument.MONTHS: 3},
        blocking=True,
        return_response=True,
    )
    assert response == snapshot

    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "jumbo/spending", "entry_id": ENTRY_ID})
    msg = await client.receive_json()
    assert msg["success"]
    assert len(msg["result"]["months"]) == 6
    assert msg["result"]["months"][:3] == response["months"]


@pytest.mark.usefixtures("mock_jumbo")
async def test_spending_unknown_entry(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    hass_ws_client: WebSocketGenerator,
) -> None:
    """Test the websocket command for an entry that does not exist."""
    await setup_integration(hass, mock_config_entry)

    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "jumbo/spending", "entry_id": "unknown"})
    msg = await client.receive_json()
    assert not msg["success"]
    assert msg["error"]["code"] == "not_found"


async def test_older_months_read_once(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that later updates keep the months before last month."""
    await setup_integration(hass, mock_config_entry)

    orders[OrderStatusCategory.CLOSED] = OrderPage(
        orders=[
            _order(1234500, "2026-12-17", "5.00"),
            _order(1234490, "2026-12-05", "63.12"),
        ]
    )
    freezer.tick(timedelta(hours=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass.states.get(THIS_MONTH).state == "68.12"
    # November is read again and is empty now; October is kept
    assert hass.states.get(LAST_MONTH).state == "0"
    response = await hass.services.async_call(
        DOMAIN,
        JumboService.GET_SPENDING,
        {ATTR_CONFIG_ENTRY_ID: ENTRY_ID},
        blocking=True,
        return_response=True,
    )
    assert [month["total"] for month in response["months"]] == [
        68.12,
        0.0,
        30.0,
        0.0,
        0.0,
        0.0,
    ]


@pytest.mark.parametrize(
    ("budget", "left", "over"),
    [
        pytest.param(100, "36.88", STATE_OFF, id="within"),
        pytest.param(50.5, "-12.62", STATE_ON, id="over"),
    ],
)
@pytest.mark.usefixtures("mock_jumbo")
async def test_budget(
    hass: HomeAssistant,
    budget: float,
    left: str,
    over: str,
) -> None:
    """Test the budget sensors and the budget in the response."""
    await setup_integration(hass, _budget_entry(budget))

    assert hass.states.get(BUDGET_LEFT).state == left
    assert hass.states.get(OVER_BUDGET).state == over

    response = await hass.services.async_call(
        DOMAIN,
        JumboService.GET_SPENDING,
        {ATTR_CONFIG_ENTRY_ID: ENTRY_ID, JumboServiceArgument.MONTHS: 1},
        blocking=True,
        return_response=True,
    )
    assert response["budget"] == budget
    assert response["budget_left"] == float(left)


def test_add_months() -> None:
    """Test moving months over the turn of the year."""
    assert add_months(date(2026, 12, 1), 1) == date(2027, 1, 1)
    assert add_months(date(2026, 1, 1), -1) == date(2025, 12, 1)
    assert add_months(date(2026, 12, 1), -11) == date(2026, 1, 1)


def test_order_lines() -> None:
    """Test that lines of the same product add up and lines without price count not."""
    order = Order.from_dict(
        {
            "orderId": 1,
            "items": [
                {"sku": "1PAK", "linePriceIncDiscount": {"amount": "1.10"}},
                {"sku": "1PAK", "linePriceIncDiscount": {"amount": "0.90"}},
                {"sku": "2PAK"},
            ],
        }
    )
    assert order_lines(order) == {"1PAK": "2.00"}


def test_department_spending() -> None:
    """Test that orders count in their month, also without lines."""
    spent = department_spending(
        [
            {"date": "2026-12-05", "lines": {"1PAK": "1.00", "2PAK": "2.00"}},
            {"date": "2026-12-20", "lines": {"1PAK": "1.50"}},
            {"date": "2026-11-05", "products": {"1PAK": 1}},
        ],
        {"1PAK": DAIRY},
    )
    assert spent == {
        date(2026, 12, 1): {DAIRY: Decimal("2.50"), None: Decimal("2.00")},
    }


def test_month_to_json() -> None:
    """Test that departments come most spent first and the rest is other."""
    month = MonthSpending(
        month=date(2026, 12, 1),
        total=Decimal("10.00"),
        departments={DAIRY: Decimal("2.00"), DRINKS: Decimal(4), None: Decimal(1)},
    )
    assert month.to_json() == {
        "month": "2026-12",
        "total": 10.0,
        "departments": [
            {"department": DRINKS, "amount": 4.0},
            {"department": DAIRY, "amount": 2.0},
        ],
        "other": 4.0,
    }
