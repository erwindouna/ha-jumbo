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
- Shows the shopping list of the Jumbo app as a to-do list, to tick off in the store.
- Follows your next order: status, delivery slot, total and, on the day of a home delivery, the expected
  time of arrival. An event entity fires when an order is out for delivery, delivered or cancelled.
- Tells you until when you can still change your order, with a blueprint that reminds you before the
  deadline.
- Shows the date and total of your last order, and which products of it were not delivered or were
  replaced, with an action to put the missing products back in your basket.
- Puts your deliveries and pickups in a calendar: the orders to come and the ones you received.
- Keeps track of what you spend on online orders, per day, for statistics graphs.
- Tracks the prices of your products (the ones you watch, have in your basket or bought before), with
  price history graphs, a deals sensor and alerts when a product gets cheaper or goes on promotion.
  Your favourites (bought in at least 3 orders, or on your Jumbo favourites list) are tracked
  automatically, with one alert per promotion when they are on offer.
- Adds a dashboard card to search products (with images), browse what you bought before and your lists,
  and fill your basket. Tap a product for its details: price, ingredients, allergens and Nutri-Score.
  Put a whole list in your basket with one tap.
- Scan the barcode of an empty package to put it in your basket, on the shopping list of the app or on
  any to-do list.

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

Jumbo has no login for other apps. You log in on Jumbo's own login page, the same one the Jumbo app uses,
and give Home Assistant the one-time code that Jumbo returns. Home Assistant swaps it for a login and
keeps that login valid by itself.

The login uses `response_mode=form_post`, so after signing in Jumbo returns a blank HTML page containing a
hidden `<form>` aimed at `jumbo://callbacks/login` with your `code` and `state`. Only the Jumbo app can
open `jumbo://`, so your browser stays on that blank page (or shows a popup that the address cannot be
opened). Because the code is right in the page's HTML, you do **not** need to open developer tools before
logging in, and this works in **Safari, Chrome, Edge and Firefox** on a computer. The computer does not
have to be the one running Home Assistant.

### Safari (Mac)

1. In Safari, make sure **Show features for web developers** is enabled under **Settings** > **Advanced**.
2. In Home Assistant, go to **Settings** > **Devices & services** > **Add integration** and choose
   **Jumbo**. Keep the dialog open.
3. Select the **Jumbo login page** link in the dialog. It opens in a new tab.
4. Log in with your Jumbo account. After logging in, Safari stays on a blank page (or says it cannot open
   the address; close that popup). That is expected.
5. Press **Cmd+Option+U** (or **Develop** > **Show Page Source**), select all (**Cmd+A**) and copy
   (**Cmd+C**). Alternatively, press **Cmd+Option+I** to open **Elements** and copy the `value` of
   `<input type="hidden" name="code" value="...">`.
6. Go back to the dialog in Home Assistant, paste what you copied in **Copied page source or code** and
   submit.

### Chrome, Edge or Firefox

1. In Home Assistant, go to **Settings** > **Devices & services** > **Add integration** and choose
   **Jumbo**. Keep the dialog open.
2. Select the **Jumbo login page** link in the dialog. It opens in a new tab.
3. Log in with your Jumbo account. After logging in, the page stays blank (or your browser says it cannot
   open `jumbo://`; close that popup). That is expected.
4. Press **F12** (or **Ctrl+Shift+I**, on a Mac **Cmd+Option+I**) and select the **Elements**
   (Chrome/Edge) or **Inspector** (Firefox) tab.
5. Right-click the `<form>` element (or `<html>`) and choose **Copy** > **Copy outerHTML** — or expand
   `<form>` and copy the `value` of `<input type="hidden" name="code" value="...">`.
   *(Avoid `Ctrl+U` / View Page Source in Chrome, Edge or Firefox, as it may re-request the URL instead of
   showing the loaded page.)*
6. Go back to the dialog in Home Assistant, paste what you copied in **Copied page source or code** and
   submit.

### Tips

- The dialog accepts the entire copied HTML page, just the `<form>` or `<input>` tag, only the `code`
  value, or a `jumbo://callbacks/login?code=...` address. You do not have to trim it.
- The code works once and only for a few minutes. If Home Assistant refuses it, select the link in the
  dialog again, log in again and copy the new code.

| Message in the dialog | What to do |
| --- | --- |
| Jumbo did not accept this code | The code was used or expired. Log in again with the link and paste the new page source or code. |
| This code is from an earlier attempt | You pasted a code from an older login. Use the link in the dialog that is open now. |
| Failed to connect to Jumbo | Home Assistant could not reach Jumbo. Check its internet connection and try again. |

Home Assistant keeps the login valid by itself. If Jumbo ends the session, for example after you change
your password, Home Assistant asks you to log in again. Use the same steps with the same Jumbo account.

## Entities

All entities belong to one service device named after the config entry.

| Entity | Type | Description |
| --- | --- | --- |
| Basket | To-do list | The products in your basket. |
| Shopping list | To-do list | The shopping list of the Jumbo app, for shopping in the store. |
| Basket products | Sensor | The number of different products in your basket. |
| Basket total | Sensor | What the basket costs, in euros. |
| Minimum order amount reached | Binary sensor | Whether the basket is large enough for home delivery. |
| Order changeable | Binary sensor | Whether you can still change your first open order. Turns off at the deadline. |
| Order changeable until | Sensor | The deadline to change your first open order. |
| Deliveries | Calendar | The delivery or collection slots of your orders. |
| Meal plan | Calendar | The Jumbo recipes you planned on days. See [Meal plan](#meal-plan). |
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
| Missing products last order | Sensor | The number of products of your last delivered or collected order that were not delivered. The attributes list them, and the products that were replaced. |
| Spent this month | Sensor | What your completed online orders of this month cost, in euros. Starts again at 0 on the first of the month. |
| Spent last month | Sensor | What your completed online orders of last month cost, in euros. |
| Budget left | Sensor | Your monthly budget minus what you spent this month, in euros; negative when you are over it. Only with a [budget](#spending-per-month-and-budget). |
| Over budget | Binary sensor | On when you spent more this month than your monthly budget. Only with a [budget](#spending-per-month-and-budget). |
| Next available delivery slot | Sensor | The start of the first free home delivery slot. Only with [Delivery slots](#delivery-slots) on. |
| Cheapest delivery slot | Sensor | The start of the cheapest free home delivery slot of the coming 7 days. Only with [Delivery slots](#delivery-slots) on. |
| Price alert | Event | Fires when a tracked product gets cheaper or goes on promotion, and once per promotion when one of your favourites is on offer. See [Price tracking](#price-tracking). |
| Deals on your products | Sensor | The number of tracked products on promotion now, with the list in the `deals` attribute. |
| Products running out | Sensor | The number of products you are expected to need within a week that are not in your basket yet. See [Running out](#running-out). |
| Unavailable products in basket | Binary sensor | On when products in your basket cannot be ordered now. See [Unavailable products](#unavailable-products). |
| Basket availability | Event | Fires when a product in your basket becomes unavailable or available again. |
| Store opens | Sensor | When your store opens today; unknown when it is closed all day. Only with a [store](#store) chosen. |
| Store closes | Sensor | When your store closes today. Only with a [store](#store) chosen. |
| Store open | Binary sensor | Whether your store is open now, with holiday hours in the `special_hours` attribute. Only with a [store](#store) chosen. |

The next order is the order that is being processed or on its way; without one, it is the first order
you can still change. The expected arrival and the stops ahead are only known shortly before and during a
home delivery.

The first open order is the first order you have placed that has not been processed yet. Jumbo starts
processing it at the deadline; until then you can change it in the Jumbo app or on the website.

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

### Spending per month and budget

**Spent this month** has the state class total and resets on the first of the month (Dutch time), so
Home Assistant keeps its long-term statistics too. **Spent last month** shows the month before.

What you spend per department comes from the products of your orders, which the integration reads once
per order for [Running out](#running-out) (the orders of the last 26 weeks, kept for a year). It counts what
you paid per product after discounts; a product counts in its department of the Jumbo catalog.

- Each department is imported as a monthly statistic **Jumbo <department>**
  (`jumbo:spending_<Jumbo customer id>_<department>`, for example
  `jumbo:spending_12345_zuivel_boter_en_eieren`). Products whose department is unknown count as
  `jumbo:spending_<Jumbo customer id>_other`. Show them with a **Statistics graph** card with the period
  set to month and the type set to change, or stacked as bars.
- Only the months of which every order has been read are imported: the months after the month 26 weeks
  ago. Older months keep the rows written while they were in that range.
- Delivery costs and deposits are not part of a department. The `jumbo.get_spending` action and the `jumbo/spending` websocket command (same data) return them
  in `other`, together with products of orders that have not been read (yet).

Set a **Monthly budget** in the options of the integration to get the **Budget left** and
**Over budget** sensors; 0 turns the budget off. Example: a notification when you go over it.

```yaml
triggers:
  - trigger: state
    entity_id: binary_sensor.jumbo_over_budget
    to: "on"
actions:
  - action: notify.mobile_app_phone
    data:
      message: "You spent more than your Jumbo budget this month."
```

### Price tracking

The integration reads the prices of your products twice a day (or once a day, in the options), in one
request for every 50 products:

- the products you watch, with `jumbo.watch_product`;
- the products in your basket;
- the products you bought before (the 240 you bought most);
- your favourites: the products you bought in at least 3 completed online orders (the same orders as
  [Running out](#running-out)) and the products on your Jumbo favourites list. Turn this off with
  **Track your favourites** in the options.

Each price is imported into the long-term statistics as **`jumbo:price_<sku>`** (for example
`jumbo:price_305425pak`), named after the product, in euros: the price you pay, with a fixed-price
promotion taken into account. Show it with a **Statistics graph** card (statistic types mean, min or max).
The statistics stay when you stop watching a product or remove the integration; delete them under
**Developer tools > Statistics** if you want to. The integration also keeps the last 90 days of daily
prices itself, for the alerts and `jumbo.get_price_history`; products that are no longer tracked are
forgotten 90 days after their last price.

The **Price alert** event entity fires at most once per product and poll for a price change, and once per
promotion for a favourite on offer:

| Event type | Meaning |
| --- | --- |
| `promotion_started` | The product is in a new promotion: a lower price, or a deal such as "1+1 gratis" or "2 voor 2,99". |
| `lowest_in_30_days` | The price is lower than every price of the last 30 days. Needs 30 days of history. |
| `price_drop` | The price is lower than at the previous poll. |
| `favourite_on_offer` | One of your favourites is on offer. Fires once per promotion, also for a promotion that was already running when the product became a favourite, and again for the next promotion. |

The event has the attributes `sku`, `title`, `image`, `old_price` and `new_price` (in euros, what you
pay per piece), `regular_price`, `on_promotion`, `promotion` (the promotion text, such as "1+1 gratis"),
`promotion_start`, `promotion_end` (until when the promotion runs, if Jumbo says), `watched` (whether you
watch the product), `favourite`, `frequently_bought` and `on_favourites_list` (why it is a favourite).
For `favourite_on_offer`, `old_price` is the regular price and `new_price` the promo price. The price
alerts do not fire for the first price of a product; no alert fires for products that cannot be ordered.
Multi-buy deals do not change the price per piece, so they only show as `promotion_started` or
`favourite_on_offer` and in the deals sensor. A favourite that goes on promotion fires both
`promotion_started` and `favourite_on_offer`.

The **Deals on your products** sensor counts the tracked products that are on promotion now. Its `deals`
attribute lists them with `sku`, `title`, `image`, `watched`, `favourite`, `price`, `promo_price`, `effective`,
`promotion`, `promotion_start` and `promotion_end`; it is not recorded in the history.

After a restart, the next poll waits until the interval since the previous one has passed. A failed poll
is tried again after an hour. Products that Jumbo no longer knows are kept with `available: false` and
`missing_since`. Turn price tracking off, or choose how often to poll, under **Settings > Devices &
services > Jumbo > Configure**.

### Running out

The integration predicts when you need a product again, from your completed online orders:

- It reads the products of every completed online order once and keeps them in Home Assistant. The first
  time, it reads the orders of the last 26 weeks, 5 orders every 5 minutes, so the prediction fills in
  during the first half hour or so. Orders older than a year are forgotten.
- A product needs to be bought on at least 3 different days. The usual interval is the median of the days
  between two purchases, so one holiday does not throw it off. The product is expected again that many days
  after you last bought it.
- A replacement Jumbo delivered counts for the product it replaced. A product that was not delivered does
  not count.
- `confidence` says how regular the purchases are: `high` (5 or more purchases at a steady interval),
  `medium` or `low` (the intervals differ a lot).
- A product that is overdue by more than its interval is left out: you probably buy it elsewhere now.
- In-store purchases are not included, so products you also buy in the store run out later than predicted.

The **Products running out** sensor counts the products expected within 7 days that are not in your basket.
Its `products` attribute lists all of them, with `sku`, `title`, `image`, `last_bought`, `expected`,
`interval_days`, `purchases`, the `quantity` you usually buy, `confidence` and `in_basket`. The attribute is
not recorded in the history. Nothing is ever added to your basket by itself; use the action
`jumbo.get_restock_suggestions` with `add_to_basket` for that.

### The basket as a to-do list

- Add an item to put a product in your basket. Type a name ("halfvolle melk"), a barcode or a SKU. For a
  name, a product you bought before is picked when one matches (see [Matching names](#matching-names));
  otherwise the first product Jumbo finds is added.
- Complete or delete an item to remove the product from your basket.
- Items cannot be renamed.

### Matching names

When you add a product by name, from the to-do list or with `jumbo.add_product`, the integration first
looks at the products you bought before:

- Every word of the name must be in the title of the product, as a whole word ("melk" in "Halfvolle
  Melk") or as part of a word ("melk" in "Karnemelk", for words of 3 letters or more). Case and accents
  do not matter.
- Whole words count more than parts of words. Between equally good matches, the product you bought most
  often wins.
- Products that cannot be ordered right now are skipped.

Without a match, Jumbo's search is used and the first product that can be ordered is added. Turn this off
under **Settings > Devices & services > Jumbo > Configure** ("Prefer products you bought before"), or per
action with `prefer_previously_bought`.

### The shopping list

The shopping list is the list you tick off in the store with the Jumbo app. It is separate from your
basket: nothing on it is ordered.

- Add an item to put free text on the list ("bakpapier").
- Check or uncheck an item to tick it off, the way the app does.
- Rename an item to change its text. A product on the list becomes free text when you rename it.
- Delete an item to remove it from the list.

Home Assistant never switches the Jumbo app between the shopping list and online ordering.

The items are sorted by department, in the order of the Jumbo catalog (fruit and vegetables first,
household and pets last), with the department below each product. Jumbo does not publish the layout of
its stores, so this follows the catalog, not the aisles of your store. Free text items have no
department and come last. Turn this off under **Settings > Devices & services > Jumbo > Configure**
("Sort the shopping list by department") to keep the order of the app. The basket to-do list shows the
department below each product too, and products in the websocket and action responses carry a
`department`.

### The delivery calendar

The **Deliveries** calendar shows an event for every slot of your online orders: the orders you can
still change, the orders that are being processed and the orders you received. Cancelled and rejected
orders are left out. An event is called "Jumbo delivery" or "Jumbo pickup" and its description has the
order number, the total, the number of products and the status. The calendar is on during the slot of
your next order.

The calendar uses the orders the integration already follows. When you look further back than the
last five orders, it loads the older orders once, until the orders are updated again. The number of
products takes a request per order and is left out when it cannot be loaded.

### Meal plan

Plan Jumbo recipes on days, then add the ingredients of a whole week to the basket at once. The plan is
kept in Home Assistant (Jumbo does not know about it) and shown in the **Meal plan** calendar, one
all-day event per meal with the recipe title, the portions and the link to the recipe.

- Plan a meal with `jumbo.plan_meal`, a voice assistant ("Plan lasagne on Friday") or the calendar: add
  an event whose title is the recipe to search for (the first recipe found is planned), a recipe ID or a
  link to a recipe on jumbo.com. Events with a time are planned on their day; repeating events are
  refused.
- Move a meal by moving its event; renaming the event plans the recipe found for the new title instead.
  Deleting the event removes the meal.
- `jumbo.add_meal_plan_to_basket` (or "Add this week's meals to the basket") adds the products of all
  meals in a period together: a product that several meals need is added once, with the quantities
  summed. With `only_missing` it skips the products already in the basket.

Meals of more than a year ago are forgotten.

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

### Missing and replaced products

When an order is delivered or collected, the integration reads its products once and compares what was
ordered with what was picked, the way the order page of the Jumbo app does:

- `missing_products`: products of which fewer were delivered than ordered, with nothing in their place.
- `substituted_products`: products that were replaced by something else, with the replacements in
  `substituted_by`.

Each product has `sku`, `title`, `quantity` (how many were missing) and `unit`. Both lists are attributes
of the **Missing products last order** sensor and are added to the `delivered` and `collected` events of
the **Order** event entity. The sensor is unknown until your last order is completed. Example: get the
missing products in a notification and put them back in the basket.

```yaml
triggers:
  - trigger: state
    entity_id: event.jumbo_order
    not_from: unavailable
conditions:
  - condition: template
    value_template: >
      {{ trigger.to_state.attributes.event_type in ['delivered', 'collected']
         and trigger.to_state.attributes.missing_products | default([]) | count > 0 }}
actions:
  - action: jumbo.add_missing_to_basket
    data:
      config_entry_id: YOUR_CONFIG_ENTRY_ID
    response_variable: result
  - action: notify.notify
    data:
      message: >
        Not delivered, back in the basket:
        {{ result.added | map(attribute='title') | join(', ') }}
```

### Unavailable products

When a product in your basket cannot be ordered anymore, the **Unavailable products in basket** binary
sensor turns on. Its `products` attribute lists them (`sku`, `title`, `image`, `quantity`) with up to 5
`alternatives` that Jumbo suggests and that can be ordered (`sku`, `title`, `image`, `price` in euros).
The alternatives of a product are read once a day. The **Basket availability** event fires
`unavailable` with the same data (up to 5 alternatives) and `available_again` when the product can be
ordered again. Taking the product out of the basket fires nothing.

Swap a product with `jumbo.swap_product`, or use the
[swap blueprint](#swap-an-unavailable-product) to get a notification with buttons.

### Delivery slots

Turn on **Watch delivery slots** under **Settings > Devices & services > Jumbo > Configure** to see which
home delivery slots are free. It is off by default, because it asks Jumbo every 30 minutes.

- **Next available delivery slot** is the first free slot you can still order for.
- **Cheapest delivery slot** is the cheapest free slot that starts within 7 days; the earliest of equally
  cheap ones.
- Both have the attributes `end`, `cutoff` (order before this time) and `price` (in euros, with discount).
- The slots are the ones the Jumbo app offers at checkout, for the address or store of your checkout.
- Home Assistant only reads the slots. It never reserves one; do that in the Jumbo app.

The action `jumbo.get_delivery_slots` reads the slots on demand, also with the option off.

### Store

Choose your Jumbo store under **Settings > Devices & services > Jumbo > Configure** to get its opening
hours. The list shows the stores nearest to your home location in Home Assistant, plus the favourite
store of your Jumbo account; that one (or the nearby store that matches the home store of your account)
is suggested. You can also:

- paste the address of the store's page on jumbo.com, such as
  `https://www.jumbo.com/winkel/utrecht/jumbo-utrecht-rijnkade`;
- type a postal code and house number (such as `3511 LC 6`) and submit, to list the stores near that
  address and pick one.

Leave the store empty for no store entities.

- **Store opens** and **Store closes** are today's opening and closing time, including holiday hours.
- **Store open** turns on and off at those times, without asking Jumbo again.
- `special_hours` lists the coming days with other hours than usual (date, `opens_at`, `closes_at`,
  `closed`, `reason` such as "Kerstavond"). Jumbo publishes holiday hours two to three weeks ahead.

The store is read once a day. The websocket command `jumbo/store` (`entry_id`) returns the store with
its address, phone number, facilities, whether it is open now, the hours of the coming 7 days and the
special hours, for the sidebar panel.

### Updates

The basket and the shopping list are read every 5 minutes. Orders are read every 30 minutes, every 15
minutes while there is an order you can still change and every 5 minutes while an order is being processed.
While an order is arriving (out for delivery, the expected arrival is near, or the delivery or collection
slot has started) orders are read every minute. The products you bought before are read every 12 hours
(the 240 you bought most). Prices are read every 12 or 24 hours. New completed orders are read for
the running-out prediction every 6 hours. With the option on, delivery slots are read every 30 minutes. The chosen store is read once a day.
Changes you make through Home Assistant show at once.

## Actions

Every action needs the Jumbo account (`config_entry_id`) to use.

| Action | Description |
| --- | --- |
| `jumbo.add_product` | Adds a product to the basket. Pass exactly one of `sku`, `barcode` or `name`, and optionally `quantity` (default 1) and `prefer_previously_bought` (default: the option). Returns the `product` it added, how many are in the basket now (`quantity`), whether it was bought before (`previously_bought`), and up to 5 other matches as `alternatives`. |
| `jumbo.remove_product` | Removes the product with `sku` from the basket, or with `quantity` only that many of it. |
| `jumbo.empty_basket` | Removes everything from the basket. |
| `jumbo.search_products` | Searches for `query` and returns up to `limit` (default 10) products as response data. |
| `jumbo.get_product` | Returns the details of a product as response data: price, image, ingredients, allergens (`contains`, `may_contain`), Nutri-Score, description, storage, origin and barcode. Pass exactly one of `sku` or `barcode`. |
| `jumbo.watch_product` | Watches a product: its price is tracked and price alerts fire for it. Pass exactly one of `sku`, `barcode` or `name` (the best match, preferring products you bought before). Records the price at once and optionally returns the `product` and all `watched` SKUs. |
| `jumbo.unwatch_product` | Stops watching a product, by `sku`, `barcode` or `name` (of a watched product). Its history and statistics are kept. |
| `jumbo.get_price_history` | Returns the prices of the product with `sku` over the last `days` (default 30, at most 90) as response data: `current`, `lowest`, `highest` and the `history` per day (`date`, `price`, `promo_price`, `effective`, `promotion`), plus `watched`, `favourite`, `available` and its `statistic_id`. Without `sku`, returns all products with a price history, without the `history`. |
| `jumbo.get_delivery_slots` | Returns the home delivery slots that start within `days` (default 7, at most 14) as response data: all `slots` (`start`, `end`, `cutoff`, `price`, `available`, `tags`), the `next_available` one and the `cheapest` free one. Nothing is reserved. |
| `jumbo.add_missing_to_basket` | Adds the products that were not delivered with your last order to the basket, in the quantities that were missing (1 for weighed products), on top of what is in the basket. With `include_substituted: true` the replaced products are added too. Optionally returns the `order_id` and the `added` products (`sku`, `title`, `quantity`) as response data. |
| `jumbo.get_restock_suggestions` | Returns the products expected to run out within `days` (default 7) as `products`, the way the **Products running out** sensor lists them. With `add_to_basket: true` it also adds the ones that are not in the basket yet, in the quantity you usually buy, and returns them as `added`; products that cannot be ordered now are returned as `skipped`. |
| `jumbo.get_alternatives` | Returns the products Jumbo suggests instead of the product with `sku` as response data (`alternatives`), for example when it is not available. |
| `jumbo.swap_product` | Replaces the product with `sku` in the basket by the product with `new_sku`, in the same quantity unless you pass `quantity`. Optionally returns the new `product` and its `quantity`. |
| `jumbo.search_recipes` | Searches Jumbo's recipes for `query` and returns up to `limit` (default 5) `recipes` (`id`, `title`, `url`, `image`, `cooking_time` in minutes, `persons`) and the `total` as response data. |
| `jumbo.add_recipe_to_basket` | Adds the products of the ingredients of a Jumbo recipe to the basket, on top of what is in it. Pass exactly one of `recipe_id`, `url` (the link on jumbo.com) or `query` (the first recipe found). Optional: `portions` (default: the recipe's), `only_missing` (skip products already in the basket) and `skip_skus` (products you always have). Optionally returns the `recipe` and the `added` (`sku`, `title`, `quantity`), `skipped` and `unavailable` products, and the ingredients `without_product` (such as water or a baking dish). |
| `jumbo.get_spending` | Returns what completed online orders cost per month, for the last `months` (default 6, at most 12), current month first, as response data: `this_month`, `last_month`, `budget` and `budget_left` (`null` without a budget), `currency`, and `months` with per month the `month` (`YYYY-MM`), the `total`, the `departments` (`department`, `amount`, most spent first) and `other`. See [Spending per month and budget](#spending-per-month-and-budget). |
| `jumbo.plan_meal` | Plans a Jumbo recipe on `date` in the [meal plan](#meal-plan). Pass exactly one of `recipe_id`, `url` or `query` (the first recipe found), and optionally `portions` (default: the recipe's). Optionally returns the planned meal (`id`, `date`, `recipe_id`, `title`, `url`, `image`, `portions`). |
| `jumbo.unplan_meal` | Removes the meal with `meal_id`, or all meals on `date`, from the meal plan. Optionally returns the `removed` meals. |
| `jumbo.get_meal_plan` | Returns the planned `meals` from `start_date` (default today) to `end_date` (default six days later) as response data. |
| `jumbo.add_meal_plan_to_basket` | Adds the products of the ingredients of all meals from `start_date` (default today) to `end_date` (default six days later) to the basket, the same product once with the quantities summed. Optional: `only_missing` and `skip_skus`, as for `jumbo.add_recipe_to_basket`. Optionally returns the `meals`, the `added`, `skipped` and `unavailable` products, the ingredients `without_product` and the meals whose recipe Jumbo no longer has (`recipes_not_found`). |
| `jumbo.add_list_to_basket` | Adds all products of a product list to the basket, in the quantities of the list (1 for products the list gives no count for, such as weighed ones). Pass exactly one of `list_name` (the name as in the app; upper and lower case do not matter) or `list_id`. Products already in the basket get the list quantity on top. Products that cannot be ordered now are skipped. Optionally returns the `list` title, its `list_id` and the `added` (`sku`, `title`, `quantity`) and `skipped` (`sku`, `title`) products as response data. |
| `jumbo.scan_product` | Looks up the product with `barcode` (EAN-13, EAN-8, UPC-A or GTIN-14; the number under the bars) and puts it where `to` says: `basket` (default), `list` (the shopping list of the Jumbo app) or `todo` (any to-do list, given as `todo_entity`; the item is the product title, with "2x" in front for a `quantity` above 1). `quantity` (default 1) counts for the basket and to-do lists; the shopping list of the app has no quantities. Products that cannot be ordered online only fail for the basket. Optionally returns the `product` (with its `ean`), where it went (`to`) and the `quantity` (for the basket: how many are in it now). |

Example: add milk when you scan the empty carton.

```yaml
action: jumbo.add_product
data:
  config_entry_id: 01JXXXXXXXXXXXXXXXXXXXXXXX
  barcode: "{{ trigger.event.data.barcode }}"
```

Example: add bread and tell which one was picked.

```yaml
- action: jumbo.add_product
  data:
    config_entry_id: 01JXXXXXXXXXXXXXXXXXXXXXXX
    name: volkoren brood
  response_variable: added
- action: notify.mobile_app_phone
  data:
    message: >-
      Added {{ added.product.title }}{{ " (bought before)" if added.previously_bought }},
      {{ added.quantity }} in the basket now.
```

Example: fill the basket with your weekly list every Sunday morning. If two of your lists have the
same name, the action fails and its error shows the IDs of both, to use as `list_id` instead.

```yaml
triggers:
  - trigger: time
    at: "09:00:00"
conditions:
  - condition: time
    weekday: sun
actions:
  - action: jumbo.add_list_to_basket
    data:
      config_entry_id: 01JXXXXXXXXXXXXXXXXXXXXXXX
      list_name: Weekboodschappen
```

Example: watch coffee and ask for its prices of the last two weeks.

```yaml
- action: jumbo.watch_product
  data:
    config_entry_id: 01JXXXXXXXXXXXXXXXXXXXXXXX
    name: koffiebonen
- action: jumbo.get_price_history
  data:
    config_entry_id: 01JXXXXXXXXXXXXXXXXXXXXXXX
    sku: 123456KG
    days: 14
  response_variable: prices
```

Example: every Saturday, put what is running out in the basket and tell what was added.

```yaml
triggers:
  - trigger: time
    at: "10:00:00"
conditions:
  - condition: time
    weekday: sat
actions:
  - action: jumbo.get_restock_suggestions
    data:
      config_entry_id: 01JXXXXXXXXXXXXXXXXXXXXXXX
      add_to_basket: true
    response_variable: restock
  - if: "{{ restock.added | count > 0 }}"
    then:
      - action: notify.mobile_app_phone
        data:
          message: >-
            Added to the Jumbo basket:
            {{ restock.added | map(attribute='title') | join(', ') }}
```

## Voice assistants

Each Jumbo account offers tools to conversation agents that work with an LLM (for example OpenAI,
Anthropic, Google Generative AI or Ollama). Open the agent under **Settings > Devices & services**,
choose **Configure** and select the Jumbo account (it is listed with the title of the entry) under
**Control Home Assistant**, next to or instead of Assist. Then ask, for example, "Put two cartons of milk
in my Jumbo basket" or "When does my groceries delivery arrive?".

| Tool | What it does |
| --- | --- |
| `search_products` | Searches Jumbo's products. |
| `get_basket` | Reads the basket with quantities, prices and the total. |
| `add_product` | Adds a product by name, barcode or SKU; matches products you bought before first, like the to-do list. |
| `remove_product` | Removes a product, or a number of it, from the basket by its title or SKU. When the name fits more than one product, the agent asks which one. |
| `get_next_delivery` | Reads the status, slot, "change until" time, total and expected arrival of the next order. |
| `get_previously_bought` | Reads the products you bought before, most bought first, optionally only those that match a name. |
| `get_running_out` | Reads the products you are expected to run out of soon ("What am I running out of?"). It does not add them; ask the agent to add the ones you want. |
| `add_recipe_to_basket` | Finds a Jumbo recipe by name and adds the products of its ingredients, optionally for a number of persons and only those not in the basket yet ("Add the ingredients for lasagne for 4"). |
| `plan_meal` | Plans a Jumbo recipe found by name on a day of the meal plan ("Plan lasagne on Friday"). |
| `get_meal_plan` | Reads the meals planned in a period ("What are we eating this week?"). |
| `unplan_meal` | Removes the meals of a day, or only the one with a recipe name, from the meal plan. |
| `add_meal_plan_to_basket` | Adds the ingredients of all meals planned in a period to the basket ("Add this week's meals to the basket"). |

The tools only change the basket. They cannot place, change or cancel orders; do that in the Jumbo app.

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

### Price alert notification

[![Import the blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Ferwindouna%2Fha-jumbo%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fjumbo%2Fprice_alert_notification.yaml)

[`price_alert_notification.yaml`](blueprints/automation/jumbo/price_alert_notification.yaml) runs your
actions when the **Price alert** event fires, by default for every kind of alert, and only for the
products you watch, except **Favourite on offer**, which is about your favourites. A favourite that goes
on promotion is told once, as a favourite on offer. Choose the event entity of your account and what to do. By default it creates a
notification in Home Assistant. Available are `{{ title }}`, `{{ sku }}`, `{{ image }}`,
`{{ old_price }}`, `{{ new_price }}`, `{{ promotion }}` and `{{ message }}`, a ready-made sentence:

```yaml
action: notify.mobile_app_your_phone
data:
  title: Jumbo
  message: "{{ message }}"
  data:
    image: "{{ image }}"
```

### Swap an unavailable product

[![Import the blueprint](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Ferwindouna%2Fha-jumbo%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fjumbo%2Fswap_unavailable_product.yaml)

[`swap_unavailable_product.yaml`](blueprints/automation/jumbo/swap_unavailable_product.yaml) sends a
notification to your phone when a product in your basket becomes unavailable, with a button for each of
up to 3 alternatives. Tapping one swaps it into the basket in the same quantity; the buttons work for 12
hours (adjustable). Without alternatives the notification only tells you the product is unavailable.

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

### Scan a barcode

[![Open your Home Assistant instance and show the blueprint import dialog with a specific blueprint pre-filled.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Ferwindouna%2Fha-jumbo%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fjumbo%2Fscan_barcode.yaml)

[`scan_barcode.yaml`](blueprints/automation/jumbo/scan_barcode.yaml) puts every product you scan in the
basket, on the shopping list of the Jumbo app or on a to-do list (with `jumbo.scan_product`), and sends
your phone a notification with the product name and image. The barcode comes from a text helper, which
the blueprint empties after each scan so you can scan the same product twice, or from a tag whose ID is
the barcode.

1. Create a text helper (Settings > Devices & services > Helpers > Create helper > Text), for example
   **Jumbo barcode**.
2. Import the blueprint with the button above and create an automation from it.
3. Get barcodes into the helper in one of these ways:
   - **Barcode scanner on a wall tablet.** A USB or Bluetooth scanner types the code like a keyboard.
     Put an entities card with the helper on the dashboard of the tablet, tap the field once and scan;
     the scanner presses Enter, which sets the helper.
   - **iPhone or iPad.** Make a shortcut in the Shortcuts app with the actions **Scan QR or Barcode**
     and the Home Assistant action **Perform action** `input_text.set_value` (entity: the helper,
     value: the scanned code). Put the shortcut on your home screen or start it with Siri.
   - **NFC tags or printed QR codes.** Add a tag in Settings > Tags with the barcode as its tag ID
     (for example `8711715880154`) and write it to an NFC sticker or print its QR code. Scanning it
     with the companion app adds the product. Tags with other IDs are ignored, so they keep working for
     the [Scan a tag](#scan-a-tag-to-add-a-product) blueprint and your other automations.

The companion app has a barcode scanner of its own, but it only hands its result to Home Assistant's
own dialogs (such as adding a Z-Wave device), not to automations, so it cannot fill the helper.

Without the blueprint, call the action from any automation:

```yaml
action: jumbo.scan_product
data:
  config_entry_id: 01JXXXXXXXXXXXXXXXXXXXXXXX
  barcode: "8711715880154"
  to: todo
  todo_entity: todo.shopping_list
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

Tap the name or image of a product, in the search results, your basket, previously bought or a list,
to open its details: image, price, Nutri-Score, allergens, ingredients, description and storage, with
a stepper to change the quantity in your basket. Jumbo does not have a Nutri-Score for every product.

Open a list and tap **Add all to basket** to put all of its products in your basket at once, through
the `jumbo.add_list_to_basket` action. The card tells you how many products were added and how many
were skipped because they cannot be ordered now.

If the card does not show after installing or updating, refresh your browser.

## Sidebar panel

The integration also adds a **Jumbo** page to the sidebar, for administrators. It has the card's
search, previously bought, basket and product details on a full page, plus:

- **Basket**: an **Empty basket** button that asks for confirmation first, a **Swap** button on
  products that are unavailable (it lists the alternatives Jumbo suggests and puts the one you
  choose in the basket with the same quantity, through `jumbo.swap_product`), and **Running out
  soon**: the products you will probably need again within a week, from your online order history,
  each with **Add** and one **Add all to basket** button.
- **Orders**: your open and recent online orders with their status, delivery slot, total, the time
  you can still change an open order and, while an order is on its way, the expected arrival and the
  number of stops before yours. For the last delivered order it lists what was not delivered or
  was replaced, with **Add missing to basket**. With the [delivery slots](#delivery-slots) on, it
  also shows the slots of the coming days per day, with the first free and the cheapest one.
- **Lists**: your in-store shopping list, grouped by department in the order of the Jumbo catalog
  (add, check off and remove items, through its to-do entity), and your product lists, with **Add
  all to basket**.
- **Recipes**: search the recipes of Jumbo, open one to see its ingredients with the products and
  the steps, change the number of portions, and put the products in the basket, only those not in
  it yet if you want (through `jumbo.add_recipe_to_basket`).
- **Offers**: your personal offers from Jumbo.

With more than one Jumbo account, pick the account at the top of the page. Turn the page off with
**Show Jumbo in the sidebar** in the options of the integration (**Settings** > **Devices &
services** > **Jumbo** > **Configure**); it stays as long as one Jumbo account has it on.

## Diagnostics and problems

Download the diagnostics of the integration from its page in **Settings** > **Devices & services**. Tokens,
your customer number, addresses and order numbers are left out. Add them to an
[issue](https://github.com/erwindouna/ha-jumbo/issues) when something does not work.

## Removing the integration

Remove the Jumbo entry in **Settings** > **Devices & services**, then remove the integration in the
Marketplace (or HACS) and restart Home Assistant. The price history and the meal plan the integration
keeps itself are removed with the entry; the spending and price statistics stay in the recorder.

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
`card/`; its build writes the card bundle `custom_components/jumbo/frontend/jumbo-card.js` and the
sidebar panel bundle `jumbo-panel.js` next to it. Both share the views of the card. `npm run demo`
in `card/` serves a demo of the card and, at `/panel.html`, of the panel, with invented data.

## License

MIT, see [LICENSE](LICENSE).
