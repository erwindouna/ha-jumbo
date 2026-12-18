import { afterEach, describe, expect, it } from "vitest";
import "../src/components/price-history";
import type { JumboPriceHistory } from "../src/components/price-history";
import { JumboApi } from "../src/data/api";
import { createLocalize } from "../src/i18n";
import type { PriceHistory } from "../src/types";
import { type Handler, mockHass, sentOfType, settle, wsError } from "./helpers";

const point = (date: string, price: number, promo: number | null = null) => ({
  date,
  price,
  promo_price: promo,
  effective: promo ?? price,
});

const HISTORY: PriceHistory = {
  sku: "A",
  current: point("2026-12-18", 2.19, 1.79),
  lowest: 1.79,
  highest: 2.19,
  history: [point("2026-12-16", 2.19), point("2026-12-17", 1.99), point("2026-12-18", 2.19, 1.79)],
};

async function mount(handler: Handler): Promise<{ element: JumboPriceHistory; sent: number }> {
  const mock = mockHass({ "jumbo/price_history": handler });
  const element = Object.assign(document.createElement("jumbo-price-history"), {
    api: new JumboApi(() => mock.hass, "entry-1"),
    sku: "A",
    i18n: { language: "en", localize: createLocalize("en") },
  });
  document.body.append(element);
  await settle();
  return { element, sent: sentOfType(mock, "jumbo/price_history").length };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe("jumbo-price-history", () => {
  it("shows the line and the current, lowest and highest price", async () => {
    const { element, sent } = await mount(() => HISTORY);
    const root = element.shadowRoot;

    expect(sent).toBe(1);
    expect(root?.querySelector("h3")?.textContent).toBe("Price history");
    expect(root?.querySelector("polyline")?.getAttribute("points")?.split(" ")).toHaveLength(3);
    expect([...(root?.querySelectorAll("dd") ?? [])].map((dd) => dd.textContent)).toEqual([
      "€1.79",
      "€1.79",
      "€2.19",
    ]);
  });

  it.each([
    ["price tracking is off", () => Promise.reject(wsError("price_tracking_disabled"))],
    ["the product has no history", () => ({ ...HISTORY, history: [] })],
  ])("shows nothing when %s", async (_name, handler) => {
    const { element } = await mount(handler);

    expect(element.shadowRoot?.querySelector("section")).toBeNull();
  });
});
