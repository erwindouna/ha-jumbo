"""Tests for the unavailable products in the Jumbo basket."""

from datetime import timedelta
from typing import Any
from unittest.mock import MagicMock

from aiojumbo import Basket, JumboConnectionError
from freezegun.api import FrozenDateTimeFactory
from homeassistant.const import ATTR_CONFIG_ENTRY_ID, STATE_OFF, STATE_ON
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import DOMAIN

from . import load_fixture, setup_integration

BINARY_SENSOR = "binary_sensor.jumbo_unavailable_products_in_basket"
EVENT = "event.jumbo_basket_availability"
UNAVAILABLE_SKU = "305425PAK"


def _basket(*, available: bool) -> Basket:
    data = load_fixture("basket.json")
    data["lines"][0]["details"]["availability"]["isAvailable"] = available
    return Basket.from_dict(data)


def _swapped_basket() -> Basket:
    """Return the basket with the product of line-1 swapped for the second line's."""
    data = load_fixture("basket.json")
    second = data["lines"].pop(1)
    data["lines"][0].update(sku=second["sku"], details=second["details"])
    return Basket.from_dict(data)


async def _refresh(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> None:
    freezer.tick(timedelta(minutes=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_unavailable_product(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    freezer: FrozenDateTimeFactory,
    snapshot: SnapshotAssertion,
) -> None:
    """Test a product that becomes unavailable and available again."""
    await setup_integration(hass, mock_config_entry)
    assert hass.states.get(BINARY_SENSOR).state == STATE_OFF
    mock_jumbo.get_product_alternatives.assert_not_awaited()

    mock_jumbo.get_basket.return_value = _basket(available=False)
    await _refresh(hass, freezer)

    assert hass.states.get(BINARY_SENSOR) == snapshot(name="binary_sensor")
    assert hass.states.get(EVENT).attributes == snapshot(name="unavailable")
    mock_jumbo.get_product_alternatives.assert_awaited_once_with(UNAVAILABLE_SKU)

    mock_jumbo.get_basket.return_value = _basket(available=True)
    await _refresh(hass, freezer)

    assert hass.states.get(BINARY_SENSOR).state == STATE_OFF
    assert hass.states.get(EVENT).attributes == snapshot(name="available_again")


async def test_alternatives_read_once_a_day(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that the alternatives are read once a day, and again after an error."""
    freezer.move_to("2026-12-18 08:00:00+01:00")
    mock_jumbo.get_basket.return_value = _basket(available=False)
    mock_jumbo.get_product_alternatives.side_effect = JumboConnectionError
    await setup_integration(hass, mock_config_entry)

    assert hass.states.get(BINARY_SENSOR).state == STATE_ON
    assert (
        hass.states.get(BINARY_SENSOR).attributes["products"][0]["alternatives"] == []
    )

    mock_jumbo.get_product_alternatives.side_effect = None
    await _refresh(hass, freezer)
    await _refresh(hass, freezer)

    assert mock_jumbo.get_product_alternatives.await_count == 2
    assert [
        alternative["sku"]
        for alternative in hass.states.get(BINARY_SENSOR).attributes["products"][0][
            "alternatives"
        ]
    ] == ["751918PAK", "753536PAK"]

    mock_jumbo.get_product_alternatives.side_effect = JumboConnectionError
    freezer.move_to("2026-12-19 08:00:00+01:00")
    await _refresh(hass, freezer)

    # The alternatives of yesterday stay when reading them fails
    assert mock_jumbo.get_product_alternatives.await_count == 3
    assert (
        len(hass.states.get(BINARY_SENSOR).attributes["products"][0]["alternatives"])
        == 2
    )


async def test_removed_line_is_not_available_again(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Test that taking an unavailable product out of the basket fires no event."""
    mock_jumbo.get_basket.return_value = _basket(available=False)
    mock_jumbo.set_basket_quantity.return_value = Basket.from_dict(
        {**load_fixture("basket.json"), "lines": []}
    )
    await setup_integration(hass, mock_config_entry)
    assert hass.states.get(BINARY_SENSOR).state == STATE_ON
    event_state = hass.states.get(EVENT).state

    await hass.services.async_call(
        DOMAIN,
        "remove_product",
        {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, "sku": UNAVAILABLE_SKU},
        blocking=True,
    )

    assert hass.states.get(BINARY_SENSOR).state == STATE_OFF
    assert hass.states.get(EVENT).state == event_state


async def test_get_alternatives(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the action that returns the alternatives of a product."""
    await setup_integration(hass, mock_config_entry)

    response = await hass.services.async_call(
        DOMAIN,
        "get_alternatives",
        {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, "sku": UNAVAILABLE_SKU},
        blocking=True,
        return_response=True,
    )

    mock_jumbo.get_product_alternatives.assert_awaited_once_with(UNAVAILABLE_SKU)
    assert response == snapshot


@pytest.mark.parametrize(
    ("data", "quantity"),
    [
        pytest.param({}, 2, id="same_quantity"),
        pytest.param({"quantity": 3}, 3, id="quantity"),
    ],
)
async def test_swap_product(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    data: dict[str, Any],
    quantity: int,
) -> None:
    """Test swapping a product of the basket for another product."""
    mock_jumbo.swap_basket_line.return_value = _swapped_basket()
    await setup_integration(hass, mock_config_entry)

    response = await hass.services.async_call(
        DOMAIN,
        "swap_product",
        {
            ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
            "sku": UNAVAILABLE_SKU,
            "new_sku": "498518PAK",
            **data,
        },
        blocking=True,
        return_response=True,
    )

    mock_jumbo.swap_basket_line.assert_awaited_once_with(
        "line-1", "498518PAK", quantity
    )
    assert response["product"]["sku"] == "498518PAK"
    assert response["quantity"] == 2


async def test_swap_product_not_in_basket(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test swapping a product that is not in the basket."""
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN,
            "swap_product",
            {
                ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
                "sku": "771364CAN",
                "new_sku": "498518PAK",
            },
            blocking=True,
            return_response=True,
        )

    assert err.value.translation_key == "product_not_in_basket"
    mock_jumbo.swap_basket_line.assert_not_awaited()


@pytest.mark.usefixtures("mock_jumbo")
async def test_swap_product_new_sku_missing(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test the response when the basket has no line for the new product."""
    await setup_integration(hass, mock_config_entry)

    response = await hass.services.async_call(
        DOMAIN,
        "swap_product",
        {
            ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
            "sku": UNAVAILABLE_SKU,
            "new_sku": "751918PAK",
        },
        blocking=True,
        return_response=True,
    )

    assert response == {"product": None, "quantity": 0}
