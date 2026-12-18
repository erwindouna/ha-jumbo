import { afterEach, describe, expect, it } from "vitest";
import "../src/panel";
import { slotsByDay } from "../src/components/delivery-slots-view";
import { recipeFeedback } from "../src/components/recipes-view";
import { parseDate } from "../src/components/restock-view";
import { groupByDepartment } from "../src/components/shopping-list-view";
import { createLocalize } from "../src/i18n";
import type { JumboPanel } from "../src/jumbo-panel";
import type {
  DeliverySlot,
  PanelRoute,
  Recipe,
  RecipeSummary,
  RestockSuggestion,
  TodoItem,
} from "../src/types";
import {
  basket,
  type Handler,
  type Message,
  type MockHass,
  mockHass,
  product,
  productDetail,
  sentOfType,
  settle,
  wsError,
} from "./helpers";

const SHOPPING_LIST = "todo.jumbo_shopping_list";
const SLOT_SENSOR = "sensor.jumbo_next_delivery_slot";

async function mount(
  handlers: Record<string, Handler>,
  path: string,
  entities: Record<string, string> = { [SHOPPING_LIST]: "shopping_list" },
): Promise<{ panel: JumboPanel; mock: MockHass }> {
  const mock = mockHass({
    "jumbo/orders/subscribe": () => ({ orders: [] }),
    "todo/item/subscribe": () => ({ items: [] }),
    "jumbo/restock": () => ({ products: [] }),
    call_service: () => ({ response: {} }),
    ...handlers,
  });
  mock.hass.entities = Object.fromEntries(
    Object.entries(entities).map(([entityId, key]) => [
      entityId,
      { entity_id: entityId, device_id: "device-1", platform: "jumbo", translation_key: key },
    ]),
  );
  mock.hass.devices = { "device-1": { id: "device-1", config_entries: ["entry-1"] } };
  const panel = document.createElement("jumbo-panel");
  panel.hass = mock.hass;
  panel.route = { prefix: "/jumbo", path } satisfies PanelRoute;
  document.body.append(panel);
  await settle(10);
  return { panel, mock };
}

const root = (element: Element | null | undefined): ShadowRoot => {
  if (!element?.shadowRoot) {
    throw new Error("element did not render");
  }
  return element.shadowRoot;
};

const child = (panel: JumboPanel, tag: string): ShadowRoot => root(root(panel).querySelector(tag));

const text = (element: Element | null | undefined): string =>
  element?.textContent.replace(/\s+/g, " ").trim() ?? "";

const services = (mock: MockHass): Message[] => sentOfType(mock, "call_service");

/** Answer call_service per action of the jumbo domain. */
function actions(responses: Record<string, (message: Message) => unknown>): Handler {
  return (message) => {
    const answer = responses[String(message.service)];
    if (!answer) {
      throw wsError("not_found");
    }
    return answer(message);
  };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe("shopping list by department", () => {
  const items: TodoItem[] = [
    { uid: "1", summary: "Bananas", status: "needs_action", description: "Groente en fruit" },
    { uid: "2", summary: "Something nice", status: "needs_action", description: null },
    { uid: "3", summary: "Apples", status: "completed", description: "Groente en fruit" },
    { uid: "4", summary: "Milk", status: "needs_action", description: "Zuivel" },
  ];

  it("groups items in the order they come, items without a department last", () => {
    expect(
      groupByDepartment(items).map((group) => [
        group.department,
        group.items.map((item) => item.uid),
      ]),
    ).toEqual([
      ["Groente en fruit", ["1", "3"]],
      ["Zuivel", ["4"]],
      [null, ["2"]],
    ]);
  });

  it("shows a heading per department", async () => {
    const { panel } = await mount({ "todo/item/subscribe": () => ({ items }) }, "/lists");
    const list = child(panel, "jumbo-shopping-list-view");

    expect([...list.querySelectorAll(".department")].map(text)).toEqual([
      "Groente en fruit",
      "Zuivel",
      "Other",
    ]);
    expect([...list.querySelectorAll("ul.items")].map((ul) => ul.children.length)).toEqual([
      2, 1, 1,
    ]);
  });

  it("leaves the headings out when no item has a department", async () => {
    const { panel } = await mount(
      {
        "todo/item/subscribe": () => ({
          items: [{ uid: "1", summary: "Bread", status: "needs_action" }],
        }),
      },
      "/lists",
    );
    const list = child(panel, "jumbo-shopping-list-view");

    expect(list.querySelector(".department")).toBeNull();
    expect(list.querySelectorAll("li")).toHaveLength(1);
  });
});

describe("swap unavailable products", () => {
  const unavailableBasket = (): ReturnType<typeof basket> => {
    const result = basket({ A: 2, B: 1 });
    const line = result.lines[0];
    if (line?.product) {
      line.product = { ...line.product, available: false };
    }
    return result;
  };

  it("offers the available alternatives and swaps one in", async () => {
    const { panel, mock } = await mount(
      {
        "jumbo/basket/subscribe": unavailableBasket,
        call_service: actions({
          get_alternatives: () => ({
            response: {
              alternatives: [
                product("C", { title: "Other milk" }),
                product("D", { available: false }),
              ],
            },
          }),
          swap_product: () => ({ response: { product: product("C"), quantity: 2 } }),
        }),
      },
      "/basket",
    );
    const view = child(panel, "jumbo-basket-view");
    const swaps = view.querySelectorAll<HTMLButtonElement>(".button.swap");
    expect(swaps).toHaveLength(1);
    expect(text(view.querySelector(".line .unavailable"))).toBe("Unavailable");

    swaps[0]?.click();
    await settle();

    const choices = view.querySelectorAll<HTMLButtonElement>(".swap-panel .choose");
    expect(choices).toHaveLength(1);
    expect(text(view.querySelector(".alt-title"))).toBe("Other milk");
    expect(swaps[0]?.getAttribute("aria-expanded")).toBe("true");

    choices[0]?.click();
    await settle();

    expect(services(mock)).toEqual([
      {
        type: "call_service",
        domain: "jumbo",
        service: "get_alternatives",
        service_data: { config_entry_id: "entry-1", sku: "A" },
        return_response: true,
      },
      {
        type: "call_service",
        domain: "jumbo",
        service: "swap_product",
        service_data: { config_entry_id: "entry-1", sku: "A", new_sku: "C" },
        return_response: true,
      },
    ]);
    expect(view.querySelector(".swap-panel")).toBeNull();
  });

  it("says when there are no alternatives and closes again", async () => {
    const { panel } = await mount(
      {
        "jumbo/basket/subscribe": unavailableBasket,
        call_service: actions({
          get_alternatives: () => ({ response: { alternatives: [] } }),
        }),
      },
      "/basket",
    );
    const view = child(panel, "jumbo-basket-view");

    view.querySelector<HTMLButtonElement>(".button.swap")?.click();
    await settle();
    expect(text(view.querySelector(".swap-note"))).toContain("no available alternatives");

    view.querySelector<HTMLButtonElement>(".swap-panel .close")?.click();
    await settle();
    expect(view.querySelector(".swap-panel")).toBeNull();

    view.querySelector<HTMLButtonElement>(".button.swap")?.click();
    await settle();
    view.querySelector<HTMLButtonElement>(".button.swap")?.click();
    await settle();
    expect(view.querySelector(".swap-panel")).toBeNull();
  });

  it("explains why the alternatives or the swap failed", async () => {
    let failSwap = false;
    const { panel } = await mount(
      {
        "jumbo/basket/subscribe": unavailableBasket,
        call_service: actions({
          get_alternatives: () => {
            if (!failSwap) {
              throw wsError("home_assistant_error", "Jumbo cannot be reached");
            }
            return { response: { alternatives: [product("C")] } };
          },
          swap_product: () => {
            throw wsError("service_validation_error", "Not in the basket");
          },
        }),
      },
      "/basket",
    );
    const view = child(panel, "jumbo-basket-view");

    view.querySelector<HTMLButtonElement>(".button.swap")?.click();
    await settle();
    expect(text(view.querySelector(".swap-note.error"))).toBe("Jumbo cannot be reached");

    failSwap = true;
    view.querySelector<HTMLButtonElement>(".swap-panel .close")?.click();
    await settle();
    view.querySelector<HTMLButtonElement>(".button.swap")?.click();
    await settle();
    view.querySelector<HTMLButtonElement>(".swap-panel .choose")?.click();
    await settle();

    expect(text(view.querySelector(".swap-note.error"))).toBe("Not in the basket");
    expect(view.querySelector<HTMLButtonElement>(".swap-panel .choose")?.disabled).toBe(false);
  });

  it("closes the alternatives when the line leaves the basket", async () => {
    const { panel, mock } = await mount(
      {
        "jumbo/basket/subscribe": unavailableBasket,
        call_service: actions({
          get_alternatives: () => ({ response: { alternatives: [product("C")] } }),
        }),
      },
      "/basket",
    );
    const view = child(panel, "jumbo-basket-view");
    view.querySelector<HTMLButtonElement>(".button.swap")?.click();
    await settle();

    mock.pushBasket(basket({ B: 1 }));
    await settle();

    expect(view.querySelector(".swap-panel")).toBeNull();
  });
});

describe("running out soon", () => {
  const suggestion = (sku: string, overrides: Partial<RestockSuggestion> = {}) => ({
    sku,
    title: `Product ${sku}`,
    image: null,
    last_bought: "2026-12-01",
    expected: "2099-12-20",
    interval_days: 14,
    purchases: 4,
    quantity: 2,
    confidence: "high",
    in_basket: false,
    ...overrides,
  });

  it("shows the products, adds one and adds all", async () => {
    const { panel, mock } = await mount(
      {
        "jumbo/basket/subscribe": () => basket({ A: 1 }),
        "jumbo/basket/set_quantity": () => basket({ A: 1, R: 2 }),
        "jumbo/restock": () => ({
          products: [
            suggestion("A"),
            suggestion("R", { expected: "2000-01-01" }),
            suggestion("S", { quantity: 1 }),
          ],
        }),
        call_service: actions({
          get_restock_suggestions: () => ({
            response: { added: [{ sku: "S", title: "Product S", quantity: 1 }], skipped: [] },
          }),
        }),
      },
      "/basket",
    );
    const view = child(panel, "jumbo-restock-view");
    const rows = [...view.querySelectorAll("li")];

    expect(sentOfType(mock, "jumbo/restock")).toEqual([
      { type: "jumbo/restock", entry_id: "entry-1" },
    ]);
    expect(rows.map((row) => text(row.querySelector(".title")))).toEqual([
      "Product A",
      "Product R",
      "Product S",
    ]);
    expect(text(rows[0]?.querySelector(".in-basket"))).toBe("In basket");
    expect(text(rows[1]?.querySelector(".meta"))).toContain("Probably out now");
    expect(text(rows[2]?.querySelector(".meta"))).toContain("Runs out around");

    rows[1]?.querySelector<HTMLButtonElement>(".add")?.click();
    await settle();
    expect(sentOfType(mock, "jumbo/basket/set_quantity")).toEqual([
      { type: "jumbo/basket/set_quantity", entry_id: "entry-1", sku: "R", quantity: 2 },
    ]);

    view.querySelector<HTMLButtonElement>(".add-all")?.click();
    await settle();
    expect(services(mock)).toEqual([
      {
        type: "call_service",
        domain: "jumbo",
        service: "get_restock_suggestions",
        service_data: { config_entry_id: "entry-1", add_to_basket: true },
        return_response: true,
      },
    ]);
    expect(text(view.querySelector(".feedback"))).toBe("Added 1 products to your basket.");
  });

  it("stays out of sight without suggestions and reads them again on the next visit", async () => {
    const { panel, mock } = await mount({}, "/basket");

    expect(child(panel, "jumbo-restock-view").querySelector("section")).toBeNull();

    panel.route = { prefix: "/jumbo", path: "/shop" };
    await settle(10);
    panel.route = { prefix: "/jumbo", path: "/basket" };
    await settle(10);
    expect(sentOfType(mock, "jumbo/restock")).toHaveLength(2);
  });

  it("explains why the suggestions or adding them failed", async () => {
    const { panel } = await mount(
      { "jumbo/restock": () => Promise.reject(wsError("unavailable")) },
      "/basket",
    );
    expect(text(child(panel, "jumbo-restock-view").querySelector(".note.error"))).toBe(
      "Jumbo cannot be reached right now.",
    );

    const second = await mount(
      {
        "jumbo/restock": () => ({ products: [suggestion("S")] }),
        call_service: () => Promise.reject(new Error("boom")),
      },
      "/basket",
    );
    const view = child(second.panel, "jumbo-restock-view");
    view.querySelector<HTMLButtonElement>(".add-all")?.click();
    await settle();
    expect(text(view.querySelector(".feedback.error"))).toBe(
      "The products could not be added to your basket.",
    );
  });

  it("parses the expected date as a local day", () => {
    expect(parseDate("2026-12-20")?.getDate()).toBe(20);
    expect(parseDate("20 December")).toBeUndefined();
  });
});

describe("delivery slots", () => {
  const slot = (start: string, overrides: Partial<DeliverySlot> = {}): DeliverySlot => ({
    start,
    end: new Date(new Date(start).getTime() + 3_600_000).toISOString(),
    cutoff: null,
    price: 4.95,
    available: true,
    tags: [],
    ...overrides,
  });
  const day = (offset: number, hour: number): string => {
    const time = new Date();
    time.setDate(time.getDate() + offset);
    time.setHours(hour, 0, 0, 0);
    return time.toISOString();
  };

  it("shows the slots per day with the next and the cheapest one", async () => {
    const cheap = slot(day(2, 20), { price: 0 });
    const { panel, mock } = await mount(
      {
        "jumbo/delivery_slots": () => ({
          slots: [
            slot(day(1, 9), { available: false }),
            slot(day(1, 18)),
            cheap,
            slot(day(2, 21), { price: null }),
          ],
          next_available: slot(day(1, 18)),
          cheapest: cheap,
        }),
      },
      "/orders",
      { [SLOT_SENSOR]: "next_delivery_slot" },
    );
    const view = child(panel, "jumbo-delivery-slots-view");

    expect(sentOfType(mock, "jumbo/delivery_slots")).toEqual([
      { type: "jumbo/delivery_slots", entry_id: "entry-1" },
    ]);
    expect(view.querySelectorAll(".day")).toHaveLength(2);
    expect(view.querySelectorAll(".slot")).toHaveLength(4);
    expect(text(view.querySelector(".slot.full .price"))).toBe("Full");
    expect(text(view.querySelector(".slot.cheapest .price"))).toBe("Free");
    expect([...view.querySelectorAll(".highlight .label")].map(text)).toEqual([
      "First free slot",
      "Cheapest slot",
    ]);
  });

  it("says when there are no slots or none can be chosen", async () => {
    const { panel } = await mount(
      {
        "jumbo/delivery_slots": () => ({ slots: [], next_available: null, cheapest: null }),
      },
      "/orders",
      { [SLOT_SENSOR]: "next_delivery_slot" },
    );
    expect(text(child(panel, "jumbo-delivery-slots-view").querySelector(".note"))).toBe(
      "No delivery slots in the coming days.",
    );

    const full = await mount(
      {
        "jumbo/delivery_slots": () => ({
          slots: [slot(day(1, 9), { available: false })],
          next_available: null,
          cheapest: null,
        }),
      },
      "/orders",
      { [SLOT_SENSOR]: "next_delivery_slot" },
    );
    expect(
      [...child(full.panel, "jumbo-delivery-slots-view").querySelectorAll(".highlight .value")].map(
        text,
      ),
    ).toEqual(["None available", "None available"]);
  });

  it("explains why the slots could not be read", async () => {
    const { panel } = await mount(
      { "jumbo/delivery_slots": () => Promise.reject(wsError("auth_failed")) },
      "/orders",
      { [SLOT_SENSOR]: "next_delivery_slot" },
    );
    expect(text(child(panel, "jumbo-delivery-slots-view").querySelector(".note.error"))).toContain(
      "log in again",
    );
  });

  it("is left out when the delivery slots are off", async () => {
    const { panel, mock } = await mount({}, "/orders");

    expect(child(panel, "jumbo-delivery-slots-view").querySelector("section")).toBeNull();
    expect(sentOfType(mock, "jumbo/delivery_slots")).toHaveLength(0);
  });

  it("groups slots by local day and skips broken times", () => {
    expect(
      slotsByDay([
        slot(day(1, 9)),
        { ...slot(day(1, 9)), start: "not a time" },
        slot(day(1, 10)),
        slot(day(3, 9)),
      ]).map((group) => group.slots.length),
    ).toEqual([2, 1]);
  });
});

describe("recipes", () => {
  const summary = (id: string, overrides: Partial<RecipeSummary> = {}): RecipeSummary => ({
    id,
    title: `Recipe ${id}`,
    url: `https://www.jumbo.com/recepten/recipe-${id}`,
    image: null,
    cooking_time: 30,
    persons: 2,
    ...overrides,
  });
  const recipe = (portions: number): Recipe => ({
    ...summary("1"),
    description: "Quick pasta.",
    ingredients: [
      { name: "Pasta", amount: "250 g", quantity: portions, product: product("A") },
      { name: "Tomatoes", amount: "4", quantity: 1, product: product("T", { promo_price: 99 }) },
      { name: "Basil", amount: null, quantity: 1, product: product("X", { available: false }) },
      { name: "Water", amount: "1 l", quantity: 1, product: null },
    ],
    instructions: ["Boil the pasta.", "Add the sauce."],
  });

  async function search(handlers: Record<string, Handler>) {
    const mounted = await mount(
      {
        "jumbo/basket/subscribe": () => basket({ A: 1 }),
        "jumbo/recipe": (message) => recipe(Number(message.portions)),
        ...handlers,
      },
      "/recipes",
    );
    const view = child(mounted.panel, "jumbo-recipes-view");
    const input = view.querySelector<HTMLInputElement>("input[type=search]");
    if (!input) {
      throw new Error("no input");
    }
    input.value = "pasta";
    input.dispatchEvent(new Event("input"));
    await settle();
    view.querySelector("form")?.dispatchEvent(new Event("submit", { cancelable: true }));
    await settle();
    return { ...mounted, view };
  }

  it("starts with an explanation", async () => {
    const { panel } = await mount({}, "/recipes");
    const view = child(panel, "jumbo-recipes-view");

    expect(text(view.querySelector(".state h3"))).toBe("Find a recipe");
    expect(root(panel).querySelector("#tab-recipes")).not.toBeNull();
  });

  it("searches recipes page by page", async () => {
    const { mock, view } = await search({
      "jumbo/recipe/search": (message) => ({
        recipes: [summary(String(message.offset), { cooking_time: null, persons: null })],
        total: 2,
      }),
    });

    expect(text(view.querySelector(".count"))).toBe("2 recipes");
    expect(view.querySelectorAll(".recipe-card")).toHaveLength(1);

    view.querySelector<HTMLButtonElement>(".more .button")?.click();
    await settle();

    expect(sentOfType(mock, "jumbo/recipe/search")).toEqual([
      { type: "jumbo/recipe/search", entry_id: "entry-1", query: "pasta", offset: 0, limit: 24 },
      { type: "jumbo/recipe/search", entry_id: "entry-1", query: "pasta", offset: 1, limit: 24 },
    ]);
    expect(view.querySelectorAll(".recipe-card")).toHaveLength(2);
    expect(view.querySelector(".more")).toBeNull();
  });

  it("says when nothing was found or the search failed", async () => {
    const empty = await search({ "jumbo/recipe/search": () => ({ recipes: [], total: 0 }) });
    expect(text(empty.view.querySelector(".state p"))).toBe('No recipes match "pasta".');

    let fail = true;
    const failed = await search({
      "jumbo/recipe/search": () => {
        if (fail) {
          throw wsError("unavailable");
        }
        return { recipes: [summary("1")], total: 1 };
      },
    });
    expect(failed.view.querySelector(".state.error")).not.toBeNull();

    fail = false;
    failed.view.querySelector<HTMLButtonElement>(".state .button")?.click();
    await settle();
    expect(failed.view.querySelectorAll(".recipe-card")).toHaveLength(1);
  });

  it("opens a recipe, changes the portions and adds it to the basket", async () => {
    const { mock, view } = await search({
      "jumbo/recipe/search": () => ({ recipes: [summary("1")], total: 1 }),
      call_service: actions({
        add_recipe_to_basket: () => ({
          response: {
            recipe: summary("1"),
            added: [{ sku: "T", title: "Product T", quantity: 1 }],
            skipped: [{ sku: "A", title: "Product A" }],
            unavailable: [{ sku: "X", title: "Product X" }],
            without_product: ["Water"],
          },
        }),
      }),
    });

    view.querySelector<HTMLButtonElement>(".recipe-card")?.click();
    await settle();

    expect(text(view.querySelector("h2"))).toBe("Recipe 1");
    expect(view.querySelector<HTMLAnchorElement>(".link")?.href).toBe(
      "https://www.jumbo.com/recepten/recipe-1",
    );
    const rows = [...view.querySelectorAll(".ingredient")];
    expect(rows.map((row) => text(row.querySelector(".name")))).toEqual([
      "Pasta",
      "Tomatoes",
      "Basil",
      "Water",
    ]);
    expect(text(rows[0]?.querySelector(".product-title"))).toBe("2× Product A");
    expect(text(rows[0]?.querySelector(".tag"))).toBe("In basket");
    expect(text(rows[2]?.querySelector(".tag"))).toBe("Unavailable");
    expect(text(rows[3]?.querySelector(".no-product"))).toBe("Not sold separately");
    expect(view.querySelectorAll(".instructions li")).toHaveLength(2);

    view.querySelectorAll<HTMLButtonElement>(".portions .step")[1]?.click();
    await settle();
    expect(text(view.querySelector(".portions-value"))).toBe("Serves 3");
    expect(text(view.querySelector(".ingredient .product-title"))).toBe("3× Product A");

    const onlyMissing = view.querySelector<HTMLInputElement>(".only-missing input");
    expect(onlyMissing?.checked).toBe(true);
    onlyMissing?.click();
    view.querySelector<HTMLButtonElement>(".button.add")?.click();
    await settle();

    expect(sentOfType(mock, "jumbo/recipe")).toEqual([
      { type: "jumbo/recipe", entry_id: "entry-1", recipe_id: "1", portions: 2 },
      { type: "jumbo/recipe", entry_id: "entry-1", recipe_id: "1", portions: 3 },
    ]);
    expect(services(mock)).toEqual([
      {
        type: "call_service",
        domain: "jumbo",
        service: "add_recipe_to_basket",
        service_data: {
          config_entry_id: "entry-1",
          recipe_id: "1",
          portions: 3,
          only_missing: false,
        },
        return_response: true,
      },
    ]);
    expect(text(view.querySelector(".feedback"))).toBe(
      "Added 1 products to your basket. 1 were already in it. 1 are unavailable.",
    );

    view.querySelector<HTMLButtonElement>(".back")?.click();
    await settle();
    expect(view.querySelectorAll(".recipe-card")).toHaveLength(1);
  });

  it("opens product details from an ingredient", async () => {
    const { panel, view } = await search({
      "jumbo/recipe/search": () => ({ recipes: [summary("1")], total: 1 }),
      "jumbo/product": () => productDetail("A"),
    });
    view.querySelector<HTMLButtonElement>(".recipe-card")?.click();
    await settle();

    view.querySelector<HTMLButtonElement>(".ingredient .product")?.click();
    await settle();

    expect(root(panel).querySelector("jumbo-product-detail")?.sku).toBe("A");
  });

  it("explains why a recipe could not be read or added", async () => {
    let failRecipe = true;
    const { view } = await search({
      "jumbo/recipe/search": () => ({ recipes: [summary("1", { persons: null })], total: 1 }),
      "jumbo/recipe": (message) => {
        if (failRecipe) {
          throw wsError("recipe_not_found");
        }
        return recipe(Number(message.portions));
      },
      call_service: () => Promise.reject(new Error("boom")),
    });
    view.querySelector<HTMLButtonElement>(".recipe-card")?.click();
    await settle();
    expect(view.querySelector(".state.error")).not.toBeNull();

    failRecipe = false;
    view.querySelector<HTMLButtonElement>(".state .button")?.click();
    await settle();
    expect(text(view.querySelector(".portions-value"))).toBe("Serves 4");

    view.querySelector<HTMLButtonElement>(".button.add")?.click();
    await settle();
    expect(text(view.querySelector(".feedback.error"))).toBe(
      "The recipe could not be added to your basket.",
    );
  });

  it("words the result of adding a recipe", () => {
    const localize = createLocalize("nl");
    expect(
      recipeFeedback(localize, {
        recipe: summary("1"),
        added: [{ sku: "A", title: "A", quantity: 2 }],
        skipped: [],
        unavailable: [],
        without_product: [],
      }),
    ).toBe("2 producten aan je mandje toegevoegd.");
  });
});
