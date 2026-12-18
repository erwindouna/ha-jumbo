"""Tests for scanning a product by its barcode."""

from unittest.mock import MagicMock

from aiojumbo import Product, ProductSearch
from homeassistant.const import ATTR_CONFIG_ENTRY_ID
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import DOMAIN
from custom_components.jumbo.services import (
    JumboService,
    JumboServiceArgument,
    ScanTarget,
)

from . import load_fixture, setup_integration

BARCODE = "8718452066810"
SHOPPING_LIST_ENTITY_ID = "todo.jumbo_shopping_list"


async def _scan(
    hass: HomeAssistant, entry: MockConfigEntry, **data: str | int
) -> dict[str, object] | None:
    return await hass.services.async_call(
        DOMAIN,
        JumboService.SCAN_PRODUCT,
        {
            ATTR_CONFIG_ENTRY_ID: entry.entry_id,
            JumboServiceArgument.BARCODE: BARCODE,
            **data,
        },
        blocking=True,
        return_response=True,
    )


def _not_orderable() -> Product:
    return ProductSearch.from_dict(load_fixture("search.json")).products[2]


async def test_scan_to_basket(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
) -> None:
    """Test that a scanned product goes into the basket by default."""
    await setup_integration(hass, mock_config_entry)

    response = await _scan(hass, mock_config_entry, quantity=2)

    mock_jumbo.get_product_by_barcode.assert_awaited_once_with(BARCODE)
    mock_jumbo.update_basket_line.assert_awaited_once_with("line-1", 4)
    assert response == snapshot


async def test_scan_to_shopping_list(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test putting a product that is not sold online on the app's shopping list."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_product_by_barcode.return_value = _not_orderable()
    mock_jumbo.get_shopping_list.reset_mock()

    response = await _scan(hass, mock_config_entry, to=ScanTarget.LIST)

    mock_jumbo.add_shopping_list_item.assert_awaited_once_with(sku="47868DSL")
    mock_jumbo.get_shopping_list.assert_awaited_once()
    mock_jumbo.update_basket_line.assert_not_awaited()
    mock_jumbo.add_to_basket.assert_not_awaited()
    assert response is not None
    assert response["to"] == ScanTarget.LIST
    assert response["quantity"] == 1


@pytest.mark.parametrize(
    ("quantity", "item"),
    [
        pytest.param(
            1, "Jumbo Houdbare Halfvolle Melk Voordeelverpakking 6 x 1 L", id="one"
        ),
        pytest.param(
            3, "3x Jumbo Houdbare Halfvolle Melk Voordeelverpakking 6 x 1 L", id="more"
        ),
    ],
)
async def test_scan_to_todo(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    quantity: int,
    item: str,
) -> None:
    """Test adding a scanned product to a to-do list by its title."""
    await setup_integration(hass, mock_config_entry)

    await _scan(
        hass,
        mock_config_entry,
        to=ScanTarget.TODO,
        quantity=quantity,
        todo_entity=SHOPPING_LIST_ENTITY_ID,
    )

    mock_jumbo.add_shopping_list_item.assert_awaited_once_with(term=item)
    mock_jumbo.update_basket_line.assert_not_awaited()


async def test_scan_to_todo_without_entity(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that adding to a to-do list needs the to-do list."""
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(ServiceValidationError) as err:
        await _scan(hass, mock_config_entry, to=ScanTarget.TODO)

    assert err.value.translation_key == "todo_entity_missing"
    mock_jumbo.get_product_by_barcode.assert_not_awaited()


async def test_scan_invalid_barcode(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test scanning something that is not a barcode."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_product_by_barcode.side_effect = ValueError

    with pytest.raises(ServiceValidationError) as err:
        await _scan(hass, mock_config_entry)

    assert err.value.translation_key == "invalid_barcode"
    assert err.value.translation_placeholders == {"barcode": BARCODE}


async def test_scan_unknown_barcode(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test scanning a product Jumbo does not sell."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_product_by_barcode.return_value = None

    with pytest.raises(ServiceValidationError) as err:
        await _scan(hass, mock_config_entry)

    assert err.value.translation_key == "product_not_found"
    assert err.value.translation_placeholders == {"product": BARCODE}


async def test_scan_to_basket_not_orderable(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that only products that can be ordered online go into the basket."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_product_by_barcode.return_value = _not_orderable()

    with pytest.raises(ServiceValidationError) as err:
        await _scan(hass, mock_config_entry)

    assert err.value.translation_key == "product_not_orderable"
    assert err.value.translation_placeholders == {
        "product": "Arla Bio Halfvolle Melk 1 L"
    }
    mock_jumbo.add_to_basket.assert_not_awaited()
