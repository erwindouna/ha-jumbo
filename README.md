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
  time of arrival. An event entity fires when an order is out for delivery, delivered or cancelled.
- Tells you until when you can still change your order, with a blueprint that reminds you before the
  deadline.
- Shows the date and total of your last order.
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
| Order changeable | Binary sensor | Whether you can still change your first open order. Turns off at the deadline. |
| Order changeable until | Sensor | The deadline to change your first open order. |
| Order | Event | Fires when an order moves to another stage, for example out for delivery or delivered. |
| Next order status | Sensor | The status of your next order, for example open or ready for delivery. |
| Next order delivery start | Sensor | The start of the delivery or collection slot. |
| Next order delivery end | Sensor | The end of the delivery or collection slot. |
| Next order total | Sensor | The amount of your next order, in euros. |
| Next order expected arrival from | Sensor | The start of the expected time of arrival of a home delivery. |
| Next order expected arrival until | Sensor | The end of the expected time of arrival of a home delivery. |
| Next order stops ahead | Sensor | The number of deliveries before yours. |
| Last order date | Sensor | The delivery date of your last order. |
| Last order total | Sensor | The amount of your last order, in euros. |

The next order is the order that is being processed or on its way; without one, it is the first order
you can still change. The expected arrival and the stops ahead are only known shortly before and during a
home delivery.

The first open order is the first order you have placed that has not been processed yet. Jumbo starts
processing it at the deadline; until then you can change it in the Jumbo app or on the website.

### The basket as a to-do list

- Add an item to put a product in your basket. Type a name ("halfvolle melk"), a barcode or a SKU; for a
  name the first product Jumbo finds is added.
- Complete or delete an item to remove the product from your basket.
- Items cannot be renamed.

### The order event

The **Order** event entity fires when one of your orders moves to another stage. The stages follow the
Jumbo app:

| Event type | Meaning |
| --- | --- |
| `open` | The order is placed and can still be changed. |
| `processing` | Jumbo is collecting your groceries. |
| `out_for_delivery` | The home delivery is on its way. |
| `ready_for_collection` | The order is ready to be collected. |
| `delivered` | The home delivery is delivered. |
| `collected` | You collected the order. |
| `cancelled` | The order is cancelled. |
| `not_delivered` | The home delivery could not be delivered. |
| `not_collected` | The order was not collected. |

The event has the attributes `order_id` (order number) and `status` (the status of the order at Jumbo,
as in the **Next order status** sensor). It does not fire for the stages your orders are in when Home
Assistant starts, and it fires once per stage. Example: tell everyone at home when the groceries are on
their way.

```yaml
triggers:
  - trigger: state
    entity_id: event.jumbo_order
    not_from: unavailable
conditions:
  - condition: state
    entity_id: event.jumbo_order
    attribute: event_type
    state: out_for_delivery
actions:
  - action: notify.notify
    data:
      message: "The Jumbo groceries are on their way."
```

### Updates

The basket is read every 5 minutes. Orders are read every 30 minutes, every 15 minutes while there is an
order you can still change and every 5 minutes while an order is being processed. While an order is
arriving (out for delivery, the expected arrival is near, or the delivery or collection slot
has started) orders are read every minute. Changes you make through Home Assistant show at once.

## Blueprints

### Order change reminder

[![Import the blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Ferwindouna%2Fha-jumbo%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fjumbo%2Forder_change_reminder.yaml)

[`order_change_reminder.yaml`](blueprints/automation/jumbo/order_change_reminder.yaml) runs your actions a
set number of hours (default 2) before the deadline to change your order, while the order can still be
changed. Choose the **Order changeable until** sensor and the **Order changeable** binary sensor of your
account, and what to do, for example a notification to your phone. By default it creates a
notification in Home Assistant. The time of the deadline is available as `{{ cutoff_time }}`:

```yaml
action: notify.mobile_app_your_phone
data:
  title: Jumbo
  message: "Anything to add? You can change your order until {{ cutoff_time }}."
```

To import it by hand, go to **Settings** > **Automations & scenes** > **Blueprints** > **Import blueprint**
and paste `https://github.com/erwindouna/ha-jumbo/blob/main/blueprints/automation/jumbo/order_change_reminder.yaml`.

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
