import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/panel";
import { defineElement } from "../src/define";
import { ENTRY_STORAGE_KEY, type JumboPanel } from "../src/jumbo-panel";
import type { Order, PanelRoute, Promotion, TodoItem } from "../src/types";
import {
  basket,
  type Handler,
  type Message,
  type MockHass,
  mockHass,
  sentOfType,
  settle,
  wsError,
} from "./helpers";

const ENTRY = { entry_id: "entry-1", domain: "jumbo", title: "Jumbo", state: "loaded" };
const OTHER = { entry_id: "entry-2", domain: "jumbo", title: "Jumbo family", state: "loaded" };

const FUTURE = new Date(Date.now() + 86_400_000).toISOString();

function order(overrides: Partial<Order> = {}): Order {
  return {
    id: "1001",
    status: "open",
    stage: "open",
    delivery_type: "home_delivery",
    start: "2026-12-20T17:00:00.000Z",
    end: "2026-12-20T18:00:00.000Z",
    cutoff: FUTURE,
    delivery_date: "2026-12-20T00:00:00.000Z",
    total: "54.31",
    currency: "EUR",
    eta: null,
    missing: null,
    ...overrides,
  };
}

const ORDERS: Order[] = [
  order({
    id: "1000",
    status: "ready_for_delivery",
    stage: "out_for_delivery",
    eta: {
      state: "see_you_soon",
      stops_ahead: 3,
      start: "2026-12-18T17:10:00.000Z",
      end: "2026-12-18T17:40:00.000Z",
    },
  }),
  order(),
  order({
    id: "990",
    status: "completed",
    stage: "delivered",
    delivery_type: "collection",
    missing: {
      missing_products: [{ sku: "M1", title: "Milk", quantity: 2, unit: "pieces" }],
      substituted_products: [
        {
          sku: "S1",
          title: "Organic milk",
          quantity: 1,
          unit: "pieces",
          substituted_by: [{ sku: "S2", title: "Fresh milk", quantity: 1, unit: "pieces" }],
        },
      ],
    },
  }),
];

const PROMOTIONS: Promotion[] = [
  {
    id: "promo-1",
    title: "10% off",
    description: "On your next order.",
    start: "2026-12-01T00:00:00.000Z",
    end: "2026-12-31T00:00:00.000Z",
  },
  { id: "promo-2", title: null, description: null, start: null, end: "2026-12-31T00:00:00.000Z" },
];

const ITEMS: TodoItem[] = [
  { uid: "item-1", summary: "Bananas", status: "needs_action" },
  { uid: "item-2", summary: "Milk", status: "completed" },
];

async function mount(
  handlers: Record<string, Handler> = {},
  route: PanelRoute | null = { prefix: "/jumbo", path: "/shop" },
  setup: (mock: MockHass) => void = () => undefined,
): Promise<{ panel: JumboPanel; mock: MockHass }> {
  const mock = mockHass({
    "jumbo/basket/subscribe": () => basket({ A: 1, B: 2 }),
    "jumbo/orders/subscribe": () => ({ orders: ORDERS }),
    "jumbo/promotions": () => ({ promotions: PROMOTIONS }),
    "todo/item/subscribe": () => ({ items: ITEMS }),
    "jumbo/restock": () => ({ products: [] }),
    call_service: () => ({}),
    ...handlers,
  });
  mock.hass.entities = {
    "todo.jumbo_shopping_list": {
      entity_id: "todo.jumbo_shopping_list",
      device_id: "device-1",
      platform: "jumbo",
      translation_key: "shopping_list",
    },
    "todo.jumbo_basket": {
      entity_id: "todo.jumbo_basket",
      device_id: "device-1",
      platform: "jumbo",
      translation_key: "basket",
    },
  };
  mock.hass.devices = { "device-1": { id: "device-1", config_entries: ["entry-1"] } };
  setup(mock);
  const panel = document.createElement("jumbo-panel");
  panel.hass = mock.hass;
  if (route) {
    panel.route = route;
  }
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

async function navigate(panel: JumboPanel, path: string): Promise<void> {
  panel.route = { prefix: "/jumbo", path };
  await settle(10);
}

const view = (panel: JumboPanel, id: string): HTMLElement | null =>
  root(panel).querySelector<HTMLElement>(`#view-${id}`);

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe("jumbo-panel", () => {
  it("shows the tab of the route with the basket count", async () => {
    const { panel, mock } = await mount({}, { prefix: "/jumbo", path: "/basket" });

    expect(view(panel, "basket")?.hidden).toBe(false);
    expect(view(panel, "shop")?.hidden).toBe(true);
    const current = root(panel).querySelector('.tab[aria-current="page"]');
    expect(current?.id).toBe("tab-basket");
    expect(current?.querySelector(".badge")?.textContent.trim()).toBe("2");
    expect(sentOfType(mock, "jumbo/basket/subscribe")[0]?.entry_id).toBe("entry-1");
    expect(root(panel).querySelector("select.entry")).toBeNull();
  });

  it("opens the shop for an unknown or empty path", async () => {
    const { panel } = await mount({}, { prefix: "/jumbo", path: "" });
    expect(view(panel, "shop")?.hidden).toBe(false);

    await navigate(panel, "/nonsense");
    expect(view(panel, "shop")?.hidden).toBe(false);
  });

  it("navigates through the router of Home Assistant", async () => {
    const { panel } = await mount();
    const changed = vi.fn();
    window.addEventListener("location-changed", changed);
    try {
      root(panel).querySelector<HTMLAnchorElement>("#tab-orders")?.click();
      await settle();
    } finally {
      window.removeEventListener("location-changed", changed);
    }

    expect(location.pathname).toBe("/jumbo/orders");
    expect(changed).toHaveBeenCalledOnce();
  });

  it("switches tabs itself without a route", async () => {
    const { panel } = await mount({}, null);

    root(panel).querySelector<HTMLAnchorElement>("#tab-promotions")?.click();
    await settle(10);

    expect(view(panel, "promotions")?.hidden).toBe(false);
  });

  it.each([
    ["not set up", [], "Jumbo is not set up"],
    ["not loaded", [{ ...ENTRY, state: "setup_retry" }], "Jumbo is not loaded"],
  ])("explains when Jumbo is %s", async (_name, entries, title) => {
    const { panel } = await mount({ "config_entries/get": () => entries });

    expect(root(panel).querySelector(".state h3")?.textContent).toBe(title);
    expect(root(panel).querySelector(".tabs")).toBeNull();
  });

  it("tries the entries again after an error", async () => {
    let fail = true;
    const { panel, mock } = await mount({
      "config_entries/get": () => {
        if (fail) {
          throw wsError("unknown_error");
        }
        return [ENTRY];
      },
    });
    expect(root(panel).querySelector(".state.error")).not.toBeNull();

    fail = false;
    root(panel).querySelector<HTMLButtonElement>(".state .button")?.click();
    await settle(10);

    expect(root(panel).querySelector(".state.error")).toBeNull();
    expect(sentOfType(mock, "jumbo/basket/subscribe")).toHaveLength(1);
  });

  it("lets the user pick one of several accounts and remembers it", async () => {
    localStorage.setItem(ENTRY_STORAGE_KEY, "entry-2");
    const { panel, mock } = await mount({ "config_entries/get": () => [ENTRY, OTHER] });

    const select = root(panel).querySelector<HTMLSelectElement>("select.entry");
    expect(select?.value).toBe("entry-2");
    expect(sentOfType(mock, "jumbo/basket/subscribe").map((m) => m.entry_id)).toEqual(["entry-2"]);

    if (!select) {
      throw new Error("no picker");
    }
    select.value = "entry-1";
    select.dispatchEvent(new Event("change"));
    await settle(10);

    expect(localStorage.getItem(ENTRY_STORAGE_KEY)).toBe("entry-1");
    expect(sentOfType(mock, "jumbo/basket/subscribe").map((m) => m.entry_id)).toEqual([
      "entry-2",
      "entry-1",
    ]);
  });

  it("empties the basket after a confirmation", async () => {
    const { panel, mock } = await mount({}, { prefix: "/jumbo", path: "/basket" });
    const actions = (): Element | null => root(panel).querySelector(".basket-actions");

    actions()?.querySelector<HTMLButtonElement>(".empty")?.click();
    await settle();
    expect(actions()?.textContent).toContain("Remove all 2 products");
    actions()?.querySelector<HTMLButtonElement>(".cancel")?.click();
    await settle();
    expect(actions()?.querySelector(".empty")).not.toBeNull();
    expect(sentOfType(mock, "call_service")).toHaveLength(0);

    actions()?.querySelector<HTMLButtonElement>(".empty")?.click();
    await settle();
    actions()?.querySelector<HTMLButtonElement>(".danger")?.click();
    await settle();

    expect(sentOfType(mock, "call_service")).toEqual([
      {
        type: "call_service",
        domain: "jumbo",
        service: "empty_basket",
        service_data: { config_entry_id: "entry-1" },
      },
    ]);
    expect(actions()?.querySelector(".empty")).not.toBeNull();

    mock.pushBasket(basket({}));
    await settle();
    expect(actions()).toBeNull();
  });

  it("shows a toast when the basket cannot be emptied", async () => {
    const { panel } = await mount(
      { call_service: () => Promise.reject(wsError("home_assistant_error", "Jumbo said no")) },
      { prefix: "/jumbo", path: "/basket" },
    );

    root(panel).querySelector<HTMLButtonElement>(".basket-actions .empty")?.click();
    await settle();
    root(panel).querySelector<HTMLButtonElement>(".basket-actions .danger")?.click();
    await settle();

    expect(root(panel).querySelector(".toast")?.textContent).toContain(
      "The basket could not be emptied. Jumbo said no",
    );
    expect(root(panel).querySelector(".basket-actions.confirm")).not.toBeNull();
  });

  it("opens product details over the views", async () => {
    const { panel } = await mount({
      "jumbo/product": () => ({
        ...basket({ A: 1 }).lines[0]?.product,
        ean: null,
        description: null,
        ingredients: [],
        allergens: { contains: [], may_contain: [] },
        nutri_score: null,
        storage: null,
        preparation: null,
        origin: null,
        safety_warning: null,
      }),
    });
    const content = root(panel).querySelector<HTMLElement>(".content");

    content?.dispatchEvent(
      new CustomEvent("jumbo-open-product", {
        detail: { sku: "A", product: null },
        bubbles: true,
        composed: true,
      }),
    );
    await settle();

    expect(content?.hidden).toBe(true);
    expect(root(panel).querySelector("jumbo-product-detail")?.sku).toBe("A");
  });

  it("defines each shared element once", () => {
    expect(() => {
      defineElement("jumbo-panel")(class extends HTMLElement {});
    }).not.toThrow();
  });
});

describe("orders", () => {
  it("shows current and recent orders with their ETA and cutoff", async () => {
    const { panel, mock } = await mount({}, { prefix: "/jumbo", path: "/orders" });
    const orders = root(root(panel).querySelector("jumbo-orders-view"));

    const sections = [...orders.querySelectorAll("section")];
    expect(sections.map((section) => section.querySelector("h2")?.textContent)).toEqual([
      "Current orders",
      "Recent orders",
    ]);
    expect(sections[0]?.querySelectorAll(".order")).toHaveLength(2);
    const arriving = sections[0]?.querySelector(".order");
    expect(arriving?.querySelector(".stage")?.textContent).toBe("Out for delivery");
    expect(arriving?.querySelector(".eta")?.textContent).toContain("3 stops before yours");
    expect(arriving?.querySelector(".cutoff")).toBeNull();
    expect(sections[0]?.querySelectorAll(".order")[1]?.querySelector(".cutoff")).not.toBeNull();
    const delivered = sections[1]?.querySelector(".order");
    expect(delivered?.querySelector(".kind")?.textContent).toContain("Pickup");
    expect(delivered?.querySelector(".total")?.textContent).toContain("54.31");
    expect(sentOfType(mock, "jumbo/orders/subscribe")).toEqual([
      { type: "jumbo/orders/subscribe", entry_id: "entry-1" },
    ]);
  });

  it("waits with the subscription until the tab opens", async () => {
    const { panel, mock } = await mount();
    expect(sentOfType(mock, "jumbo/orders/subscribe")).toHaveLength(0);

    await navigate(panel, "/orders");

    expect(sentOfType(mock, "jumbo/orders/subscribe")).toHaveLength(1);
  });

  it("shows when there are no orders", async () => {
    const { panel } = await mount(
      { "jumbo/orders/subscribe": () => ({ orders: [] }) },
      { prefix: "/jumbo", path: "/orders" },
    );
    const orders = root(root(panel).querySelector("jumbo-orders-view"));

    expect(orders.querySelector(".state h3")?.textContent).toBe("No orders");
  });

  it("subscribes again after an error and stops when it is removed", async () => {
    let fail = true;
    const { panel, mock } = await mount(
      {
        "jumbo/orders/subscribe": () => {
          if (fail) {
            throw wsError("unavailable");
          }
          return { orders: ORDERS };
        },
      },
      { prefix: "/jumbo", path: "/orders" },
    );
    const orders = root(root(panel).querySelector("jumbo-orders-view"));
    expect(orders.querySelector(".state p")?.textContent).toBe(
      "Jumbo cannot be reached right now.",
    );

    fail = false;
    orders.querySelector<HTMLButtonElement>(".state .button")?.click();
    await settle(10);
    expect(orders.querySelectorAll(".order")).toHaveLength(3);

    const calls = mock.unsubscribe.mock.calls.length;
    panel.remove();
    await settle();
    expect(mock.unsubscribe.mock.calls.length).toBe(calls + 2);
  });

  it("shows what the last order missed and adds it to the basket", async () => {
    const { panel, mock } = await mount(
      {
        call_service: () => ({
          response: { order_id: "990", added: [{ sku: "M1", title: "Milk", quantity: 2 }] },
        }),
      },
      { prefix: "/jumbo", path: "/orders" },
    );
    const orders = root(root(panel).querySelector("jumbo-orders-view"));
    const missing = orders.querySelector(".missing");

    expect([...(missing?.querySelectorAll("li") ?? [])].map((li) => li.textContent.trim())).toEqual(
      ["2× Milk", "1× Organic milk by 1× Fresh milk"],
    );

    missing?.querySelector<HTMLButtonElement>(".add-missing")?.click();
    await settle();

    expect(sentOfType(mock, "call_service")).toEqual([
      {
        type: "call_service",
        domain: "jumbo",
        service: "add_missing_to_basket",
        service_data: { config_entry_id: "entry-1", include_substituted: false },
        return_response: true,
      },
    ]);
    expect(orders.querySelector(".missing .feedback")?.textContent.trim()).toBe(
      "Added 2 products to your basket.",
    );
  });

  it("explains why the missing products could not be added", async () => {
    const { panel } = await mount(
      {
        call_service: () => Promise.reject(wsError("service_validation_error", "Nothing missing")),
      },
      { prefix: "/jumbo", path: "/orders" },
    );
    const orders = root(root(panel).querySelector("jumbo-orders-view"));

    orders.querySelector<HTMLButtonElement>(".add-missing")?.click();
    await settle();

    expect(orders.querySelector(".missing .feedback")?.textContent.trim()).toBe("Nothing missing");
  });
});

describe("promotions", () => {
  it("shows the personal offers", async () => {
    const { panel } = await mount({}, { prefix: "/jumbo", path: "/promotions" });
    const promotions = root(root(panel).querySelector("jumbo-promotions-view"));

    const titles = [...promotions.querySelectorAll("h3")].map((title) => title.textContent);
    expect(titles).toEqual(["10% off", "promo-2"]);
    const validity = [...promotions.querySelectorAll(".validity")].map((p) => p.textContent);
    expect(validity[0]).toMatch(/^Valid from .+ to .+$/);
    expect(validity[1]).toMatch(/^Valid until .+$/);
  });

  it.each([
    ["empty", () => ({ promotions: [] }), "No personal offers"],
    [
      "failing",
      () => {
        throw wsError("auth_failed");
      },
      "Something went wrong",
    ],
  ])("shows a state when the offers are %s", async (_name, handler, title) => {
    const { panel } = await mount(
      { "jumbo/promotions": handler },
      { prefix: "/jumbo", path: "/promotions" },
    );
    const promotions = root(root(panel).querySelector("jumbo-promotions-view"));

    expect(promotions.querySelector(".state h3")?.textContent).toBe(title);
  });
});

describe("shopping list", () => {
  const services = (mock: MockHass): Message[] => sentOfType(mock, "call_service");

  it("shows and changes the items through the to-do entity", async () => {
    const { panel, mock } = await mount({}, { prefix: "/jumbo", path: "/lists" });
    const list = root(root(panel).querySelector("jumbo-shopping-list-view"));

    expect(sentOfType(mock, "todo/item/subscribe")).toEqual([
      { type: "todo/item/subscribe", entity_id: "todo.jumbo_shopping_list" },
    ]);
    const items = [...list.querySelectorAll("li")];
    expect(items.map((item) => item.querySelector(".summary")?.textContent)).toEqual([
      "Bananas",
      "Milk",
    ]);
    expect(items[1]?.classList.contains("done")).toBe(true);

    items[0]?.querySelector<HTMLButtonElement>(".check")?.click();
    items[1]?.querySelector<HTMLButtonElement>(".check")?.click();
    items[1]?.querySelector<HTMLButtonElement>(".remove")?.click();
    const input = list.querySelector("input");
    if (!input) {
      throw new Error("no input");
    }
    input.value = "  Bread ";
    input.dispatchEvent(new Event("input"));
    await settle();
    list.querySelector("form")?.dispatchEvent(new Event("submit", { cancelable: true }));
    await settle();

    const target = { entity_id: "todo.jumbo_shopping_list" };
    expect(services(mock)).toEqual([
      {
        type: "call_service",
        domain: "todo",
        service: "update_item",
        service_data: { item: "item-1", status: "completed" },
        target,
      },
      {
        type: "call_service",
        domain: "todo",
        service: "update_item",
        service_data: { item: "item-2", status: "needs_action" },
        target,
      },
      {
        type: "call_service",
        domain: "todo",
        service: "remove_item",
        service_data: { item: "item-2" },
        target,
      },
      {
        type: "call_service",
        domain: "todo",
        service: "add_item",
        service_data: { item: "Bread" },
        target,
      },
    ]);
    expect(input.value).toBe("");
    expect(root(panel).querySelector("jumbo-lists-view")).not.toBeNull();
  });

  it("shows why a change failed", async () => {
    const { panel } = await mount(
      { call_service: () => Promise.reject(wsError("service_validation_error", "Too long")) },
      { prefix: "/jumbo", path: "/lists" },
    );
    const list = root(root(panel).querySelector("jumbo-shopping-list-view"));

    list.querySelector<HTMLButtonElement>(".check")?.click();
    await settle();

    expect(list.querySelector(".feedback")?.textContent).toContain("Too long");
  });

  it("explains when the entity is disabled", async () => {
    const { panel, mock } = await mount({}, { prefix: "/jumbo", path: "/lists" }, (m) => {
      m.hass.entities = {};
    });
    const list = root(root(panel).querySelector("jumbo-shopping-list-view"));

    expect(list.querySelector(".note")?.textContent).toContain("disabled");
    expect(sentOfType(mock, "todo/item/subscribe")).toHaveLength(0);
  });

  it("shows an empty list", async () => {
    const { panel } = await mount(
      { "todo/item/subscribe": () => ({ items: [] }) },
      { prefix: "/jumbo", path: "/lists" },
    );
    const list = root(root(panel).querySelector("jumbo-shopping-list-view"));

    expect(list.querySelector(".note")?.textContent).toBe("Your shopping list is empty.");
  });
});
