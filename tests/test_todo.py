"""Tests for the Jumbo basket to-do list."""

from unittest.mock import MagicMock, patch

from aiojumbo import (
    JumboAuthenticationError,
    JumboBasketError,
    JumboConnectionError,
    ProductSearch,
)
from homeassistant.components.todo import (
    ATTR_ITEM,
    ATTR_RENAME,
    ATTR_STATUS,
    DOMAIN as TODO_DOMAIN,
    TodoServices,
)
from homeassistant.config_entries import SOURCE_REAUTH
from homeassistant.const import ATTR_ENTITY_ID, CONF_TOKEN, Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    snapshot_platform,
)
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import CONF_PREFER_PREVIOUSLY_BOUGHT, DOMAIN

from . import setup_integration
from .conftest import CUSTOMER_ID, TOKENS

ENTITY_ID = "todo.jumbo_basket"


@pytest.mark.usefixtures("mock_jumbo")
async def test_todo(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    entity_registry: er.EntityRegistry,
    snapshot: SnapshotAssertion,
) -> None:
    """Test the basket and its items."""
    with patch("custom_components.jumbo.PLATFORMS", [Platform.TODO]):
        await setup_integration(hass, mock_config_entry)

    await snapshot_platform(hass, entity_registry, snapshot, mock_config_entry.entry_id)
    assert (
        await hass.services.async_call(
            TODO_DOMAIN,
            TodoServices.GET_ITEMS,
            {ATTR_ENTITY_ID: ENTITY_ID},
            blocking=True,
            return_response=True,
        )
        == snapshot
    )


async def test_add_item_by_name(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test adding a product bought before that is already in the basket by name."""
    await setup_integration(hass, mock_config_entry)

    await hass.services.async_call(
        TODO_DOMAIN,
        TodoServices.ADD_ITEM,
        {ATTR_ENTITY_ID: ENTITY_ID, ATTR_ITEM: " halfvolle melk "},
        blocking=True,
    )

    mock_jumbo.search.assert_not_awaited()
    mock_jumbo.get_products.assert_not_awaited()
    mock_jumbo.update_basket_line.assert_awaited_once_with("line-1", 3)
    assert hass.states.get(ENTITY_ID).state == "1"


async def test_add_item_by_sku(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test adding a new product by its SKU."""
    await setup_integration(hass, mock_config_entry)

    await hass.services.async_call(
        TODO_DOMAIN,
        TodoServices.ADD_ITEM,
        {ATTR_ENTITY_ID: ENTITY_ID, ATTR_ITEM: "771364CAN"},
        blocking=True,
    )

    mock_jumbo.get_products.assert_awaited_once_with(["771364CAN"])
    mock_jumbo.search.assert_not_awaited()
    mock_jumbo.add_to_basket.assert_awaited_once_with("771364CAN", 1)


async def test_add_item_unknown_sku_is_searched(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that text that looks like a SKU but is none is searched for."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_products.return_value = []

    await hass.services.async_call(
        TODO_DOMAIN,
        TodoServices.ADD_ITEM,
        {ATTR_ENTITY_ID: ENTITY_ID, ATTR_ITEM: "7UP"},
        blocking=True,
    )

    mock_jumbo.search.assert_awaited_once_with("7UP")


async def test_add_item_not_found(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test adding something Jumbo does not sell."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.search.return_value = ProductSearch(count=0)

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            TODO_DOMAIN,
            TodoServices.ADD_ITEM,
            {ATTR_ENTITY_ID: ENTITY_ID, ATTR_ITEM: "eenhoorn"},
            blocking=True,
        )

    assert err.value.translation_key == "product_not_found"
    assert err.value.translation_placeholders == {"product": "eenhoorn"}


async def test_add_item_option_off(hass: HomeAssistant, mock_jumbo: MagicMock) -> None:
    """Test that names are searched when products bought before are not preferred."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Jumbo",
        unique_id=CUSTOMER_ID,
        data={CONF_TOKEN: TOKENS.to_dict()},
        options={CONF_PREFER_PREVIOUSLY_BOUGHT: False},
    )
    await setup_integration(hass, entry)

    await hass.services.async_call(
        TODO_DOMAIN,
        TodoServices.ADD_ITEM,
        {ATTR_ENTITY_ID: ENTITY_ID, ATTR_ITEM: "halfvolle melk"},
        blocking=True,
    )

    mock_jumbo.search.assert_awaited_once_with("halfvolle melk")


@pytest.mark.parametrize(
    ("service", "data"),
    [
        pytest.param(
            TodoServices.UPDATE_ITEM,
            {ATTR_ITEM: "line-1", ATTR_STATUS: "completed"},
            id="complete",
        ),
        pytest.param(TodoServices.REMOVE_ITEM, {ATTR_ITEM: "line-1"}, id="delete"),
    ],
)
async def test_remove_item(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    service: str,
    data: dict[str, str],
) -> None:
    """Test that completing or deleting an item removes it from the basket."""
    await setup_integration(hass, mock_config_entry)

    await hass.services.async_call(
        TODO_DOMAIN, service, {ATTR_ENTITY_ID: ENTITY_ID, **data}, blocking=True
    )

    mock_jumbo.remove_basket_lines.assert_awaited_once_with(["line-1"])
    assert hass.states.get(ENTITY_ID).state == "1"


async def test_rename_item(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that an item cannot be renamed."""
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            TODO_DOMAIN,
            TodoServices.UPDATE_ITEM,
            {ATTR_ENTITY_ID: ENTITY_ID, ATTR_ITEM: "line-1", ATTR_RENAME: "Brood"},
            blocking=True,
        )

    assert err.value.translation_key == "item_update_not_supported"
    mock_jumbo.remove_basket_lines.assert_not_awaited()


@pytest.mark.parametrize(
    ("side_effect", "translation_key", "reauth_sources"),
    [
        pytest.param(
            JumboAuthenticationError,
            "auth_failed",
            [SOURCE_REAUTH],
            id="authentication",
        ),
        pytest.param(JumboConnectionError, "cannot_connect", [], id="connection"),
        pytest.param(
            JumboBasketError("INVALID_INPUT", "Unknown line"),
            "request_refused",
            [],
            id="refused",
        ),
    ],
)
async def test_errors(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    side_effect: type[Exception] | Exception,
    translation_key: str,
    reauth_sources: list[str],
) -> None:
    """Test the errors of Jumbo while changing the basket."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.remove_basket_lines.side_effect = side_effect

    with pytest.raises(HomeAssistantError) as err:
        await hass.services.async_call(
            TODO_DOMAIN,
            TodoServices.REMOVE_ITEM,
            {ATTR_ENTITY_ID: ENTITY_ID, ATTR_ITEM: "line-1"},
            blocking=True,
        )
    await hass.async_block_till_done()

    assert err.value.translation_domain == DOMAIN
    assert err.value.translation_key == translation_key
    flows = hass.config_entries.flow.async_progress_by_handler(DOMAIN)
    assert [flow["context"]["source"] for flow in flows] == reauth_sources
