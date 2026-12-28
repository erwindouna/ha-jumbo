"""Config flow for the Jumbo integration."""

from collections.abc import Mapping
from html.parser import HTMLParser
import re
from typing import TYPE_CHECKING, Any
from urllib.parse import unquote

from aiojumbo import (
    AuthorizationRequest,
    Jumbo,
    JumboAuthenticationError,
    JumboConnectionError,
    JumboError,
    Tokens,
    async_request_tokens,
    create_authorization_request,
)
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigEntryState,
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
    SelectOptionDict,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TextSelectorConfig,
)
import probatio
from yarl import URL

from .const import (
    CONF_DELIVERY_SLOTS,
    CONF_MONTHLY_BUDGET,
    CONF_PREFER_PREVIOUSLY_BOUGHT,
    CONF_PRICE_POLL,
    CONF_PRICE_TRACKING,
    CONF_SHOW_IN_SIDEBAR,
    CONF_SORT_BY_DEPARTMENT,
    CONF_STORE,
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
from .store import StoreChoices, async_store_choices, postal_code, store_label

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

_PARAMETER = r"[?&]{}=([^&#\s'\"`<>]+)"
_CODE = re.compile(_PARAMETER.format("code"))
_STATE = re.compile(_PARAMETER.format("state"))


class _FormInputParser(HTMLParser):
    """Extract hidden input values from Auth0's form_post HTML page."""

    def __init__(self) -> None:
        super().__init__()
        self.fields: dict[str, str] = {}

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag == "input":
            attr_map = dict(attrs)
            if (name := attr_map.get("name")) and (value := attr_map.get("value")):
                self.fields[name] = value


def _form_post_url(url: str) -> str:
    """Use Auth0's form_post response mode so the code stays in the page DOM."""
    return str(URL(url).update_query(response_mode="form_post"))


def _code_and_state(pasted: str) -> tuple[str, str | None]:
    """Find the login code in whatever was copied from the browser.

    Accepts Auth0's form_post HTML (page source or <form>/<input> markup),
    a jumbo://callbacks/login?code=... redirect URL (with optional surrounding
    text), or the code itself.
    """
    if "<input" in pasted.lower():
        parser = _FormInputParser()
        parser.feed(pasted)
        if code := parser.fields.get("code"):
            return code.strip(), parser.fields.get("state")
    if (code_match := _CODE.search(pasted)) is None:
        return pasted.strip().strip("'\"`"), None
    state_match = _STATE.search(pasted)
    return unquote(code_match[1]), unquote(state_match[1]) if state_match else None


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
            description_placeholders={
                "url": _form_post_url(self._request.url),
                "help_url": HELP_URL,
            },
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

    _known: frozenset[str] = frozenset()

    def _client(self) -> tuple[Jumbo, bool]:
        """Return the client of the loaded entry, else one without a login."""
        if self.config_entry.state is ConfigEntryState.LOADED:
            return self.config_entry.runtime_data.client, True
        return Jumbo(session=async_get_clientsession(self.hass)), False

    async def _async_find_store(
        self, client: Jumbo, chosen: str, known: frozenset[str], errors: dict[str, str]
    ) -> str | None:
        """Return the id of the store chosen by id or by its page on jumbo.com."""
        if chosen in known:
            return chosen
        try:
            store = await (
                client.get_store_by_slug(chosen)
                if "/" in chosen
                else client.get_store(chosen)
            )
        except JumboConnectionError:
            errors["base"] = "cannot_connect"
            return None
        except JumboError:
            LOGGER.exception("Unexpected answer from Jumbo")
            errors["base"] = "unknown"
            return None
        if store is None:
            errors[CONF_STORE] = "store_not_found"
            return None
        return store.store_id

    async def _async_near_postal_code(
        self, client: Jumbo, found: tuple[str, int], errors: dict[str, str]
    ) -> tuple[float, float] | None:
        """Return the location of an address, to list the stores near it."""
        try:
            addresses = await client.search_address(*found)
        except JumboConnectionError:
            errors["base"] = "cannot_connect"
            return None
        except JumboError:
            LOGGER.exception("Unexpected answer from Jumbo")
            errors["base"] = "unknown"
            return None
        address = next(
            (
                address
                for address in addresses
                if address.latitude is not None and address.longitude is not None
            ),
            None,
        )
        if address is None:
            errors[CONF_STORE] = "address_not_found"
            return None
        if TYPE_CHECKING:
            assert address.latitude is not None
            assert address.longitude is not None
        return address.latitude, address.longitude

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Let the user choose matching, sorting, what is watched and the store."""
        errors: dict[str, str] = {}
        client, logged_in = self._client()
        current = self.config_entry.options.get(CONF_STORE)
        location: tuple[float, float] | None = None
        if user_input is not None:
            options = {
                key: value for key, value in user_input.items() if key != CONF_STORE
            }
            chosen = str(user_input.get(CONF_STORE, "")).strip()
            if not chosen:
                return self.async_create_entry(data=options)
            if (found := postal_code(chosen)) is not None:
                location = await self._async_near_postal_code(client, found, errors)
            elif store_id := await self._async_find_store(
                client, chosen, self._known, errors
            ):
                return self.async_create_entry(data={**options, CONF_STORE: store_id})
        choices = await async_store_choices(
            self.hass,
            client,
            current=current,
            logged_in=logged_in,
            latitude=location[0] if location else None,
            longitude=location[1] if location else None,
        )
        self._known = frozenset(store.store_id for store in choices.stores)
        values = dict(user_input or self.config_entry.options)
        if location is not None:
            values[CONF_STORE] = choices.stores[0].store_id if choices.stores else None
        elif user_input is None:
            values[CONF_STORE] = current or choices.suggested
        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(
                _options_schema(choices), values
            ),
            errors=errors,
        )


def _options_schema(choices: StoreChoices) -> probatio.Schema:
    return OPTIONS_SCHEMA.extend(
        {
            probatio.Optional(CONF_STORE): SelectSelector(
                SelectSelectorConfig(
                    options=[
                        SelectOptionDict(value=store.store_id, label=store_label(store))
                        for store in choices.stores
                    ],
                    custom_value=True,
                    mode=SelectSelectorMode.DROPDOWN,
                )
            )
        }
    )
