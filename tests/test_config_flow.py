"""Tests for the Jumbo config flow."""

from unittest.mock import AsyncMock, MagicMock

from aiojumbo import (
    JumboAuthenticationError,
    JumboConnectionError,
    JumboResponseError,
    JumboTimeoutError,
    Tokens,
)
from homeassistant.config_entries import SOURCE_USER
from homeassistant.const import CONF_TOKEN
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.jumbo.config_flow import (
    CONF_REDIRECT,
    HELP_URL,
    _form_post_url,
)
from custom_components.jumbo.const import (
    CONF_DELIVERY_SLOTS,
    CONF_MONTHLY_BUDGET,
    CONF_PREFER_PREVIOUSLY_BOUGHT,
    CONF_PRICE_POLL,
    CONF_PRICE_TRACKING,
    CONF_SHOW_IN_SIDEBAR,
    CONF_SORT_BY_DEPARTMENT,
    CONF_TRACK_FAVOURITES,
    DOMAIN,
    PricePoll,
)

from .conftest import AUTHORIZATION_REQUEST, CUSTOMER_ID, REDIRECT, TOKENS

NEW_TOKENS = Tokens(
    access_token="access-2",
    refresh_token="refresh-2",
    expires_at=1797600000.0,
    customer_id=CUSTOMER_ID,
)


EXPECTED_LOGIN_URL = f"{AUTHORIZATION_REQUEST.url}&response_mode=form_post"
FORM_POST_HTML = (
    "<html><head><title>Submit This Form</title></head>"
    '<body onload="javascript:document.forms[0].submit()">'
    '<form method="post" action="jumbo://callbacks/login">'
    '<input type="hidden" name="state" value="state-1"/>'
    '<input type="hidden" name="code" value="code-1"/>'
    "</form></body></html>"
)


def test_form_post_url_replaces_query_response_mode() -> None:
    """Test switching an authorize URL from query to form_post."""
    assert (
        _form_post_url(
            "https://auth.jumbo.com/authorize?response_type=code&response_mode=query"
        )
        == "https://auth.jumbo.com/authorize?response_type=code&response_mode=form_post"
    )


@pytest.mark.parametrize(
    "pasted",
    [
        pytest.param(FORM_POST_HTML, id="form_post_html"),
        pytest.param(
            '<input value="code-1" name="code" type="hidden">',
            id="form_post_input_only",
        ),
        pytest.param(
            f'<input name="other" value=""> {REDIRECT}',
            id="unrelated_input_falls_back_to_url",
        ),
        pytest.param(REDIRECT, id="address"),
        pytest.param(f"  '{REDIRECT}'\n", id="quoted_with_whitespace"),
        pytest.param(f"`{REDIRECT}`", id="backtick_quoted"),
        pytest.param(f"Request URL {REDIRECT} failed", id="surrounding_text"),
        pytest.param(
            f"Failed to launch '{REDIRECT}' because the scheme "
            "does not have a registered handler.",
            id="console_error",
        ),
        pytest.param(f"Location: {REDIRECT}", id="location_header"),
        pytest.param(
            "jumbo://callbacks/login?state=state-1&code=code-1", id="state_first"
        ),
        pytest.param("jumbo://callbacks/login?code=code-1", id="no_state"),
        pytest.param(" code-1 ", id="code_only"),
        pytest.param('"code-1"', id="quoted_code"),
    ],
)
@pytest.mark.usefixtures("mock_setup_entry")
async def test_user_flow(
    hass: HomeAssistant, mock_login: AsyncMock, pasted: str
) -> None:
    """Test logging in with what can be copied from the browser."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )

    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"
    assert result["description_placeholders"] == {
        "url": EXPECTED_LOGIN_URL,
        "help_url": HELP_URL,
    }

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_REDIRECT: pasted}
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Jumbo"
    assert result["data"] == {CONF_TOKEN: TOKENS.to_dict()}
    assert result["result"].unique_id == CUSTOMER_ID
    assert mock_login.await_args.args[1:] == (AUTHORIZATION_REQUEST, "code-1")


@pytest.mark.parametrize(
    "earlier",
    [
        pytest.param("jumbo://callbacks/login?code=code-0&state=state-0", id="url"),
        pytest.param(
            '<form><input name="code" value="code-0">'
            '<input name="state" value="state-0"></form>',
            id="form_post",
        ),
    ],
)
@pytest.mark.usefixtures("mock_setup_entry")
async def test_user_flow_address_of_earlier_attempt(
    hass: HomeAssistant, mock_login: AsyncMock, earlier: str
) -> None:
    """Test a code of another login is refused without using up the login."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {CONF_REDIRECT: earlier},
    )

    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": "wrong_state"}
    assert result["description_placeholders"] == {
        "url": EXPECTED_LOGIN_URL,
        "help_url": HELP_URL,
    }
    mock_login.assert_not_awaited()

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_REDIRECT: REDIRECT}
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY


@pytest.mark.parametrize(
    ("side_effect", "return_value", "error"),
    [
        pytest.param(JumboAuthenticationError, None, "invalid_auth", id="invalid_auth"),
        pytest.param(JumboConnectionError, None, "cannot_connect", id="connection"),
        pytest.param(JumboTimeoutError, None, "cannot_connect", id="timeout"),
        pytest.param(JumboResponseError("Unexpected"), None, "unknown", id="response"),
        pytest.param(
            None,
            Tokens(access_token="a", refresh_token="r", expires_at=1.0),
            "unknown",
            id="no_customer_id",
        ),
    ],
)
@pytest.mark.usefixtures("mock_setup_entry")
async def test_user_flow_errors(
    hass: HomeAssistant,
    mock_login: AsyncMock,
    side_effect: type[Exception] | Exception | None,
    return_value: Tokens | None,
    error: str,
) -> None:
    """Test the errors of the login and recovering from them."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )
    mock_login.side_effect = side_effect
    mock_login.return_value = return_value

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_REDIRECT: "jumbo://callbacks/login?code=wrong"}
    )

    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"
    assert result["errors"] == {"base": error}
    assert result["description_placeholders"] == {
        "url": EXPECTED_LOGIN_URL,
        "help_url": HELP_URL,
    }

    mock_login.side_effect = None
    mock_login.return_value = TOKENS
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_REDIRECT: REDIRECT}
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY


@pytest.mark.usefixtures("mock_login")
async def test_user_flow_already_configured(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test aborting when the account is already configured."""
    mock_config_entry.add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_REDIRECT: REDIRECT}
    )

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"


@pytest.mark.usefixtures("mock_setup_entry")
async def test_reauth_flow(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_login: AsyncMock
) -> None:
    """Test logging in again."""
    mock_config_entry.add_to_hass(hass)
    mock_login.return_value = NEW_TOKENS
    result = await mock_config_entry.start_reauth_flow(hass)

    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "reauth_confirm"
    assert result["description_placeholders"] == {
        "url": EXPECTED_LOGIN_URL,
        "help_url": HELP_URL,
        "name": "Jumbo",
    }

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_REDIRECT: REDIRECT}
    )

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reauth_successful"
    assert mock_config_entry.data == {CONF_TOKEN: NEW_TOKENS.to_dict()}


@pytest.mark.usefixtures("mock_setup_entry")
async def test_reauth_flow_error(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_login: AsyncMock
) -> None:
    """Test an error while logging in again and recovering from it."""
    mock_config_entry.add_to_hass(hass)
    result = await mock_config_entry.start_reauth_flow(hass)
    mock_login.side_effect = JumboAuthenticationError

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_REDIRECT: "jumbo://callbacks/login?code=wrong"}
    )

    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "reauth_confirm"
    assert result["errors"] == {"base": "invalid_auth"}

    mock_login.side_effect = None
    mock_login.return_value = NEW_TOKENS
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_REDIRECT: REDIRECT}
    )

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reauth_successful"


async def test_reauth_flow_wrong_account(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry, mock_login: AsyncMock
) -> None:
    """Test aborting when logging in again with another account."""
    mock_config_entry.add_to_hass(hass)
    mock_login.return_value = Tokens(
        access_token="access-3",
        refresh_token="refresh-3",
        expires_at=1797600000.0,
        customer_id="67890",
    )
    result = await mock_config_entry.start_reauth_flow(hass)

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_REDIRECT: REDIRECT}
    )

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "wrong_account"
    assert mock_config_entry.data == {CONF_TOKEN: TOKENS.to_dict()}


@pytest.mark.usefixtures("mock_setup_entry", "mock_jumbo")
async def test_options_flow(
    hass: HomeAssistant, mock_config_entry: MockConfigEntry
) -> None:
    """Test turning off the preference for products bought before."""
    mock_config_entry.add_to_hass(hass)

    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "init"

    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_PREFER_PREVIOUSLY_BOUGHT: False}
    )

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert mock_config_entry.options == {
        CONF_PREFER_PREVIOUSLY_BOUGHT: False,
        CONF_PRICE_TRACKING: True,
        CONF_PRICE_POLL: PricePoll.TWICE_DAILY,
        CONF_SHOW_IN_SIDEBAR: True,
        CONF_SORT_BY_DEPARTMENT: True,
        CONF_DELIVERY_SLOTS: False,
        CONF_MONTHLY_BUDGET: 0,
        CONF_TRACK_FAVOURITES: True,
    }


async def test_options_flow_price_tracking(
    hass: HomeAssistant,
    mock_config_entry: MockConfigEntry,
    mock_setup_entry: AsyncMock,
    mock_jumbo: MagicMock,
) -> None:
    """Test changing the price tracking, which reloads the entry."""
    mock_config_entry.add_to_hass(hass)
    await hass.config_entries.async_setup(mock_config_entry.entry_id)
    await hass.async_block_till_done()
    # The setup is mocked, so the client of the entry is set here
    mock_config_entry.runtime_data = MagicMock(client=mock_jumbo)
    mock_setup_entry.reset_mock()

    result = await hass.config_entries.options.async_init(mock_config_entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {CONF_PRICE_TRACKING: False, CONF_PRICE_POLL: PricePoll.DAILY},
    )
    await hass.async_block_till_done()

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert mock_config_entry.options == {
        CONF_PREFER_PREVIOUSLY_BOUGHT: True,
        CONF_PRICE_TRACKING: False,
        CONF_PRICE_POLL: PricePoll.DAILY,
        CONF_SHOW_IN_SIDEBAR: True,
        CONF_SORT_BY_DEPARTMENT: True,
        CONF_DELIVERY_SLOTS: False,
        CONF_MONTHLY_BUDGET: 0,
        CONF_TRACK_FAVOURITES: True,
    }
    mock_setup_entry.assert_awaited_once()
