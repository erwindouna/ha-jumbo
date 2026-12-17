import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/components/search-view";
import { type JumboSearchView, SUGGEST_DELAY } from "../src/components/search-view";
import { JumboApi } from "../src/data/api";
import { createLocalize } from "../src/i18n";
import { type Handler, type MockHass, mockHass, product, sentOfType, wsError } from "./helpers";

const i18n = { language: "en", localize: createLocalize("en") };

async function flush(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
  await vi.advanceTimersByTimeAsync(0);
}

function mount(handlers: Record<string, Handler>): { view: JumboSearchView; mock: MockHass } {
  const mock = mockHass(handlers);
  const view = document.createElement("jumbo-search-view");
  view.api = new JumboApi(() => mock.hass, "entry-1");
  view.i18n = i18n;
  document.body.append(view);
  return { view, mock };
}

function input(view: JumboSearchView): HTMLInputElement {
  const element = view.shadowRoot?.querySelector("input");
  if (!element) {
    throw new Error("no search input");
  }
  return element;
}

function type(view: JumboSearchView, text: string): void {
  const element = input(view);
  element.value = text;
  element.dispatchEvent(new Event("input", { bubbles: true }));
}

function press(view: JumboSearchView, key: string): void {
  input(view).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
}

function submit(view: JumboSearchView): void {
  view.shadowRoot
    ?.querySelector("form")
    ?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
}

const options = (view: JumboSearchView): string[] =>
  [...(view.shadowRoot?.querySelectorAll("[role=option]") ?? [])].map((option) =>
    option.textContent.trim(),
  );

async function tiles(view: JumboSearchView): Promise<number> {
  const grid = view.shadowRoot?.querySelector("jumbo-product-grid");
  await grid?.updateComplete;
  return grid?.shadowRoot?.querySelectorAll("jumbo-product-tile").length ?? 0;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe("jumbo-search-view", () => {
  it("invites to search at first", async () => {
    const { view } = mount({});
    await flush();
    expect(view.shadowRoot?.querySelector(".state h3")?.textContent).toBe("Find your groceries");
  });

  it("asks for suggestions once typing pauses", async () => {
    const { view, mock } = mount({
      "jumbo/suggestions": () => ({ suggestions: ["melk", "melk halfvol"] }),
    });
    await flush();

    type(view, "m");
    await vi.advanceTimersByTimeAsync(SUGGEST_DELAY);
    expect(sentOfType(mock, "jumbo/suggestions")).toHaveLength(0);

    type(view, "me");
    await vi.advanceTimersByTimeAsync(SUGGEST_DELAY - 1);
    type(view, "mel");
    await vi.advanceTimersByTimeAsync(SUGGEST_DELAY - 1);
    expect(sentOfType(mock, "jumbo/suggestions")).toHaveLength(0);

    await vi.advanceTimersByTimeAsync(1);
    await flush();
    expect(sentOfType(mock, "jumbo/suggestions")).toEqual([
      { type: "jumbo/suggestions", entry_id: "entry-1", query: "mel" },
    ]);
    expect(options(view)).toEqual(["melk", "melk halfvol"]);
    expect(input(view).getAttribute("aria-expanded")).toBe("true");
  });

  it("searches for the typed text on submit", async () => {
    const { view, mock } = mount({
      "jumbo/search": () => ({ products: [product("A"), product("B")], total: 2 }),
    });
    await flush();
    type(view, " melk ");
    submit(view);
    await flush();

    expect(sentOfType(mock, "jumbo/search")).toEqual([
      { type: "jumbo/search", entry_id: "entry-1", query: "melk", offset: 0, limit: 24 },
    ]);
    // Submitting cancels the suggestion request that was still waiting.
    await vi.advanceTimersByTimeAsync(SUGGEST_DELAY);
    expect(sentOfType(mock, "jumbo/suggestions")).toHaveLength(0);
    expect(view.shadowRoot?.querySelector(".count")?.textContent.trim()).toBe("2 results");
    expect(await tiles(view)).toBe(2);
  });

  it("searches for a suggestion chosen with the keyboard", async () => {
    const { view, mock } = mount({
      "jumbo/suggestions": () => ({ suggestions: ["melk", "melk halfvol"] }),
      "jumbo/search": () => ({ products: [], total: 0 }),
    });
    await flush();
    type(view, "me");
    await vi.advanceTimersByTimeAsync(SUGGEST_DELAY);
    await flush();

    press(view, "ArrowDown");
    press(view, "ArrowDown");
    await flush();
    expect(input(view).getAttribute("aria-activedescendant")).toBe("suggestion-1");
    submit(view);
    await flush();

    expect(sentOfType(mock, "jumbo/search")[0]?.query).toBe("melk halfvol");
    expect(input(view).value).toBe("melk halfvol");
    expect(view.shadowRoot?.querySelector(".state h3")?.textContent).toBe("Nothing found");
  });

  it("searches for a clicked suggestion and closes the list on Escape", async () => {
    const { view, mock } = mount({
      "jumbo/suggestions": () => ({ suggestions: ["melk"] }),
      "jumbo/search": () => ({ products: [product("A")], total: 1 }),
    });
    await flush();
    type(view, "me");
    await vi.advanceTimersByTimeAsync(SUGGEST_DELAY);
    await flush();

    press(view, "Escape");
    await flush();
    expect(input(view).getAttribute("aria-expanded")).toBe("false");

    view.shadowRoot?.querySelector<HTMLElement>("[role=option]")?.click();
    await flush();
    expect(sentOfType(mock, "jumbo/search")[0]?.query).toBe("melk");
  });

  it("loads more results", async () => {
    const { view, mock } = mount({
      "jumbo/search": (message) =>
        message.offset === 0
          ? { products: [product("A"), product("B")], total: 3 }
          : { products: [product("C")], total: 3 },
    });
    await flush();
    type(view, "melk");
    submit(view);
    await flush();

    const grid = view.shadowRoot?.querySelector("jumbo-product-grid");
    await grid?.updateComplete;
    grid?.shadowRoot?.querySelector<HTMLButtonElement>(".more button")?.click();
    await flush();

    expect(sentOfType(mock, "jumbo/search").map((message) => message.offset)).toEqual([0, 2]);
    expect(await tiles(view)).toBe(3);
    expect(grid?.shadowRoot?.querySelector(".more")).toBeNull();
  });

  it("shows an error with a retry", async () => {
    let fail = true;
    const { view } = mount({
      "jumbo/search": () => {
        if (fail) {
          throw wsError("unavailable");
        }
        return { products: [product("A")], total: 1 };
      },
    });
    await flush();
    type(view, "melk");
    submit(view);
    await flush();
    expect(view.shadowRoot?.querySelector(".state.error p")?.textContent).toBe(
      "Jumbo cannot be reached right now.",
    );

    fail = false;
    view.shadowRoot?.querySelector<HTMLButtonElement>(".state .button")?.click();
    await flush();
    expect(await tiles(view)).toBe(1);
  });

  it("keeps working when suggestions fail and clears the search", async () => {
    const { view } = mount({
      "jumbo/suggestions": () => {
        throw wsError("unavailable");
      },
      "jumbo/search": () => ({ products: [product("A")], total: 1 }),
    });
    await flush();
    type(view, "melk");
    await vi.advanceTimersByTimeAsync(SUGGEST_DELAY);
    await flush();
    expect(options(view)).toEqual([]);

    submit(view);
    await flush();
    expect(await tiles(view)).toBe(1);

    view.shadowRoot?.querySelector<HTMLButtonElement>(".clear")?.click();
    await flush();
    expect(input(view).value).toBe("");
    expect(view.shadowRoot?.querySelector(".state h3")?.textContent).toBe("Find your groceries");
  });
});
