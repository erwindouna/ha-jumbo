"""Config flow for the Jumbo integration."""

from collections.abc import Mapping
import re
from typing import TYPE_CHECKING, Any
from urllib.parse import unquote

from aiojumbo import (
    AuthorizationRequest,
    JumboAuthenticationError,
    JumboConnectionError,
    JumboError,
    Tokens,
    async_request_tokens,
    create_authorization_request,
)
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlowWithReload,
)
from homeassistant.const import CONF_TOKEN, CURRENCY_EURO
from homeassistant.core import callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    BooleanSelector,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    TextSelector,
    TextSelectorConfig,
)
import probatio

from .const import (
    CONF_DELIVERY_SLOTS,
    CONF_MONTHLY_BUDGET,
    CONF_PREFER_PREVIOUSLY_BOUGHT,
    CONF_PRICE_POLL,
    CONF_PRICE_TRACKING,
    CONF_SHOW_IN_SIDEBAR,
    CONF_SORT_BY_DEPARTMENT,
    CONF_TRACK_FAVOURITES,
    DEFAULT_DELIVERY_SLOTS,
    DEFAULT_MONTHLY_BUDGET,
    DEFAULT_PREFER_PREVIOUSLY_BOUGHT,
    DEFAULT_PRICE_POLL,
    DEFAULT_PRICE_TRACKING,
    DEFAULT_SHOW_IN_SIDEBAR,
    DEFAULT_SORT_BY_DEPARTMENT,
    DEFAULT_TRACK_FAVOURITES,
    DOMAIN,
    LOGGER,
    PricePoll,
)

CONF_REDIRECT = "redirect"
HELP_URL = "https://github.com/erwindouna/ha-jumbo#logging-in"

STEP_LOGIN_SCHEMA = probatio.Schema(
    {probatio.Required(CONF_REDIRECT): TextSelector(TextSelectorConfig(multiline=True))}
)
OPTIONS_SCHEMA = probatio.Schema(
    {
        probatio.Required(
            CONF_PREFER_PREVIOUSLY_BOUGHT, default=DEFAULT_PREFER_PREVIOUSLY_BOUGHT
        ): BooleanSelector(),
        probatio.Required(
            CONF_SORT_BY_DEPARTMENT, default=DEFAULT_SORT_BY_DEPARTMENT
        ): BooleanSelector(),
        probatio.Required(
            CONF_PRICE_TRACKING, default=DEFAULT_PRICE_TRACKING
        ): BooleanSelector(),
        probatio.Required(CONF_PRICE_POLL, default=DEFAULT_PRICE_POLL): SelectSelector(
            SelectSelectorConfig(
                options=[poll.value for poll in PricePoll],
                translation_key=CONF_PRICE_POLL,
            )
        ),
        probatio.Required(
            CONF_SHOW_IN_SIDEBAR, default=DEFAULT_SHOW_IN_SIDEBAR
        ): BooleanSelector(),
        probatio.Required(
            CONF_DELIVERY_SLOTS, default=DEFAULT_DELIVERY_SLOTS
        ): BooleanSelector(),
        probatio.Required(
            CONF_MONTHLY_BUDGET, default=DEFAULT_MONTHLY_BUDGET
        ): NumberSelector(
            NumberSelectorConfig(
                min=0,
                step=1,
                mode=NumberSelectorMode.BOX,
                unit_of_measurement=CURRENCY_EURO,
            )
        ),
        probatio.Required(
            CONF_TRACK_FAVOURITES, default=DEFAULT_TRACK_FAVOURITES
        ): BooleanSelector(),
    }
)

_PARAMETER = r"[?&]{}=([^&#\s'\"<>]+)"
_CODE = re.compile(_PARAMETER.format("code"))
_STATE = re.compile(_PARAMETER.format("state"))


def _code_and_state(pasted: str) -> tuple[str, str | None]:
    """Find the login code in whatever was copied from the browser.

    Without an address in the text, the text itself is taken as the code.
    """
    if (code := _CODE.search(pasted)) is None:
        return pasted.strip().strip("'\"`"), None
    state = _STATE.search(pasted)
    return unquote(code[1]), unquote(state[1]) if state else None


class JumboConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Jumbo."""

    VERSION = 1

    _request: AuthorizationRequest | None = None

    @staticmethod
    @callback
    def async_get_options_flow(_config_entry: ConfigEntry) -> JumboOptionsFlow:
        """Return the options flow."""
        return JumboOptionsFlow()

    async def _async_login(
        self, user_input: dict[str, Any], errors: dict[str, str]
    ) -> Tokens | None:
        """Finish the login with the address the browser ended on."""
        if TYPE_CHECKING:
            assert self._request is not None
        code, state = _code_and_state(user_input[CONF_REDIRECT])
        if state is not None and state != self._request.state:
            errors["base"] = "wrong_state"
            return None
        try:
            tokens = await async_request_tokens(
                async_get_clientsession(self.hass), self._request, code
            )
        except JumboAuthenticationError:
            # A code can be used once; the next attempt needs a new login
            self._request = None
            errors["base"] = "invalid_auth"
        except JumboConnectionError:
            errors["base"] = "cannot_connect"
        except JumboError:
            LOGGER.exception("Unexpected answer from Jumbo")
            errors["base"] = "unknown"
        else:
            if tokens.customer_id is not None:
                return tokens
            self._request = None
            errors["base"] = "unknown"
        return None

    def _async_show_login(
        self, step_id: str, errors: dict[str, str]
    ) -> ConfigFlowResult:
        if self._request is None:
            self._request = create_authorization_request()
        return self.async_show_form(
            step_id=step_id,
            data_schema=STEP_LOGIN_SCHEMA,
            description_placeholders={"url": self._request.url, "help_url": HELP_URL},
            errors=errors,
        )

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Let the user log in at Jumbo and paste where the login ended."""
        errors: dict[str, str] = {}
        if user_input is not None and (
            tokens := await self._async_login(user_input, errors)
        ):
            await self.async_set_unique_id(tokens.customer_id)
            self._abort_if_unique_id_configured()
            return self.async_create_entry(
                title="Jumbo", data={CONF_TOKEN: tokens.to_dict()}
            )
        return self._async_show_login("user", errors)

    async def async_step_reauth(
        self, entry_data: Mapping[str, Any]
    ) -> ConfigFlowResult:
        """Start the login again when Jumbo no longer accepts the tokens."""
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Let the user log in again with the same account."""
        errors: dict[str, str] = {}
        if user_input is not None and (
            tokens := await self._async_login(user_input, errors)
        ):
            await self.async_set_unique_id(tokens.customer_id)
            self._abort_if_unique_id_mismatch(reason="wrong_account")
            return self.async_update_reload_and_abort(
                self._get_reauth_entry(),
                data_updates={CONF_TOKEN: tokens.to_dict()},
            )
        return self._async_show_login("reauth_confirm", errors)


class JumboOptionsFlow(OptionsFlowWithReload):
    """Handle the options of a Jumbo entry."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Let the user choose matching, sorting, what is watched and the sidebar."""
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(
                OPTIONS_SCHEMA, self.config_entry.options
            ),
        )
