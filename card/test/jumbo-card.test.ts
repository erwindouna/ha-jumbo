import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/index";
import type { JumboCardEditor } from "../src/editor";
import { JumboCard } from "../src/jumbo-card";
import type { Basket, JumboCardConfig } from "../src/types";
import {
  basket,
  deferred,
  type Handler,
  type MockHass,
  mockHass,
  product,
  productDetail,
  sentOfType,
  settle,
  wsError,
} from "./helpers";

async function mount(
  handlers: Record<string, Handler> = {},
  config: JumboCardConfig = { type: "custom:jumbo-card" },
  language = "en",
): Promise<{ card: JumboCard; mock: MockHass }> {
  const mock = mockHass(
    { "jumbo/basket/subscribe": () => basket({ A: 1, B: 2 }), ...handlers },
    language,
  );
  const card = document.createElement("jumbo-card");
  card.setConfig(config);
  card.hass = mock.hass;
  document.body.append(card);
  await settle();
  return { card, mock };
}

const root = (card: JumboCard): ShadowRoot => {
  if (!card.shadowRoot) {
    throw new Error("card did not render");
  }
  return card.shadowRoot;
};

const badge = (card: JumboCard): string | undefined =>
  root(card).querySelector("#tab-basket .badge")?.textContent.trim();

async function openEarlier(card: JumboCard): Promise<ShadowRoot> {
  root(card).querySelector<HTMLElement>("#tab-earlier")?.click();
  await settle();
  const grid = root(card)
    .querySelector("jumbo-earlier-view")
    ?.shadowRoot?.querySelector("jumbo-product-grid");
  await settle();
  const tile = grid?.shadowRoot?.querySelector("jumbo-product-tile");
  const stepper = tile?.shadowRoot?.querySelector("jumbo-quantity-stepper");
  if (!stepper?.shadowRoot) {
    throw new Error("no stepper");
  }
  return stepper.shadowRoot;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe("jumbo-card", () => {
  it("registers the card for the card picker", () => {
    expect(window.customCards).toEqual([
      expect.objectContaining({ type: "jumbo-card", name: "Jumbo" }),
    ]);
    expect(JumboCard.getStubConfig()).toEqual({ type: "custom:jumbo-card" });
    expect(JumboCard.getConfigElement().localName).toBe("jumbo-card-editor");
  });

  it("rejects a config with a wrong entry id", () => {
    const card = document.createElement("jumbo-card");
    expect(() => {
      card.setConfig({ type: "custom:jumbo-card", entry_id: 5 } as unknown as JumboCardConfig);
    }).toThrow("entry_id");
  });

  it("finds the only entry and subscribes to its basket", async () => {
    const { card, mock } = await mount();
    expect(mock.sent.map((message) => message.type)).toEqual([
      "config_entries/get",
      "jumbo/basket/subscribe",
    ]);
    expect(mock.sent[1]).toEqual({ type: "jumbo/basket/subscribe", entry_id: "entry-1" });
    expect(root(card).querySelectorAll("[role=tab]")).toHaveLength(4);
    expect(badge(card)).toBe("2");
  });

  it("uses the configured entry without looking it up", async () => {
    const { mock } = await mount({}, { type: "custom:jumbo-card", entry_id: "chosen" });
    expect(mock.sent).toEqual([{ type: "jumbo/basket/subscribe", entry_id: "chosen" }]);
  });

  it("follows basket events in the badge and the basket tab", async () => {
    const { card, mock } = await mount();
    mock.pushBasket(basket({ A: 1, B: 2, C: 1 }));
    await settle();
    expect(badge(card)).toBe("3");

    root(card).querySelector<HTMLElement>("#tab-basket")?.click();
    await settle();
    expect(root(card).querySelector("#panel-basket")?.hasAttribute("hidden")).toBe(false);
    expect(root(card).querySelector("#panel-search")?.hasAttribute("hidden")).toBe(true);
    const view = root(card).querySelector("jumbo-basket-view");
    expect(view?.shadowRoot?.querySelectorAll("li.line")).toHaveLength(3);

    mock.pushBasket(basket({}));
    await settle();
    expect(badge(card)).toBeUndefined();
    expect(view?.shadowRoot?.querySelector(".state h3")?.textContent).toBe("Your basket is empty");
  });

  it("subscribes again after a reconnect", async () => {
    const { card, mock } = await mount();
    mock.handlers["jumbo/basket/subscribe"] = () => basket({ A: 1 });
    mock.reconnect();
    await settle();
    expect(sentOfType(mock, "jumbo/basket/subscribe")).toHaveLength(2);
    expect(badge(card)).toBe("1");
  });

  it("switches tabs with the arrow keys", async () => {
    const { card } = await mount();
    const tablist = root(card).querySelector("[role=tablist]");
    tablist?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await settle();
    expect(root(card).querySelector("#tab-basket")?.getAttribute("aria-selected")).toBe("true");
    tablist?.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    await settle();
    expect(root(card).querySelector("#tab-lists")?.getAttribute("aria-selected")).toBe("true");
    tablist?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await settle();
    expect(root(card).querySelector("#tab-search")?.getAttribute("aria-selected")).toBe("true");
  });

  it("loads previously bought products only when the tab is opened", async () => {
    const { card, mock } = await mount({
      "jumbo/earlier_bought": () => ({ products: [product("A"), product("C")], total: 2 }),
    });
    expect(sentOfType(mock, "jumbo/earlier_bought")).toHaveLength(0);
    const stepper = await openEarlier(card);
    expect(sentOfType(mock, "jumbo/earlier_bought")).toHaveLength(1);
    expect(stepper.querySelector(".quantity")?.textContent).toBe("1");
  });

  it("updates optimistically and takes over the server answer", async () => {
    const answer = deferred<Basket>();
    const { card, mock } = await mount({
      "jumbo/earlier_bought": () => ({ products: [product("C")], total: 1 }),
      "jumbo/basket/set_quantity": () => answer.promise,
    });
    const stepper = await openEarlier(card);
    expect(stepper.querySelector(".quantity")).toBeNull();

    stepper.querySelector<HTMLElement>(".plus")?.click();
    await settle();
    expect(sentOfType(mock, "jumbo/basket/set_quantity")).toEqual([
      { type: "jumbo/basket/set_quantity", entry_id: "entry-1", sku: "C", quantity: 1 },
    ]);
    expect(stepper.querySelector(".quantity")?.textContent).toBe("1");
    expect(badge(card)).toBe("3");

    answer.resolve(basket({ A: 1, B: 2, C: 2 }));
    await settle();
    expect(stepper.querySelector(".quantity")?.textContent).toBe("2");
    expect(root(card).querySelector(".toast")).toBeNull();
  });

  it("opens the details of a product over the tabs and goes back", async () => {
    const { card, mock } = await mount({
      "jumbo/earlier_bought": () => ({ products: [product("A")], total: 1 }),
      "jumbo/product": () => productDetail("A"),
      "jumbo/basket/set_quantity": () => basket({ A: 2, B: 2 }),
    });
    await openEarlier(card);
    const tile = root(card)
      .querySelector("jumbo-earlier-view")
      ?.shadowRoot?.querySelector("jumbo-product-grid")
      ?.shadowRoot?.querySelector("jumbo-product-tile");
    const opener = tile?.shadowRoot?.querySelector<HTMLButtonElement>(".title button");
    if (!opener) {
      throw new Error("no title button");
    }
    const focus = vi.spyOn(opener, "focus");
    opener.click();
    await settle();

    expect(sentOfType(mock, "jumbo/product")).toEqual([
      { type: "jumbo/product", entry_id: "entry-1", sku: "A" },
    ]);
    expect(root(card).querySelector(".tabs")?.hasAttribute("hidden")).toBe(true);
    const detail = root(card).querySelector("jumbo-product-detail");
    expect(detail?.quantity).toBe(1);
    const stepper = detail?.shadowRoot?.querySelector("jumbo-quantity-stepper");
    stepper?.shadowRoot?.querySelector<HTMLElement>(".plus")?.click();
    await settle();
    expect(sentOfType(mock, "jumbo/basket/set_quantity")).toHaveLength(1);
    expect(detail?.quantity).toBe(2);

    detail?.shadowRoot?.querySelector<HTMLButtonElement>(".close")?.click();
    await settle();
    expect(root(card).querySelector("jumbo-product-detail")).toBeNull();
    expect(root(card).querySelector(".tabs")?.hasAttribute("hidden")).toBe(false);
    expect(focus).toHaveBeenCalledOnce();
  });

  it("rolls back and shows a message when the change fails", async () => {
    const answer = deferred<Basket>();
    const { card } = await mount({
      "jumbo/earlier_bought": () => ({ products: [product("C")], total: 1 }),
      "jumbo/basket/set_quantity": () => answer.promise,
    });
    const stepper = await openEarlier(card);
    stepper.querySelector<HTMLElement>(".plus")?.click();
    await settle();
    expect(badge(card)).toBe("3");

    answer.reject(wsError("invalid", "Maximum reached."));
    await settle();
    expect(stepper.querySelector(".quantity")).toBeNull();
    expect(badge(card)).toBe("2");
    const toast = root(card).querySelector(".toast");
    expect(toast?.getAttribute("role")).toBe("alert");
    expect(toast?.querySelector("span")?.textContent).toBe(
      "The basket could not be changed. Jumbo refused the request. Maximum reached.",
    );

    toast?.querySelector("button")?.click();
    await settle();
    expect(root(card).querySelector(".toast")).toBeNull();
  });

  it.each<[string, Record<string, Handler>, string]>([
    ["no entry", { "config_entries/get": () => [] }, "Jumbo is not set up"],
    [
      "an entry that is not loaded",
      {
        "config_entries/get": () => [
          { entry_id: "e", domain: "jumbo", title: "Jumbo", state: "setup_error" },
        ],
      },
      "Jumbo is not loaded",
    ],
    [
      "an integration without websocket commands",
      {
        "jumbo/basket/subscribe": () => {
          throw wsError("unknown_command");
        },
      },
      "Jumbo is not set up",
    ],
  ])("explains %s", async (_name, handlers, title) => {
    const { card } = await mount(handlers);
    expect(root(card).querySelector(".state.error h3")?.textContent).toBe(title);
    expect(root(card).querySelector("[role=tablist]")).toBeNull();
  });

  it("recovers with the retry button", async () => {
    let entries: unknown[] = [];
    const { card } = await mount({ "config_entries/get": () => entries });
    expect(root(card).querySelector(".state.error")).not.toBeNull();

    entries = [{ entry_id: "entry-1", domain: "jumbo", title: "Jumbo", state: "loaded" }];
    root(card).querySelector<HTMLElement>(".state .button")?.click();
    await settle();
    expect(root(card).querySelector(".state.error")).toBeNull();
    expect(badge(card)).toBe("2");
  });

  it("shows Dutch texts for a Dutch user", async () => {
    const { card } = await mount({}, { type: "custom:jumbo-card" }, "nl");
    expect(root(card).querySelector("#tab-basket .tab-label")?.textContent).toBe("Mandje");
  });

  it("unsubscribes when removed and subscribes again when added back", async () => {
    const { card, mock } = await mount();
    card.remove();
    await settle();
    expect(mock.subscriptions()).toBe(0);
    document.body.append(card);
    await settle();
    expect(mock.subscriptions()).toBe(1);
  });

  it("starts over when another entry is configured", async () => {
    const { card, mock } = await mount({}, { type: "custom:jumbo-card", entry_id: "one" });
    card.setConfig({ type: "custom:jumbo-card", entry_id: "two" });
    await settle();
    expect(sentOfType(mock, "jumbo/basket/subscribe").map((m) => m.entry_id)).toEqual([
      "one",
      "two",
    ]);
    expect(mock.subscriptions()).toBe(1);
  });
});

interface SelectorElement extends HTMLElement {
  selector?: unknown;
  value?: unknown;
}

describe("jumbo-card-editor", () => {
  async function mountEditor(config: JumboCardConfig) {
    const editor: JumboCardEditor = document.createElement("jumbo-card-editor");
    editor.setConfig(config);
    editor.hass = mockHass().hass;
    document.body.append(editor);
    await editor.updateComplete;
    const selector = editor.shadowRoot?.querySelector<SelectorElement>("ha-selector");
    if (!selector) {
      throw new Error("no selector");
    }
    const configs: unknown[] = [];
    editor.addEventListener("config-changed", (event) => {
      configs.push((event as CustomEvent<{ config: JumboCardConfig }>).detail.config);
    });
    const choose = (value: string | undefined): void => {
      selector.dispatchEvent(new CustomEvent("value-changed", { detail: { value } }));
    };
    return { selector, configs, choose };
  }

  it("offers the Jumbo config entries", async () => {
    const { selector } = await mountEditor({ type: "custom:jumbo-card", entry_id: "one" });
    expect(selector.selector).toEqual({ config_entry: { integration: "jumbo" } });
    expect(selector.value).toBe("one");
  });

  it("reports the chosen entry and removes a cleared one", async () => {
    const { configs, choose } = await mountEditor({ type: "custom:jumbo-card", entry_id: "one" });
    choose("two");
    choose(undefined);
    expect(configs).toEqual([
      { type: "custom:jumbo-card", entry_id: "two" },
      { type: "custom:jumbo-card" },
    ]);
  });
});
