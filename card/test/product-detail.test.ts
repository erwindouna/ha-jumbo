import { afterEach, describe, expect, it } from "vitest";
import "../src/components/product-detail";
import type { JumboProductDetail } from "../src/components/product-detail";
import type { I18n } from "../src/components/state";
import { JumboApi } from "../src/data/api";
import { createLocalize } from "../src/i18n";
import type { ProductDetail } from "../src/types";
import {
  deferred,
  type Handler,
  mockHass,
  product,
  productDetail,
  settle,
  wsError,
} from "./helpers";

async function mountDetail(
  handler: Handler,
  props: Partial<JumboProductDetail> = {},
  language = "en",
): Promise<JumboProductDetail> {
  const mock = mockHass({ "jumbo/product": handler });
  const element = Object.assign(document.createElement("jumbo-product-detail"), {
    api: new JumboApi(() => mock.hass, "entry-1"),
    sku: "A",
    i18n: { language, localize: createLocalize(language) } satisfies I18n,
    ...props,
  });
  document.body.append(element);
  await settle();
  return element;
}

const root = (element: JumboProductDetail): ShadowRoot => {
  if (!element.shadowRoot) {
    throw new Error("detail did not render");
  }
  return element.shadowRoot;
};

const text = (element: JumboProductDetail, selector: string): string | undefined =>
  root(element).querySelector(selector)?.textContent.replace(/\s+/g, " ").trim();

afterEach(() => {
  document.body.replaceChildren();
});

describe("jumbo-product-detail", () => {
  it("shows the image, price, Nutri-Score, allergens and ingredients", async () => {
    const element = await mountDetail(() =>
      productDetail("A", { price: 299, promo_price: 199, image: "data:image/svg+xml,a" }),
    );
    expect(text(element, "h2")).toBe("Product A");
    expect(text(element, ".brand")).toBe("Brand");
    expect(text(element, ".price")).toBe("Now €1.99 €1.99");
    expect(root(element).querySelector(".badge")).not.toBeNull();
    const score = root(element).querySelector(".nutri-score");
    expect(score?.getAttribute("aria-label")).toBe("Nutri-Score B");
    expect(score?.querySelector(".active")?.textContent).toBe("B");
    expect(text(element, ".allergens .contains")).toBe("Contains milk");
    expect(text(element, ".allergens .may-contain")).toBe("May contain soy");
    expect(text(element, ".ingredients p")).toBe("Semi-skimmed MILK");
    expect(root(element).querySelector(".description p")?.textContent).toBe(
      "Fresh and creamy.\nFrom Dutch farms.",
    );
    expect(text(element, ".storage p")).toBe("Keep refrigerated.");
    expect(text(element, ".origin p")).toBe("Netherlands");
    expect(root(element).querySelector(".preparation")).toBeNull();
    expect(text(element, ".ean")).toBe("Barcode: 8710000000001");
    const link = root(element).querySelector("footer a");
    expect(link?.getAttribute("href")).toBe("https://shop.example/A");
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
    expect(root(element).querySelector(".no-details")).toBeNull();
  });

  it("asks for the details of its product", async () => {
    const requested: unknown[] = [];
    await mountDetail((message) => {
      requested.push(message);
      return productDetail("A");
    });
    expect(requested).toEqual([{ type: "jumbo/product", entry_id: "entry-1", sku: "A" }]);
  });

  it("shows the preview while the details load", async () => {
    const pending = deferred<ProductDetail>();
    const element = await mountDetail(() => pending.promise, {
      preview: product("A", { title: "Whole milk" }),
    });
    expect(text(element, "h2")).toBe("Whole milk");
    expect(root(element).querySelector(".loading")?.getAttribute("aria-busy")).toBe("true");
    expect(root(element).querySelector(".hero-skeleton")).toBeNull();

    pending.resolve(productDetail("A", { title: "Whole milk" }));
    await settle();
    expect(root(element).querySelector(".loading")).toBeNull();
    expect(root(element).querySelector(".ingredients")).not.toBeNull();
  });

  it("says when Jumbo has nothing more to tell", async () => {
    const element = await mountDetail(() =>
      productDetail("A", {
        ingredients: [],
        allergens: { contains: [], may_contain: [] },
        nutri_score: null,
        description: null,
        storage: null,
        origin: null,
        ean: null,
        link: null,
      }),
    );
    expect(text(element, ".no-details")).toBe("Jumbo has no further details for this product.");
    expect(root(element).querySelector(".nutri-score")).toBeNull();
    expect(root(element).querySelector(".allergens")).toBeNull();
    expect(root(element).querySelector("footer a")).toBeNull();
  });

  it("ignores a Nutri-Score it does not know", async () => {
    const element = await mountDetail(() => productDetail("A", { nutri_score: "X" }));
    expect(root(element).querySelector(".nutri-score")).toBeNull();
  });

  it("shows an unknown product and tries again", async () => {
    let calls = 0;
    const element = await mountDetail(() => {
      calls++;
      if (calls === 1) {
        throw wsError("product_not_found", "Product not found");
      }
      return productDetail("A");
    });
    expect(text(element, ".state p")).toBe("Jumbo does not know this product.");

    root(element).querySelector<HTMLButtonElement>(".state .button")?.click();
    await settle();
    expect(calls).toBe(2);
    expect(root(element).querySelector(".state")).toBeNull();
    expect(text(element, "h2")).toBe("Product A");
  });

  it("keeps only the details of the latest product", async () => {
    const first = deferred<ProductDetail>();
    const element = await mountDetail((message) =>
      message.sku === "A" ? first.promise : productDetail("B"),
    );
    element.sku = "B";
    await settle();
    first.resolve(productDetail("A"));
    await settle();
    expect(text(element, "h2")).toBe("Product B");
  });

  it("hides the stepper of an unavailable product that is not in the basket", async () => {
    const element = await mountDetail(() => productDetail("A", { available: false }));
    expect(text(element, ".unavailable")).toBe("Unavailable");
    expect(root(element).querySelector("jumbo-quantity-stepper")).toBeNull();

    element.quantity = 2;
    await settle();
    const stepper = root(element).querySelector("jumbo-quantity-stepper");
    expect(stepper?.quantity).toBe(2);
    expect(stepper?.disabled).toBe(true);
  });

  it("closes with the back button and with Escape", async () => {
    const element = await mountDetail(() => productDetail("A"));
    let closed = 0;
    element.addEventListener("jumbo-close-product", () => closed++);
    expect(root(element).activeElement).toBe(root(element).querySelector(".close"));

    root(element).querySelector<HTMLButtonElement>(".close")?.click();
    root(element)
      .querySelector("[role=dialog]")
      ?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    root(element)
      .querySelector("[role=dialog]")
      ?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(closed).toBe(2);
  });

  it("speaks Dutch", async () => {
    const element = await mountDetail(() => productDetail("A"), {}, "nl");
    expect(text(element, ".allergens h3")).toBe("Allergenen");
    expect(text(element, ".ingredients h3")).toBe("Ingrediënten");
    expect(root(element).querySelector(".close")?.getAttribute("aria-label")).toBe(
      "Details sluiten",
    );
  });
});
