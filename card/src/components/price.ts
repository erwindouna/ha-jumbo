import { html, nothing, type TemplateResult } from "lit";
import { formatCents } from "../format";
import type { Product } from "../types";
import type { I18n } from "./state";

export function hasPromo(product: Product): boolean {
  return (
    product.promo_price !== null && product.price !== null && product.promo_price < product.price
  );
}

/** Price with the promo price highlighted and the old price struck through. */
export function renderPrice(product: Product, { localize, language }: I18n): TemplateResult {
  const current = product.promo_price ?? product.price;
  if (current === null) {
    return html``;
  }
  if (!hasPromo(product) || product.price === null) {
    return html`<span class="price">${formatCents(current, language)}</span>`;
  }
  const old = formatCents(product.price, language);
  const now = formatCents(current, language);
  return html`<span class="price promo">
      <span class="sr-only">${localize("product.price_now", { price: now })}</span>
      <span aria-hidden="true">${now}</span>
    </span>
    <s class="old-price">
      <span class="sr-only">${localize("product.old_price", { price: old })}</span>
      <span aria-hidden="true">${old}</span>
    </s>`;
}

export function renderUnitPrice(
  product: Product,
  { language }: I18n,
): TemplateResult | typeof nothing {
  const unit = product.unit_price;
  if (!unit || unit.price === null) {
    return nothing;
  }
  const price = formatCents(unit.price, language);
  return html`<span class="unit-price">${unit.unit ? `${price}/${unit.unit}` : price}</span>`;
}
