import { afterEach, describe, expect, it } from "vitest";
import "../src/components/basket-view";
import "../src/components/lists-view";
import "../src/components/product-tile";
import "../src/components/quantity-stepper";
import type { I18n } from "../src/components/state";
import { JumboApi } from "../src/data/api";
import { BasketStore } from "../src/data/basket-store";
import { createLocalize } from "../src/i18n";
import type { OpenProductDetail, SetQuantityDetail } from "../src/types";
import { basket, deferred, mockHass, product, settle, wsError } from "./helpers";

const i18n: I18n = { language: "en", localize: createLocalize("en") };

function mount<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]>,
): HTMLElementTagNameMap[K] {
  const element = Object.assign(document.createElement(tag), props);
  document.body.append(element);
  return element;
}

function quantityEvents(element: HTMLElement): SetQuantityDetail[] {
  const events: SetQuantityDetail[] = [];
  element.addEventListener("jumbo-set-quantity", (event) => events.push(event.detail));
  return events;
}

function openEvents(element: HTMLElement): OpenProductDetail[] {
  const events: OpenProductDetail[] = [];
  element.addEventListener("jumbo-open-product", (event) => events.push(event.detail));
  return events;
}

const click = (root: ParentNode | null | undefined, selector: string): void => {
  const target = root?.querySelector<HTMLElement>(selector);
  expect(target, selector).not.toBeNull();
  target?.click();
};

afterEach(() => {
  document.body.replaceChildren();
});

describe("jumbo-quantity-stepper", () => {
  it("shows only a plus button for a product that is not in the basket", async () => {
    const stepper = mount("jumbo-quantity-stepper", { sku: "A", label: "Milk", i18n });
    const events = quantityEvents(stepper);
    await stepper.updateComplete;

    const buttons = stepper.shadowRoot?.querySelectorAll("button");
    expect(buttons).toHaveLength(1);
    expect(buttons?.[0]?.getAttribute("aria-label")).toBe("Add Milk to basket");

    click(stepper.shadowRoot, ".plus");
    expect(events).toEqual([{ sku: "A", quantity: 1 }]);
  });

  it("becomes a minus, quantity, plus stepper in the basket", async () => {
    const stepper = mount("jumbo-quantity-stepper", { sku: "A", label: "Milk", quantity: 2, i18n });
    const events = quantityEvents(stepper);
    await stepper.updateComplete;

    expect(stepper.shadowRoot?.querySelector(".quantity")?.textContent).toBe("2");
    click(stepper.shadowRoot, ".plus");
    click(stepper.shadowRoot, ".minus");
    expect(events).toEqual([
      { sku: "A", quantity: 3 },
      { sku: "A", quantity: 1 },
    ]);
  });

  it("respects the step, minimum and maximum of the product", async () => {
    const stepper = mount("jumbo-quantity-stepper", {
      sku: "A",
      label: "Mince",
      quantity: 0,
      spec: { min: 2, max: 6, step: 2, default: 4 },
      i18n,
    });
    const events = quantityEvents(stepper);
    await stepper.updateComplete;
    click(stepper.shadowRoot, ".plus");

    stepper.quantity = 6;
    await stepper.updateComplete;
    expect(stepper.shadowRoot?.querySelector<HTMLButtonElement>(".plus")?.disabled).toBe(true);
    click(stepper.shadowRoot, ".minus");

    stepper.quantity = 2;
    await stepper.updateComplete;
    expect(stepper.shadowRoot?.querySelector(".minus")?.getAttribute("aria-label")).toBe(
      "Remove Mince from basket",
    );
    click(stepper.shadowRoot, ".minus");

    expect(events.map((event) => event.quantity)).toEqual([4, 4, 0]);
  });

  it("blocks adding when disabled but still allows lowering", async () => {
    const stepper = mount("jumbo-quantity-stepper", {
      sku: "A",
      label: "Milk",
      quantity: 2,
      disabled: true,
      i18n,
    });
    await stepper.updateComplete;
    expect(stepper.shadowRoot?.querySelector<HTMLButtonElement>(".plus")?.disabled).toBe(true);
    expect(stepper.shadowRoot?.querySelector<HTMLButtonElement>(".minus")?.disabled).toBe(false);
  });
});

describe("jumbo-product-tile", () => {
  it("shows the product with a lazy image and prices", async () => {
    const tile = mount("jumbo-product-tile", {
      product: product("A", { image: "data:image/svg+xml,a", title: "Whole milk" }),
      i18n,
    });
    await tile.updateComplete;
    const root = tile.shadowRoot;
    expect(root?.querySelector(".title")?.textContent.trim()).toBe("Whole milk");
    expect(root?.querySelector(".price")?.textContent).toBe("€1.99");
    expect(root?.querySelector(".unit-price")?.textContent).toBe("€1.99/l");
    expect(root?.querySelector(".old-price")).toBeNull();

    const image = root?.querySelector("jumbo-product-image");
    await image?.updateComplete;
    const img = image?.shadowRoot?.querySelector("img");
    expect(img?.getAttribute("alt")).toBe("Whole milk");
    expect(img?.getAttribute("loading")).toBe("lazy");
  });

  it("opens the details from the title and the image", async () => {
    const shown = product("A");
    const tile = mount("jumbo-product-tile", { product: shown, i18n });
    const opened = openEvents(tile);
    await tile.updateComplete;

    click(tile.shadowRoot, ".title button");
    click(tile.shadowRoot, ".open-image");

    expect(opened).toEqual([
      { sku: "A", product: shown },
      { sku: "A", product: shown },
    ]);
    expect(tile.shadowRoot?.querySelector(".title button")?.getAttribute("title")).toBe(
      "Details of Product A",
    );
  });

  it("highlights a promo price and strikes the old price", async () => {
    const tile = mount("jumbo-product-tile", {
      product: product("A", { price: 299, promo_price: 199 }),
      i18n,
    });
    await tile.updateComplete;
    const root = tile.shadowRoot;
    expect(root?.querySelector(".price.promo")?.textContent).toContain("€1.99");
    expect(root?.querySelector("s.old-price")?.textContent).toContain("€2.99");
    expect(root?.querySelector(".badge")?.textContent).toBe("Offer");
  });

  it("marks an unavailable product and offers no add button", async () => {
    const tile = mount("jumbo-product-tile", { product: product("A", { available: false }), i18n });
    await tile.updateComplete;
    expect(tile.shadowRoot?.querySelector(".unavailable-label")?.textContent).toBe("Unavailable");
    expect(tile.shadowRoot?.querySelector("jumbo-quantity-stepper")).toBeNull();
  });

  it("falls back to a placeholder without an image", async () => {
    const tile = mount("jumbo-product-tile", { product: product("A"), i18n });
    await tile.updateComplete;
    const image = tile.shadowRoot?.querySelector("jumbo-product-image");
    await image?.updateComplete;
    expect(image?.shadowRoot?.querySelector("img")).toBeNull();
    expect(image?.shadowRoot?.querySelector(".placeholder")?.getAttribute("aria-label")).toBe(
      "Product A",
    );
  });
});

describe("jumbo-basket-view", () => {
  async function mountBasket(data = basket({ A: 2, B: 1 })) {
    const mock = mockHass({ "jumbo/basket/subscribe": () => data });
    const store = new BasketStore(new JumboApi(() => mock.hass, "entry-1"));
    await store.connect();
    const view = mount("jumbo-basket-view", { snapshot: store.snapshot, i18n });
    await view.updateComplete;
    return view;
  }

  it("shows skeletons until the basket arrives", async () => {
    const mock = mockHass();
    const store = new BasketStore(new JumboApi(() => mock.hass, "entry-1"));
    const view = mount("jumbo-basket-view", { snapshot: store.snapshot, i18n });
    await view.updateComplete;
    expect(view.shadowRoot?.querySelectorAll(".skeleton").length).toBeGreaterThan(0);
  });

  it("shows lines, totals and the progress to the minimum order amount", async () => {
    const view = await mountBasket();
    const root = view.shadowRoot;
    expect(root?.querySelectorAll("li.line")).toHaveLength(2);
    expect(root?.querySelector(".totals")?.textContent.replace(/\s+/g, " ").trim()).toBe(
      "Products €12.00 Discount -€2.00 Total €10.00",
    );
    const bar = root?.querySelector("[role=progressbar]");
    expect(bar?.getAttribute("aria-valuenow")).toBe("20");
    expect(bar?.getAttribute("aria-valuetext")).toBe("€40.00 more for the minimum of €50.00");
  });

  it("opens the details of a line from its title and image", async () => {
    const view = await mountBasket();
    const opened = openEvents(view);
    click(view.shadowRoot, "li.line button.title");
    click(view.shadowRoot, "li.line button.thumb");
    expect(opened).toEqual([
      { sku: "A", product: product("A") },
      { sku: "A", product: product("A") },
    ]);
  });

  it("shows a reached minimum and hides a zero discount", async () => {
    const view = await mountBasket(
      basket(
        { A: 1 },
        {
          total: "60.00",
          item_total: "60.00",
          discount: "0.00",
          minimum_order: { home_delivery: { reached: true, amount: "50.00" }, collection: null },
        },
      ),
    );
    const root = view.shadowRoot;
    expect(root?.querySelector(".minimum.reached")).not.toBeNull();
    expect(root?.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow")).toBe("100");
    expect(root?.querySelector(".discount")).toBeNull();
  });

  it("removes a line", async () => {
    const view = await mountBasket();
    const events = quantityEvents(view);
    click(view.shadowRoot, "li.line .remove");
    expect(events).toEqual([{ sku: "A", quantity: 0 }]);
  });

  it("shows a line whose product is unknown", async () => {
    const data = basket({ A: 1 });
    data.lines = [{ id: "x", sku: "999", quantity: 1, product: null }];
    const view = await mountBasket(data);
    expect(view.shadowRoot?.querySelector(".title")?.textContent.trim()).toBe(
      "Unknown product (999)",
    );
  });

  it("shows the empty state", async () => {
    const view = await mountBasket(basket({}));
    expect(view.shadowRoot?.querySelector(".state h3")?.textContent).toBe("Your basket is empty");
  });
});

describe("jumbo-lists-view", () => {
  it("shows the lists first and then the products of the chosen list", async () => {
    const mock = mockHass({
      "jumbo/lists": () => ({
        lists: [
          { id: "L1", title: "Week", product_count: 2 },
          { id: "L2", title: "Party", product_count: 0 },
        ],
      }),
      "jumbo/list": () => ({ title: "Week", products: [product("A"), product("B")], total: 2 }),
    });
    const view = mount("jumbo-lists-view", {
      api: new JumboApi(() => mock.hass, "entry-1"),
      i18n,
      active: false,
    });
    await settle();
    expect(mock.sent).toHaveLength(0);

    view.active = true;
    await settle();
    const root = view.shadowRoot;
    expect([...(root?.querySelectorAll(".list-title") ?? [])].map((e) => e.textContent)).toEqual([
      "Week",
      "Party",
    ]);

    click(root, ".list");
    await settle();
    expect(mock.sent.at(-1)).toEqual({
      type: "jumbo/list",
      entry_id: "entry-1",
      list_id: "L1",
      offset: 0,
      limit: 24,
    });
    expect(root?.querySelector("h2")?.textContent).toBe("Week");
    const grid = root?.querySelector("jumbo-product-grid");
    await grid?.updateComplete;
    expect(grid?.shadowRoot?.querySelectorAll("jumbo-product-tile")).toHaveLength(2);

    click(root, ".back");
    await settle();
    expect(root?.querySelectorAll(".list")).toHaveLength(2);
  });

  async function openList(handlers: Parameters<typeof mockHass>[0]) {
    const mock = mockHass({
      "jumbo/lists": () => ({ lists: [{ id: "L1", title: "Week", product_count: 2 }] }),
      "jumbo/list": () => ({ title: "Week", products: [product("A"), product("B")], total: 2 }),
      ...handlers,
    });
    const view = mount("jumbo-lists-view", {
      api: new JumboApi(() => mock.hass, "entry-1"),
      i18n,
      active: true,
    });
    await settle();
    click(view.shadowRoot, ".list");
    await settle();
    return { mock, root: view.shadowRoot };
  }

  it("adds all products of a list to the basket and confirms it", async () => {
    const answer = deferred<unknown>();
    const { mock, root } = await openList({ call_service: () => answer.promise });

    click(root, ".add-all");
    await settle();
    expect(mock.sent.at(-1)).toEqual({
      type: "call_service",
      domain: "jumbo",
      service: "add_list_to_basket",
      service_data: { config_entry_id: "entry-1", list_id: "L1" },
      return_response: true,
    });
    const button = root?.querySelector<HTMLButtonElement>(".add-all");
    expect(button?.disabled).toBe(true);
    expect(button?.textContent.trim()).toBe("Adding…");

    answer.resolve({
      context: { id: "1" },
      response: {
        list: "Week",
        added: [
          { sku: "A", title: "A", quantity: 2 },
          { sku: "B", title: "B", quantity: 1 },
        ],
        skipped: [{ sku: "C", title: "C" }],
      },
    });
    await settle();
    expect(button?.disabled).toBe(false);
    const feedback = root?.querySelector(".feedback");
    expect(feedback?.getAttribute("role")).toBe("status");
    expect(feedback?.textContent.trim()).toBe(
      "Added 3 products to your basket. 1 unavailable products were skipped.",
    );

    click(root, ".back");
    await settle();
    click(root, ".list");
    await settle();
    expect(root?.querySelector(".feedback")).toBeNull();
  });

  it.each([
    [
      wsError("service_validation_error", "No product list found with ID L1."),
      "No product list found with ID L1.",
    ],
    [wsError("unavailable"), "Jumbo cannot be reached right now."],
    [new Error("boom"), "The list could not be added to the basket."],
  ])("shows why adding a list failed", async (error, text) => {
    const { root } = await openList({
      call_service: () => {
        throw error;
      },
    });

    click(root, ".add-all");
    await settle();
    const feedback = root?.querySelector(".feedback");
    expect(feedback?.getAttribute("role")).toBe("alert");
    expect(feedback?.textContent.trim()).toBe(text);
  });

  it("offers no add all button for an empty list", async () => {
    const { root } = await openList({
      "jumbo/list": () => ({ title: "Week", products: [], total: 0 }),
    });
    expect(root?.querySelector(".add-all")).toBeNull();
  });

  it("shows an empty state without lists", async () => {
    const mock = mockHass({ "jumbo/lists": () => ({ lists: [] }) });
    const view = mount("jumbo-lists-view", {
      api: new JumboApi(() => mock.hass, "entry-1"),
      i18n,
      active: true,
    });
    await settle();
    expect(view.shadowRoot?.querySelector(".state h3")?.textContent).toBe("No lists");
  });
});
