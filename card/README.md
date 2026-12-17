# Jumbo card

The dashboard card of the Jumbo integration: search products, manage the basket, and browse
previously bought products and lists. It is written in TypeScript with [Lit](https://lit.dev) and
bundled to a single ES module, `custom_components/jumbo/frontend/jumbo-card.js`, which is committed
and served by the integration.

The card talks to the integration through its websocket commands (`jumbo/search`,
`jumbo/suggestions`, `jumbo/product`, `jumbo/basket/subscribe`, `jumbo/basket/set_quantity`, `jumbo/earlier_bought`,
`jumbo/lists`, `jumbo/list`) and, for the "Add all to basket" button of a list, the
`jumbo.add_list_to_basket` action (`call_service` with `return_response`). Errors of that action arrive
already translated by Home Assistant and are shown as they are.

## Use

```yaml
type: custom:jumbo-card
entry_id: 0123456789abcdef # optional, only needed with more than one Jumbo account
```

Theme variables the card adds on top of the Home Assistant theme:

| Variable                       | Default                | Used for                        |
| ------------------------------ | ---------------------- | ------------------------------- |
| `--jumbo-card-accent-color`    | `--primary-color`      | Buttons, steppers, active tab   |
| `--jumbo-card-on-accent-color` | `--text-primary-color` | Text and icons on the accent    |
| `--jumbo-card-promo-color`     | `#fdc513`              | Offer badge and promo price     |
| `--jumbo-card-on-promo-color`  | `#1c1c1c`              | Text on the promo color         |
| `--jumbo-card-tile-width`      | `136px`                | Minimum width of a product tile |

## Develop

Node 24 and npm are needed.

```sh
cd card
npm ci
npm run demo         # demo page on http://127.0.0.1:5180 (PORT=... to change)
npm run watch        # rebuild the bundle on every change
```

The demo mounts the card with a fake `hass` (`demo/fake-hass.ts`) that answers the websocket
commands from invented products with locally generated pictures, so no Home Assistant and no Jumbo
account are needed. The links at the top of the page switch theme, language and scenario (empty
account, failing basket changes, integration not set up or not loaded). The same options are URL
parameters: `theme`, `lang`, `scenario`, `accent` and `delay` (milliseconds of simulated latency).

## Check and build

```sh
npm run typecheck
npm run lint         # eslint and prettier --check
npm run format       # prettier --write
npm test             # vitest with happy-dom
npm run build        # writes ../custom_components/jumbo/frontend/jumbo-card.js
```

Commit the bundle together with the source change. The `Card` workflow fails when the committed
bundle differs from a fresh build.

## Screenshots

```sh
npm run screenshots              # all, into demo/screenshots/
npm run screenshots -- basket    # only the named ones
```

This drives the demo with `playwright-core` and a Chromium that Playwright downloaded earlier
(`~/.cache/ms-playwright`); set `CHROMIUM_PATH` to use another browser.

## Layout

- `src/types.ts`: the websocket contract and the part of `hass` the card uses.
- `src/data/`: `api.ts` (commands and error mapping), `basket-store.ts` (subscription, optimistic
  changes, rollback, resubscribing), `paged-loader.ts` ("load more"), `quantity.ts` (step, minimum,
  maximum).
- `src/i18n.ts`, `src/format.ts`: English and Dutch texts, price formatting.
- `src/components/`: stepper, product tile and grid, and the four views.
- `src/jumbo-card.ts`, `src/editor.ts`: the card and its visual editor.
- `test/`: unit tests with a mocked `hass` (`test/helpers.ts`).
