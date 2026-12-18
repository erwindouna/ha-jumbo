"""Tests for the Jumbo actions."""

from copy import deepcopy
from typing import Any
from unittest.mock import MagicMock, call, patch

from aiojumbo import (
    CustomerProductLists,
    JumboBasketError,
    JumboConnectionError,
    JumboResponseError,
    NewBasketLine,
    Order,
    OrderPage,
    OrderStatus,
    OrderStatusCategory,
    ProductList,
    ProductSearch,
)
from homeassistant.const import ATTR_CONFIG_ENTRY_ID, CONF_TOKEN
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
import probatio
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import CONF_PREFER_PREVIOUSLY_BOUGHT, DOMAIN
from custom_components.jumbo.services import JumboService, JumboServiceArgument

from . import load_fixture, setup_integration
from .conftest import CUSTOMER_ID, TOKENS


@pytest.mark.parametrize(
    ("data", "lookup", "lookup_args", "change", "change_args"),
    [
        pytest.param(
            {JumboServiceArgument.SKU: "771364CAN"},
            "get_products",
            (["771364CAN"],),
            "add_to_basket",
            ("771364CAN", 1),
            id="sku",
        ),
        pytest.param(
            {JumboServiceArgument.BARCODE: "8718452066810"},
            "get_product_by_barcode",
            ("8718452066810",),
            "update_basket_line",
            ("line-1", 3),
            id="barcode",
        ),
        pytest.param(
            {
                JumboServiceArgument.NAME: "Halfvolle melk 2 L",
                JumboServiceArgument.QUANTITY: 4,
            },
            "search",
            ("Halfvolle melk 2 L",),
            "update_basket_line",
            ("line-1", 6),
            id="name_and_quantity",
        ),
    ],
)
async def test_add_product(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    data: dict[str, str | int],
    lookup: str,
    lookup_args: tuple[object, ...],
    change: str,
    change_args: tuple[object, ...],
) -> None:
    """Test adding a product by SKU, barcode or name."""
    await setup_integration(hass, mock_config_entry)
    # Setup looks up the products of the shopping list
    mock_jumbo.get_products.reset_mock()

    await hass.services.async_call(
        DOMAIN,
        JumboService.ADD_PRODUCT,
        {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, **data},
        blocking=True,
    )

    getattr(mock_jumbo, lookup).assert_awaited_once_with(*lookup_args)
    getattr(mock_jumbo, change).assert_awaited_once_with(*change_args)
    assert hass.states.get("sensor.jumbo_basket_total").state == "58.20"


@pytest.mark.parametrize(
    ("data", "previously_bought", "quantity"),
    [
        pytest.param(
            {JumboServiceArgument.NAME: "volkoren brood"},
            True,
            0,
            id="previously_bought",
        ),
        pytest.param(
            {JumboServiceArgument.NAME: "halfvolle melk 2 l"},
            False,
            12,
            id="search",
        ),
        pytest.param(
            {JumboServiceArgument.BARCODE: "8718452066810"}, False, 12, id="barcode"
        ),
        pytest.param({JumboServiceArgument.SKU: "771364CAN"}, False, 0, id="sku"),
    ],
)
async def test_add_product_response(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
    data: dict[str, str],
    previously_bought: bool,
    quantity: int,
) -> None:
    """Test the added product, its quantity in the basket and the alternatives."""
    await setup_integration(hass, mock_config_entry)

    response = await hass.services.async_call(
        DOMAIN,
        JumboService.ADD_PRODUCT,
        {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, **data},
        blocking=True,
        return_response=True,
    )

    assert response == snapshot
    assert response["previously_bought"] is previously_bought
    assert response["quantity"] == quantity


@pytest.mark.parametrize(
    ("options", "data", "searched"),
    [
        pytest.param({}, {}, False, id="default"),
        pytest.param({CONF_PREFER_PREVIOUSLY_BOUGHT: False}, {}, True, id="option_off"),
        pytest.param(
            {CONF_PREFER_PREVIOUSLY_BOUGHT: False},
            {JumboServiceArgument.PREFER_PREVIOUSLY_BOUGHT: True},
            False,
            id="field_on",
        ),
        pytest.param(
            {CONF_PREFER_PREVIOUSLY_BOUGHT: True},
            {JumboServiceArgument.PREFER_PREVIOUSLY_BOUGHT: False},
            True,
            id="field_off",
        ),
    ],
)
async def test_add_product_prefer_previously_bought(
    hass: HomeAssistant,
    mock_jumbo: MagicMock,
    options: dict[str, bool],
    data: dict[str, bool],
    searched: bool,
) -> None:
    """Test that the option and the action field decide where a name is looked up."""
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Jumbo",
        unique_id=CUSTOMER_ID,
        data={CONF_TOKEN: TOKENS.to_dict()},
        options=options,
    )
    await setup_integration(hass, entry)

    await hass.services.async_call(
        DOMAIN,
        JumboService.ADD_PRODUCT,
        {
            ATTR_CONFIG_ENTRY_ID: entry.entry_id,
            JumboServiceArgument.NAME: "halfvolle melk",
            **data,
        },
        blocking=True,
    )

    assert mock_jumbo.search.await_count == int(searched)
    mock_jumbo.update_basket_line.assert_awaited_once_with("line-1", 3)


@pytest.mark.parametrize(
    "data",
    [
        pytest.param({}, id="none"),
        pytest.param(
            {
                JumboServiceArgument.SKU: "771364CAN",
                JumboServiceArgument.NAME: "Halfvolle melk",
            },
            id="two",
        ),
        pytest.param(
            {JumboServiceArgument.SKU: "771364CAN", JumboServiceArgument.QUANTITY: 0},
            id="no_quantity",
        ),
    ],
)
async def test_add_product_invalid_input(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    data: dict[str, str | int],
) -> None:
    """Test that exactly one way to name the product is needed."""
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(probatio.Invalid):
        await hass.services.async_call(
            DOMAIN,
            JumboService.ADD_PRODUCT,
            {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, **data},
            blocking=True,
        )

    mock_jumbo.add_to_basket.assert_not_awaited()


@pytest.mark.parametrize(
    ("data", "method", "return_value"),
    [
        pytest.param(
            {JumboServiceArgument.SKU: "000000XXX"}, "get_products", [], id="sku"
        ),
        pytest.param(
            {JumboServiceArgument.BARCODE: "0000000000000"},
            "get_product_by_barcode",
            None,
            id="barcode",
        ),
        pytest.param(
            {JumboServiceArgument.NAME: "eenhoorn"},
            "search",
            ProductSearch(count=0),
            id="name",
        ),
    ],
)
async def test_add_product_not_found(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    data: dict[str, str],
    method: str,
    return_value: list[object] | ProductSearch | None,
) -> None:
    """Test adding a product Jumbo does not know."""
    await setup_integration(hass, mock_config_entry)
    getattr(mock_jumbo, method).return_value = return_value

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN,
            JumboService.ADD_PRODUCT,
            {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, **data},
            blocking=True,
        )

    assert err.value.translation_key == "product_not_found"
    mock_jumbo.add_to_basket.assert_not_awaited()


async def test_remove_product(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test removing a product from the basket."""
    await setup_integration(hass, mock_config_entry)

    await hass.services.async_call(
        DOMAIN,
        JumboService.REMOVE_PRODUCT,
        {
            ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
            JumboServiceArgument.SKU: "498518PAK",
        },
        blocking=True,
    )

    mock_jumbo.set_basket_quantity.assert_awaited_once_with("498518PAK", 0)
    assert hass.states.get("sensor.jumbo_basket_products").state == "1"


@pytest.mark.parametrize(
    ("quantity", "left"),
    [
        pytest.param(1, 1, id="some"),
        pytest.param(5, 0, id="more_than_in_basket"),
    ],
)
async def test_remove_product_quantity(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    quantity: int,
    left: int,
) -> None:
    """Test taking only some of a product off the basket."""
    await setup_integration(hass, mock_config_entry)

    await hass.services.async_call(
        DOMAIN,
        JumboService.REMOVE_PRODUCT,
        {
            ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
            JumboServiceArgument.SKU: "305425PAK",
            JumboServiceArgument.QUANTITY: quantity,
        },
        blocking=True,
    )

    mock_jumbo.set_basket_quantity.assert_awaited_once_with("305425PAK", left)


async def test_remove_product_not_in_basket(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test removing a product that is not in the basket."""
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN,
            JumboService.REMOVE_PRODUCT,
            {
                ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
                JumboServiceArgument.SKU: "771364CAN",
            },
            blocking=True,
        )

    assert err.value.translation_key == "product_not_in_basket"
    mock_jumbo.set_basket_quantity.assert_not_awaited()


async def test_empty_basket(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test emptying the basket."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_basket.return_value = mock_jumbo.remove_basket_lines.return_value

    await hass.services.async_call(
        DOMAIN,
        JumboService.EMPTY_BASKET,
        {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id},
        blocking=True,
    )

    mock_jumbo.empty_basket.assert_awaited_once_with()
    assert hass.states.get("sensor.jumbo_basket_products").state == "1"


async def test_search_products(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
) -> None:
    """Test searching products."""
    await setup_integration(hass, mock_config_entry)

    response = await hass.services.async_call(
        DOMAIN,
        JumboService.SEARCH_PRODUCTS,
        {
            ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
            JumboServiceArgument.QUERY: "melk",
            JumboServiceArgument.LIMIT: 4,
        },
        blocking=True,
        return_response=True,
    )

    assert response == snapshot
    mock_jumbo.search.assert_awaited_once_with("melk", limit=4)


@pytest.mark.parametrize(
    ("data", "barcode_lookups"),
    [
        pytest.param({JumboServiceArgument.SKU: "498518PAK"}, 0, id="sku"),
        pytest.param({JumboServiceArgument.BARCODE: "8717228611711"}, 1, id="barcode"),
    ],
)
async def test_get_product(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
    data: dict[str, str],
    barcode_lookups: int,
) -> None:
    """Test getting the details of a product by SKU or barcode."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_product_by_barcode.return_value.sku = "498518PAK"

    response = await hass.services.async_call(
        DOMAIN,
        JumboService.GET_PRODUCT,
        {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, **data},
        blocking=True,
        return_response=True,
    )

    assert response == snapshot
    assert mock_jumbo.get_product_by_barcode.await_count == barcode_lookups
    mock_jumbo.get_product.assert_awaited_once_with("498518PAK")


@pytest.mark.parametrize(
    ("data", "method", "return_value"),
    [
        pytest.param(
            {JumboServiceArgument.SKU: "000000XXX"}, "get_product", None, id="sku"
        ),
        pytest.param(
            {JumboServiceArgument.BARCODE: "0000000000000"},
            "get_product_by_barcode",
            None,
            id="barcode",
        ),
    ],
)
async def test_get_product_not_found(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    data: dict[str, str],
    method: str,
    return_value: None,
) -> None:
    """Test getting a product Jumbo does not know."""
    await setup_integration(hass, mock_config_entry)
    getattr(mock_jumbo, method).return_value = return_value

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN,
            JumboService.GET_PRODUCT,
            {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, **data},
            blocking=True,
            return_response=True,
        )

    assert err.value.translation_key == "product_not_found"


@pytest.mark.parametrize(
    "data",
    [
        pytest.param({}, id="none"),
        pytest.param(
            {
                JumboServiceArgument.SKU: "498518PAK",
                JumboServiceArgument.BARCODE: "8717228611711",
            },
            id="two",
        ),
    ],
)
async def test_get_product_invalid_input(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    data: dict[str, str],
) -> None:
    """Test that exactly one of SKU or barcode is needed."""
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(probatio.Invalid):
        await hass.services.async_call(
            DOMAIN,
            JumboService.GET_PRODUCT,
            {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, **data},
            blocking=True,
            return_response=True,
        )

    mock_jumbo.get_product.assert_not_awaited()


@pytest.mark.parametrize(
    ("service", "data", "method", "return_response"),
    [
        pytest.param(
            JumboService.ADD_PRODUCT,
            {JumboServiceArgument.NAME: "eenhoorn"},
            "search",
            False,
            id="add_product",
        ),
        pytest.param(
            JumboService.REMOVE_PRODUCT,
            {JumboServiceArgument.SKU: "498518PAK"},
            "set_basket_quantity",
            False,
            id="remove_product",
        ),
        pytest.param(
            JumboService.EMPTY_BASKET, {}, "empty_basket", False, id="empty_basket"
        ),
        pytest.param(
            JumboService.SEARCH_PRODUCTS,
            {JumboServiceArgument.QUERY: "melk"},
            "search",
            True,
            id="search_products",
        ),
        pytest.param(
            JumboService.GET_PRODUCT,
            {JumboServiceArgument.SKU: "498518PAK"},
            "get_product",
            True,
            id="get_product",
        ),
        pytest.param(
            JumboService.ADD_LIST_TO_BASKET,
            {JumboServiceArgument.LIST_ID: "list-1"},
            "get_product_list",
            False,
            id="add_list_to_basket",
        ),
        pytest.param(
            JumboService.ADD_MISSING_TO_BASKET,
            {},
            "get_basket",
            False,
            id="add_missing_to_basket",
        ),
        pytest.param(
            JumboService.ADD_LIST_TO_BASKET,
            {JumboServiceArgument.LIST_NAME: "Weekboodschappen"},
            "get_product_lists",
            False,
            id="add_list_to_basket_by_name",
        ),
    ],
)
async def test_connection_error(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    service: str,
    data: dict[str, str],
    method: str,
    return_response: bool,
) -> None:
    """Test that each action reports that Jumbo cannot be reached."""
    await setup_integration(hass, mock_config_entry)
    getattr(mock_jumbo, method).side_effect = JumboConnectionError

    with pytest.raises(HomeAssistantError) as err:
        await hass.services.async_call(
            DOMAIN,
            service,
            {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, **data},
            blocking=True,
            return_response=return_response,
        )

    assert err.value.translation_key == "cannot_connect"


@pytest.mark.usefixtures("mock_jumbo")
async def test_unknown_config_entry(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test an action for a config entry that does not exist."""
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN,
            JumboService.EMPTY_BASKET,
            {ATTR_CONFIG_ENTRY_ID: "unknown"},
            blocking=True,
        )

    assert err.value.translation_key == "service_config_entry_not_found"


def _list_pages() -> list[ProductList]:
    """Return a product list of four products in two pages."""
    first = load_fixture("list.json")
    first["productsCount"] = 4
    second = deepcopy(first)
    weighed, unavailable = deepcopy(first["items"][1]), deepcopy(first["items"][1])
    weighed["sku"] = weighed["product"]["sku"] = "771364CAN"
    weighed["product"]["title"] = "Jumbo Kaas Jong Belegen"
    weighed["quantity"] = {"amount": 0.5, "unit": "kg"}
    unavailable["sku"] = unavailable["product"]["sku"] = "123456PAK"
    unavailable["product"]["title"] = "Jumbo Seizoensfruit"
    unavailable["product"]["availability"]["isAvailable"] = False
    second["items"] = [weighed, unavailable]
    return [ProductList.from_dict(first), ProductList.from_dict(second)]


async def test_add_list_to_basket(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
) -> None:
    """Test adding a list: on top of the basket, new products in one request."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_product_list.side_effect = _list_pages()
    mock_jumbo.get_product_list_skus.return_value = [
        "305425PAK",
        "498518PAK",
        "771364CAN",
        "123456PAK",
        "654321PAK",
    ]

    response = await hass.services.async_call(
        DOMAIN,
        JumboService.ADD_LIST_TO_BASKET,
        {
            ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
            JumboServiceArgument.LIST_ID: "list-1",
        },
        blocking=True,
        return_response=True,
    )

    assert mock_jumbo.get_product_list.await_args_list == [
        call("list-1", offset=0, limit=50),
        call("list-1", offset=2, limit=50),
    ]
    assert mock_jumbo.update_basket_line.await_args_list == [
        call("line-1", 4),
        call("line-2", 2),
    ]
    mock_jumbo.add_basket_lines.assert_awaited_once_with(
        [
            NewBasketLine(sku="771364CAN", quantity=1),
            NewBasketLine(sku="654321PAK", quantity=1),
        ]
    )
    assert hass.states.get("sensor.jumbo_basket_total").state == "58.20"
    assert response == snapshot


async def test_add_list_to_basket_all_in_basket(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test adding a list whose products are all in the basket already."""
    await setup_integration(hass, mock_config_entry)

    await hass.services.async_call(
        DOMAIN,
        JumboService.ADD_LIST_TO_BASKET,
        {
            ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
            JumboServiceArgument.LIST_ID: "list-1",
        },
        blocking=True,
    )

    assert mock_jumbo.update_basket_line.await_count == 2
    mock_jumbo.add_basket_lines.assert_not_awaited()


@pytest.mark.parametrize(
    ("skus", "translation_key"),
    [
        pytest.param(JumboResponseError("No list"), "list_not_found", id="not_found"),
        pytest.param([], "list_nothing_to_add", id="empty"),
        pytest.param(["123456PAK"], "list_nothing_to_add", id="unavailable"),
    ],
)
async def test_add_list_to_basket_invalid_list(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    skus: Exception | list[str],
    translation_key: str,
) -> None:
    """Test adding a list that does not exist or has nothing to order."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_product_list.return_value = _list_pages()[1]
    mock_jumbo.get_product_list_skus.side_effect = [skus]

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN,
            JumboService.ADD_LIST_TO_BASKET,
            {
                ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
                JumboServiceArgument.LIST_ID: "list-1",
            },
            blocking=True,
        )

    assert err.value.translation_key == translation_key
    mock_jumbo.add_basket_lines.assert_not_awaited()
    mock_jumbo.update_basket_line.assert_not_awaited()


async def test_add_list_to_basket_refused(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that a refused basket change is reported and the basket is fetched again."""
    await setup_integration(hass, mock_config_entry)
    mock_jumbo.get_product_list_skus.return_value = ["305425PAK", "771364CAN"]
    mock_jumbo.add_basket_lines.side_effect = JumboBasketError("LIMIT", "Too many")
    mock_jumbo.get_basket.reset_mock()

    with pytest.raises(HomeAssistantError) as err:
        await hass.services.async_call(
            DOMAIN,
            JumboService.ADD_LIST_TO_BASKET,
            {
                ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
                JumboServiceArgument.LIST_ID: "list-1",
            },
            blocking=True,
        )
    await hass.async_block_till_done()

    assert err.value.translation_key == "basket_refused"
    assert err.value.translation_placeholders == {"list": "Weekboodschappen"}
    assert mock_jumbo.get_basket.await_count == 2


@pytest.mark.parametrize(
    ("include_substituted", "added"),
    [
        pytest.param(False, {"771364CAN": 2}, id="missing"),
        pytest.param(
            True, {"771364CAN": 2, "47868DSL": 1}, id="missing_and_substituted"
        ),
    ],
)
async def test_add_missing_to_basket(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    snapshot: SnapshotAssertion,
    include_substituted: bool,
    added: dict[str, int],
) -> None:
    """Test adding the products missing from the last order to the basket."""
    await setup_integration(hass, mock_config_entry)

    with patch.object(
        mock_config_entry.runtime_data.basket, "async_add_products"
    ) as mock_add:
        response = await hass.services.async_call(
            DOMAIN,
            JumboService.ADD_MISSING_TO_BASKET,
            {
                ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
                JumboServiceArgument.INCLUDE_SUBSTITUTED: include_substituted,
            },
            blocking=True,
            return_response=True,
        )

    mock_add.assert_awaited_once_with(added)
    assert response == snapshot


async def test_add_missing_to_basket_in_one_request(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_jumbo: MagicMock
) -> None:
    """Test that missing products not in the basket are added in one request."""
    await setup_integration(hass, mock_config_entry)

    await hass.services.async_call(
        DOMAIN,
        JumboService.ADD_MISSING_TO_BASKET,
        {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id},
        blocking=True,
    )

    mock_jumbo.add_basket_lines.assert_awaited_once_with(
        [NewBasketLine(sku="771364CAN", quantity=2)]
    )


@pytest.mark.parametrize(
    ("status", "order", "translation_key"),
    [
        pytest.param(
            OrderStatus.UNCOLLECTED,
            load_fixture("order.json"),
            "no_delivered_order",
            id="not_delivered",
        ),
        pytest.param(
            OrderStatus.COMPLETED,
            {"orderId": 1234490, "items": []},
            "nothing_missing",
            id="nothing_missing",
        ),
    ],
)
async def test_add_missing_to_basket_nothing_to_add(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    orders: dict[OrderStatusCategory, OrderPage],
    status: OrderStatus,
    order: dict[str, Any],
    translation_key: str,
) -> None:
    """Test adding missing products without a delivered order or anything missing."""
    orders[OrderStatusCategory.CLOSED].orders[-1].status = status
    mock_jumbo.get_order.return_value = Order.from_dict(order)
    await setup_integration(hass, mock_config_entry)

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN,
            JumboService.ADD_MISSING_TO_BASKET,
            {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id},
            blocking=True,
        )

    assert err.value.translation_key == translation_key
    mock_jumbo.add_basket_lines.assert_not_awaited()


def _lists_pages() -> list[CustomerProductLists]:
    """Return the favourites and three own lists in two pages, two of one name."""
    first = load_fixture("lists.json")
    first["customerLists"]["total"] = 3
    second = deepcopy(first)
    duplicate = deepcopy(first["customerLists"]["items"][1])
    duplicate["id"] = "list-3"
    second["customerLists"]["items"] = [duplicate]
    return [
        CustomerProductLists.from_dict(first),
        CustomerProductLists.from_dict(second),
    ]


@pytest.mark.parametrize(
    ("name", "list_id"),
    [
        pytest.param("Weekboodschappen", "list-1", id="own_list"),
        pytest.param("  weekBOODSCHAPPEN ", "list-1", id="case_and_spaces"),
        pytest.param("favorieten", "list-fav", id="favourites"),
    ],
)
async def test_add_list_to_basket_by_name(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    name: str,
    list_id: str,
) -> None:
    """Test adding a list by its name, across all pages of lists."""
    await setup_integration(hass, mock_config_entry)
    # The price poll at setup reads the favourites list
    mock_jumbo.reset_mock()
    mock_jumbo.get_product_lists.side_effect = _lists_pages()

    response = await hass.services.async_call(
        DOMAIN,
        JumboService.ADD_LIST_TO_BASKET,
        {
            ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
            JumboServiceArgument.LIST_NAME: name,
        },
        blocking=True,
        return_response=True,
    )

    assert mock_jumbo.get_product_lists.await_args_list == [
        call(offset=0, limit=25),
        call(offset=2, limit=25),
    ]
    mock_jumbo.get_product_list_skus.assert_awaited_once_with(list_id)
    assert response["list_id"] == list_id


@pytest.mark.parametrize(
    ("name", "translation_key", "placeholders"),
    [
        pytest.param(
            "Kerst",
            "list_name_not_found",
            {
                "name": "Kerst",
                "lists": "Favorieten, Weekboodschappen, Feestje, Feestje",
            },
            id="not_found",
        ),
        pytest.param(
            "Feestje",
            "list_name_ambiguous",
            {"name": "Feestje", "ids": "list-2, list-3"},
            id="ambiguous",
        ),
    ],
)
async def test_add_list_to_basket_by_invalid_name(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    name: str,
    translation_key: str,
    placeholders: dict[str, str],
) -> None:
    """Test a list name that matches no list or more than one."""
    await setup_integration(hass, mock_config_entry)
    # The price poll at setup reads the favourites list
    mock_jumbo.reset_mock()
    mock_jumbo.get_product_lists.side_effect = _lists_pages()

    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(
            DOMAIN,
            JumboService.ADD_LIST_TO_BASKET,
            {
                ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id,
                JumboServiceArgument.LIST_NAME: name,
            },
            blocking=True,
        )

    assert err.value.translation_key == translation_key
    assert err.value.translation_placeholders == placeholders
    mock_jumbo.get_product_list_skus.assert_not_awaited()


@pytest.mark.parametrize(
    "data",
    [
        pytest.param({}, id="none"),
        pytest.param(
            {
                JumboServiceArgument.LIST_ID: "list-1",
                JumboServiceArgument.LIST_NAME: "Weekboodschappen",
            },
            id="both",
        ),
    ],
)
async def test_add_list_to_basket_invalid_input(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_jumbo: MagicMock,
    data: dict[str, str],
) -> None:
    """Test that exactly one of list ID or list name is needed."""
    await setup_integration(hass, mock_config_entry)
    # The price poll at setup reads the favourites list
    mock_jumbo.reset_mock()

    with pytest.raises(probatio.Invalid):
        await hass.services.async_call(
            DOMAIN,
            JumboService.ADD_LIST_TO_BASKET,
            {ATTR_CONFIG_ENTRY_ID: mock_config_entry.entry_id, **data},
            blocking=True,
        )

    mock_jumbo.get_product_list_skus.assert_not_awaited()
