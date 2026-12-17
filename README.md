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
- Adds a dashboard card to search products (with images), browse what you bought before and your lists,
  and fill your basket. Tap a product for its details: price, ingredients, allergens and Nutri-Score.
  Put a whole list in your basket with one tap.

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

The next order is the order that is being processed or on its way; without one, it is the first order
you can still change. The expected arrival and the stops ahead are only known shortly before and during a
home delivery.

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
| `jumbo.add_product` | Adds a product to the basket. Pass exactly one of `sku`, `barcode` or `name`, and optionally `quantity` (default 1). Returns the `product` and how many are in the basket now (`quantity`) as response data. |
| `jumbo.remove_product` | Removes the product with `sku` from the basket, or with `quantity` only that many of it. |
| `jumbo.empty_basket` | Removes everything from the basket. |
| `jumbo.search_products` | Searches for `query` and returns up to `limit` (default 10) products as response data. |
| `jumbo.get_product` | Returns the details of a product as response data: price, image, ingredients, allergens (`contains`, `may_contain`), Nutri-Score, description, storage, origin and barcode. Pass exactly one of `sku` or `barcode`. |
| `jumbo.add_list_to_basket` | Adds all products of the product list `list_id` to the basket, in the quantities of the list (1 for products the list gives no count for, such as weighed ones). Products already in the basket get the list quantity on top. Products that cannot be ordered now are skipped. Optionally returns the `list` title and the `added` (`sku`, `title`, `quantity`) and `skipped` (`sku`, `title`) products as response data. |

Example: add milk when you scan the empty carton.

```yaml
action: jumbo.add_product
data:
  config_entry_id: 01JXXXXXXXXXXXXXXXXXXXXXXX
  barcode: "{{ trigger.event.data.barcode }}"
```

## Blueprints

### Scan a tag to add a product

[![Open your Home Assistant instance and show the blueprint import dialog with a specific blueprint pre-filled.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Ferwindouna%2Fha-jumbo%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fjumbo%2Fscan_tag_add_product.yaml)

Stick an NFC tag on the coffee jar or inside the cupboard, and scan it with your phone when you take the
last one. The product goes into your basket and your phone gets a notification with its name and image
and an Undo button, which works for 10 minutes (adjustable).

1. Write a tag with the companion app (Settings > Tags > Add tag), and note its ID.
2. Find the product: the barcode (EAN) on the package, or the SKU from the dashboard card or
   `jumbo.search_products`.
3. Import the blueprint with the button above and create an automation from it for each tag.

The dashboard card has no scan button: the barcode scanner of the companion app only hands its result
to Home Assistant's own dialogs, not to custom cards.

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

Tap the name or image of a product, in the search results, your basket, previously bought or a list,
to open its details: image, price, Nutri-Score, allergens, ingredients, description and storage, with
a stepper to change the quantity in your basket. Jumbo does not have a Nutri-Score for every product.

Open a list and tap **Add all to basket** to put all of its products in your basket at once, through
the `jumbo.add_list_to_basket` action. The card tells you how many products were added and how many
were skipped because they cannot be ordered now.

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
