# Jumbo for Home Assistant

Unofficial Home Assistant integration for the Dutch supermarket Jumbo: your basket as a to-do list, your
orders as sensors, actions for automations and a shop card for your dashboard.

> [!IMPORTANT]
> This integration is unofficial. It is not affiliated with, endorsed by or supported by Jumbo. "Jumbo" is a
> trademark of its owner. The integration talks to the service behind the Jumbo app, which is not a public
> API: it can change or stop working at any time. Use it at your own risk.

## What it does

- Shows your basket in Home Assistant and lets you add and remove products, from a to-do list, from
  automations, with your voice assistant or from the dashboard card.
- Follows your next order: status, delivery slot, total and, on the day of a home delivery, the expected
  time of arrival.
- Shows the date and total of your last order.
- Keeps track of what you spend on online orders, per day, for statistics graphs.
- Adds a dashboard card to search products (with images), browse what you bought before and your lists,
  and fill your basket.

The integration never places an order. Checking out is done in the Jumbo app or on the website.

## Installation

You need Home Assistant 2026.10 or newer.

1. In Home Assistant, open the Marketplace (or HACS).
2. Open the menu and choose **Custom repositories**.
3. Add `https://github.com/erwindouna/ha-jumbo` with the type **Integration**.
4. Search for **Jumbo**, install it and restart Home Assistant.

Manual installation: copy the `custom_components/jumbo` folder of a release to the `custom_components`
folder of your Home Assistant configuration and restart Home Assistant.

## Logging in

Jumbo has no login for other apps, so you log in the way the Jumbo app does and hand the result to Home
Assistant. Do this on a computer; you need the developer tools of your browser.

1. Go to **Settings** > **Devices & services** > **Add integration** and choose **Jumbo**.
2. Open the developer tools of your browser (F12) and select the **Network** tab. Enable **Preserve log**
   (Chrome, Edge) or **Persist logs** (Firefox).
3. Select the **Jumbo login page** link in the dialog. It opens in a new tab: open the developer tools
   there as well, before you log in.
4. Log in with your Jumbo account.
5. The login ends on an address that starts with `jumbo://callbacks/login?code=`. Only the Jumbo app can
   open it, so the browser shows nothing or an error. Find the address in the network tab (the last
   request, shown as cancelled or blocked, or the `Location` header of the response before it) or in the
   console, and copy the full address.
6. Paste the address in the dialog in Home Assistant and submit.

The address can be used once and only for a short time. If Home Assistant does not accept it, select the
link again and paste the new address.

Home Assistant keeps the login valid by itself. If Jumbo ends the session, Home Assistant asks you to log
in again; use the same Jumbo account.

## Entities

All entities belong to one service device named after the config entry.

| Entity | Type | Description |
| --- | --- | --- |
| Basket | To-do list | The products in your basket. |
| Basket products | Sensor | The number of different products in your basket. |
| Basket total | Sensor | What the basket costs, in euros. |
| Minimum order amount reached | Binary sensor | Whether the basket is large enough for home delivery. |
| Next order status | Sensor | The status of your next order, for example open or ready for delivery. |
| Next order delivery start | Sensor | The start of the delivery or collection slot. |
| Next order delivery end | Sensor | The end of the delivery or collection slot. |
| Next order total | Sensor | The amount of your next order, in euros. |
| Next order expected arrival from | Sensor | The start of the expected time of arrival of a home delivery. |
| Next order expected arrival until | Sensor | The end of the expected time of arrival of a home delivery. |
| Next order stops ahead | Sensor | The number of deliveries before yours. |
| Last order date | Sensor | The delivery date of your last order. |
| Last order total | Sensor | The amount of your last order, in euros. |
| Spent this month | Sensor | What your completed online orders of this month cost, in euros. |

The next order is the order that is being processed or on its way; without one, it is the first order
you can still change. The expected arrival and the stops ahead are only known shortly before and during a
home delivery.

### Spending statistics

The integration imports what you spend on online orders into the long-term statistics of Home Assistant,
as the statistic **Jumbo online orders** (`jumbo:spent_<Jumbo customer id>`). Show it with a
**Statistics graph** card, with the period set to day, week or month and the type set to change.

- Only completed orders count, with the amount you paid. Cancelled, rejected and uncollected orders do not.
- An order counts on the day it was delivered or collected, as a Dutch date. The rows are placed at
  midnight in the time zone of Home Assistant, so a graph shows the order on that same date.
- The first time, all your orders are imported. After that, the orders of this month and last month are
  read and imported again every hour, so a late change is picked up without counting anything twice.
- The statistic belongs to your Jumbo account, so its history stays when you remove the integration and
  add the same account again.
- In-store purchases are not included.
- The statistics need the recorder, which is on by default. Without it, only the sensor is available.

### The basket as a to-do list

- Add an item to put a product in your basket. Type a name ("halfvolle melk"), a barcode or a SKU; for a
  name the first product Jumbo finds is added.
- Complete or delete an item to remove the product from your basket.
- Items cannot be renamed.

### Updates

The basket is read every 5 minutes. Orders are read every 30 minutes, every 15 minutes while there is an
order you can still change, and every 5 minutes while an order is being processed or on its way. Changes
you make through Home Assistant show at once.

## Actions

Every action needs the Jumbo account (`config_entry_id`) to use.

| Action | Description |
| --- | --- |
| `jumbo.add_product` | Adds a product to the basket. Pass exactly one of `sku`, `barcode` or `name`, and optionally `quantity` (default 1). |
| `jumbo.remove_product` | Removes the product with `sku` from the basket. |
| `jumbo.empty_basket` | Removes everything from the basket. |
| `jumbo.search_products` | Searches for `query` and returns up to `limit` (default 10) products as response data. |

Example: add milk when you scan the empty carton.

```yaml
action: jumbo.add_product
data:
  config_entry_id: 01JXXXXXXXXXXXXXXXXXXXXXXX
  barcode: "{{ trigger.event.data.barcode }}"
```

## Dashboard card

![Searching products in the card](docs/images/card-search.png)

The integration comes with its own card; there is nothing extra to install. Add it to a dashboard with
the card picker (search for "Jumbo") or in YAML:

```yaml
type: custom:jumbo-card
```

With more than one Jumbo account, tell the card which one to use:

```yaml
type: custom:jumbo-card
entry_id: 01JXXXXXXXXXXXXXXXXXXXXXXX
```

If the card does not show after installing or updating, refresh your browser.

## Diagnostics and problems

Download the diagnostics of the integration from its page in **Settings** > **Devices & services**. Tokens,
your customer number, addresses and order numbers are left out. Add them to an
[issue](https://github.com/erwindouna/ha-jumbo/issues) when something does not work.

## Removing the integration

Remove the Jumbo entry in **Settings** > **Devices & services**, then remove the integration in the
Marketplace (or HACS) and restart Home Assistant.

## Development

```bash
uv sync
uv run pytest
uv run ruff check .
uv run ruff format --check .
uv run mypy
uv run prek run --all-files
```

The Python client is [aiojumbo](https://github.com/erwindouna/aiojumbo). The source of the card is in
`card/`; its build writes `custom_components/jumbo/frontend/jumbo-card.js`.

## License

MIT, see [LICENSE](LICENSE).
