"""Fixtures for the Jumbo tests."""

from collections.abc import Generator
from unittest.mock import AsyncMock, MagicMock, patch

from aiojumbo import (
    AuthorizationRequest,
    Basket,
    Customer,
    CustomerProductLists,
    CustomerPromotion,
    DeliveryDay,
    EarlierBoughtProducts,
    Order,
    OrderEta,
    OrderPage,
    OrderStatusCategory,
    Product,
    ProductDetail,
    ProductList,
    ProductSearch,
    Recipe,
    RecipeSearch,
    SearchSuggestions,
    ShoppingList,
    StoreDetail,
    StoreSearch,
    Tokens,
)
from homeassistant.const import CONF_TOKEN
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.syrupy import HomeAssistantSnapshotExtension
from syrupy.assertion import SnapshotAssertion

from custom_components.jumbo.const import DOMAIN

from . import load_fixture

CUSTOMER_ID = "12345"
TOKENS = Tokens(
    access_token="access-1",
    refresh_token="refresh-1",
    expires_at=1797500000.0,
    customer_id=CUSTOMER_ID,
)
AUTHORIZATION_REQUEST = AuthorizationRequest(
    url="https://auth.example.com/authorize?state=state-1",
    state="state-1",
    code_verifier="verifier-1",
)
REDIRECT = "jumbo://callbacks/login?code=code-1&state=state-1"


@pytest.fixture
def snapshot(snapshot: SnapshotAssertion) -> SnapshotAssertion:
    """Return the snapshot assertion with the Home Assistant extension.

    Which of the two plugins that define this fixture wins depends on their load order.
    """
    return snapshot.use_extension(HomeAssistantSnapshotExtension)


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations: None) -> None:
    """Enable custom integrations in every test."""


@pytest.fixture
def mock_config_entry() -> MockConfigEntry:
    """Return a Jumbo config entry."""
    return MockConfigEntry(
        domain=DOMAIN,
        title="Jumbo",
        unique_id=CUSTOMER_ID,
        data={CONF_TOKEN: TOKENS.to_dict()},
        entry_id="01JUMBO0000000000000000000",
    )


@pytest.fixture
def orders() -> dict[OrderStatusCategory, OrderPage]:
    """Return the orders per status category; tests may change them before setup."""
    return {
        OrderStatusCategory(category): OrderPage.from_dict(page)
        for category, page in load_fixture("orders.json").items()
    }


@pytest.fixture
def mock_jumbo_class() -> Generator[MagicMock]:
    """Mock the Jumbo client class, to read what the client was created with."""
    with (
        patch("custom_components.jumbo.Jumbo", autospec=True) as mock_class,
        patch("custom_components.jumbo.config_flow.Jumbo", mock_class),
    ):
        yield mock_class


@pytest.fixture
def mock_jumbo(
    mock_jumbo_class: MagicMock, orders: dict[OrderStatusCategory, OrderPage]
) -> MagicMock:
    """Mock the Jumbo client."""
    search = ProductSearch.from_dict(load_fixture("search.json"))
    earlier_bought = load_fixture("earlier_bought.json")

    async def get_orders(
        status_category: OrderStatusCategory, *, offset: int = 0, limit: int = 5
    ) -> OrderPage:
        return orders[status_category]

    client: MagicMock = mock_jumbo_class.return_value
    client.get_basket.return_value = Basket.from_dict(load_fixture("basket.json"))
    client.get_orders.side_effect = get_orders
    client.get_order_eta.return_value = OrderEta.from_dict(load_fixture("eta.json"))
    client.get_order.return_value = Order.from_dict(load_fixture("order.json"))
    client.search.return_value = search
    client.get_product_by_barcode.return_value = search.products[0]
    client.get_products.return_value = [search.products[3]]
    client.get_product.return_value = ProductDetail.from_dict(
        load_fixture("product.json")
    )
    client.get_search_suggestions.return_value = SearchSuggestions.from_dict(
        load_fixture("suggestions.json")
    )
    client.get_product_lists.return_value = CustomerProductLists.from_dict(
        load_fixture("lists.json")
    )
    client.get_product_list.return_value = ProductList.from_dict(
        load_fixture("list.json")
    )
    client.get_earlier_bought_products.return_value = EarlierBoughtProducts(
        products_count=earlier_bought["productsCount"],
        products=[
            Product.from_dict(item["product"]) for item in earlier_bought["items"]
        ],
    )
    client.get_promotions.return_value = [
        CustomerPromotion.from_dict(promotion)
        for promotion in load_fixture("promotions.json")
    ]
    client.get_delivery_periods.return_value = [
        DeliveryDay.from_dict(day) for day in load_fixture("delivery_periods.json")
    ]
    client.get_shopping_list.return_value = ShoppingList.from_dict(
        load_fixture("shopping_list.json")
    )
    changed = Basket.from_dict(load_fixture("basket_changed.json"))
    client.set_basket_quantity.return_value = changed
    client.add_to_basket.return_value = changed
    client.add_basket_lines.return_value = changed
    client.get_product_list_skus.return_value = ["305425PAK", "498518PAK"]
    client.get_product_alternatives.return_value = [
        Product.from_dict(product)
        for product in load_fixture("alternatives.json")["alternatives"]
    ]
    client.swap_basket_line.return_value = changed
    client.search_recipes.return_value = RecipeSearch.from_dict(
        load_fixture("recipes.json")
    )
    client.get_recipe.return_value = Recipe.from_dict(load_fixture("recipe.json"))
    client.update_basket_line.return_value = changed
    client.remove_basket_lines.return_value = changed
    store = StoreDetail.from_dict(load_fixture("store.json"))
    client.get_store.return_value = store
    client.get_store_by_slug.return_value = store
    client.search_stores.return_value = StoreSearch.from_dict(
        load_fixture("stores.json")
    )
    client.get_favorite_store_id.return_value = None
    client.get_customer.return_value = Customer()
    return client


@pytest.fixture
def mock_setup_entry() -> Generator[AsyncMock]:
    """Skip setting up the config entry."""
    with patch(
        "custom_components.jumbo.async_setup_entry", return_value=True
    ) as mock_setup:
        yield mock_setup


@pytest.fixture
def mock_login() -> Generator[AsyncMock]:
    """Mock the login at Jumbo."""
    with (
        patch(
            "custom_components.jumbo.config_flow.create_authorization_request",
            return_value=AUTHORIZATION_REQUEST,
        ),
        patch(
            "custom_components.jumbo.config_flow.async_request_tokens",
            return_value=TOKENS,
        ) as mock_request_tokens,
    ):
        yield mock_request_tokens


@pytest.fixture
def products() -> dict[str, Product]:
    """Return the products Jumbo knows; tests may change them."""
    search = ProductSearch.from_dict(load_fixture("search.json"))
    return {product.sku: product for product in search.products}


@pytest.fixture
def mock_prices(mock_jumbo: MagicMock, products: dict[str, Product]) -> MagicMock:
    """Answer product lookups from the products."""

    async def get_products(skus: list[str]) -> list[Product]:
        return [products[sku] for sku in skus if sku in products]

    mock_jumbo.get_products.side_effect = get_products
    return mock_jumbo
