import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { defineElement } from "../define";
import { repeat } from "lit/directives/repeat.js";
import { type JumboApi, type JumboError, toJumboError } from "../data/api";
import type { BasketSnapshot } from "../data/basket-store";
import { formatEuros, parseMoney } from "../format";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import type { Basket, BasketLine, Product, SetQuantityDetail } from "../types";
import { openProduct } from "./open-product";
import { renderPrice, renderUnitPrice } from "./price";
import "./product-image";
import "./quantity-stepper";
import { errorText, type I18n, renderState } from "./state";

const SKELETONS = [0, 1, 2];
const MAX_ALTERNATIVES = 5;

/** The alternatives shown for an unavailable product in the basket. */
interface SwapState {
  sku: string;
  alternatives: Product[] | undefined;
  error: JumboError | undefined;
  /** The SKU of the alternative that is being swapped in. */
  swapping: string | undefined;
}

@defineElement("jumbo-basket-view")
export class JumboBasketView extends LitElement {
  @property({ attribute: false }) snapshot!: BasketSnapshot;

  @property({ attribute: false }) i18n!: I18n;

  /** Without an api the basket offers no alternatives for unavailable products. */
  @property({ attribute: false }) api: JumboApi | undefined;

  @state() private swap: SwapState | undefined;

  private swapToken = 0;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("api") && changed.get("api") !== undefined) {
      this.closeSwap();
    }
    const swap = this.swap;
    if (swap && !this.snapshot.lines.some((line) => line.sku === swap.sku)) {
      this.closeSwap();
    }
  }

  protected render(): TemplateResult {
    const { snapshot, i18n } = this;
    const { localize } = i18n;
    const basket = snapshot.basket;
    if (!basket) {
      return html`<div class="lines" aria-busy="true" aria-label=${localize("products.loading")}>
        ${SKELETONS.map(
          () =>
            html`<div class="line" aria-hidden="true">
              <div class="skeleton thumb"></div>
              <div class="skeleton text"></div>
            </div>`,
        )}
      </div>`;
    }
    if (snapshot.lines.length === 0 && !snapshot.pending) {
      return renderState({
        icon: "basket",
        title: localize("basket.empty_title"),
        text: localize("basket.empty_text"),
      });
    }
    return html`<div class="layout">
      <ul class="lines" aria-label=${localize("basket.lines")}>
        ${repeat(
          snapshot.lines,
          (line) => line.id,
          (line) =>
            html`${this.renderLine(line)}
            ${this.swap?.sku === line.sku ? this.renderSwap(this.swap, line) : nothing}`,
        )}
      </ul>
      <aside class="summary" aria-busy=${snapshot.pending ? "true" : "false"}>
        ${this.renderMinimum(basket)} ${this.renderTotals(basket)}
        ${
          snapshot.pending
            ? html`<p class="updating" role="status">${localize("basket.updating")}</p>`
            : nothing
        }
      </aside>
    </div>`;
  }

  private renderLine(line: BasketLine): TemplateResult {
    const { i18n } = this;
    const product = line.product;
    const title = product?.title ?? `${i18n.localize("product.unknown")} (${line.sku})`;
    return html`<li class="line">
      <button
        type="button"
        class="thumb"
        tabindex="-1"
        aria-hidden="true"
        @click=${(event: Event) => openProduct(event, line.sku, product)}
      >
        <jumbo-product-image .src=${product?.image ?? null} .alt=${title}></jumbo-product-image>
      </button>
      <div class="text">
        <button
          type="button"
          class="title"
          title=${i18n.localize("product.details", { title })}
          @click=${(event: Event) => openProduct(event, line.sku, product)}
        >
          ${title}
        </button>
        ${product?.subtitle ? html`<span class="subtitle">${product.subtitle}</span>` : nothing}
        ${
          product?.available === false
            ? html`<span class="unavailable">${i18n.localize("product.unavailable")}</span>`
            : nothing
        }
        ${
          product
            ? html`<span class="prices"
                >${renderPrice(product, i18n)} ${renderUnitPrice(product, i18n)}</span
              >`
            : nothing
        }
      </div>
      <div class="actions">
        ${
          this.api && product?.available === false
            ? html`<button
                type="button"
                class="button swap"
                aria-expanded=${this.swap?.sku === line.sku ? "true" : "false"}
                aria-label=${i18n.localize("swap.label", { title })}
                @click=${() => this.toggleSwap(line.sku)}
              >
                ${icon("swap")}<span>${i18n.localize("swap.button")}</span>
              </button>`
            : nothing
        }
        <jumbo-quantity-stepper
          .sku=${line.sku}
          .label=${title}
          .quantity=${line.quantity}
          .spec=${product?.quantity ?? null}
          .disabled=${product?.available === false}
          .i18n=${i18n}
        ></jumbo-quantity-stepper>
        <button
          type="button"
          class="remove"
          aria-label=${i18n.localize("product.remove", { title })}
          title=${i18n.localize("product.remove", { title })}
          @click=${() => this.removeLine(line)}
        >
          ${icon("remove")}
        </button>
      </div>
    </li>`;
  }

  private renderSwap(swap: SwapState, line: BasketLine): TemplateResult {
    const { i18n } = this;
    const { localize } = i18n;
    const title = line.product?.title ?? line.sku;
    const error = swap.error
      ? html`<p class="swap-note error" role="alert">
          ${icon("alert")}<span>${errorText(localize, swap.error)}</span>
        </p>`
      : nothing;
    let content: TemplateResult | typeof nothing;
    if (swap.alternatives === undefined) {
      content = swap.error
        ? nothing
        : html`<div class="skeleton swap-skeleton" aria-hidden="true"></div>`;
    } else if (swap.alternatives.length === 0) {
      content = html`<p class="swap-note">${localize("swap.none")}</p>`;
    } else {
      content = html`<ul class="alternatives">
        ${swap.alternatives.map(
          (alternative) =>
            html`<li>
              <jumbo-product-image
                .src=${alternative.image}
                .alt=${alternative.title}
              ></jumbo-product-image>
              <div class="text">
                <span class="alt-title">${alternative.title}</span>
                ${
                  alternative.subtitle
                    ? html`<span class="subtitle">${alternative.subtitle}</span>`
                    : nothing
                }
                <span class="prices">${renderPrice(alternative, i18n)}</span>
              </div>
              <button
                type="button"
                class="button choose"
                ?disabled=${swap.swapping !== undefined}
                aria-label=${localize("swap.choose_label", {
                  title: alternative.title,
                  old: title,
                })}
                @click=${() => void this.swapTo(line.sku, alternative.sku)}
              >
                ${localize(swap.swapping === alternative.sku ? "swap.swapping" : "swap.choose")}
              </button>
            </li>`,
        )}
      </ul>`;
    }
    return html`<li class="swap-panel" aria-label=${localize("swap.title", { title })}>
      <div class="swap-header">
        <span>${localize("swap.title", { title })}</span>
        <button
          type="button"
          class="close"
          aria-label=${localize("swap.close")}
          title=${localize("swap.close")}
          @click=${this.closeSwap}
        >
          ${icon("close")}
        </button>
      </div>
      ${error} ${content}
    </li>`;
  }

  private toggleSwap(sku: string): void {
    if (this.swap?.sku === sku) {
      this.closeSwap();
      return;
    }
    void this.loadAlternatives(sku);
  }

  private readonly closeSwap = (): void => {
    this.swapToken++;
    this.swap = undefined;
  };

  private async loadAlternatives(sku: string): Promise<void> {
    const api = this.api;
    if (!api) {
      return;
    }
    const token = ++this.swapToken;
    const pending: SwapState = {
      sku,
      alternatives: undefined,
      error: undefined,
      swapping: undefined,
    };
    this.swap = pending;
    try {
      const products = await api.alternatives(sku);
      if (token === this.swapToken) {
        this.swap = {
          ...pending,
          alternatives: products
            .filter((product) => product.available !== false)
            .slice(0, MAX_ALTERNATIVES),
        };
      }
    } catch (err) {
      if (token === this.swapToken) {
        this.swap = { ...pending, error: toJumboError(err) };
      }
    }
  }

  private async swapTo(sku: string, newSku: string): Promise<void> {
    const api = this.api;
    const swap = this.swap;
    if (!api || !swap) {
      return;
    }
    const token = this.swapToken;
    this.swap = { ...swap, swapping: newSku, error: undefined };
    try {
      // The basket subscription brings the new line.
      await api.swapProduct(sku, newSku);
      if (token === this.swapToken) {
        this.closeSwap();
      }
    } catch (err) {
      if (token === this.swapToken) {
        this.swap = { ...swap, swapping: undefined, error: toJumboError(err) };
      }
    }
  }

  private renderMinimum(basket: Basket): TemplateResult | typeof nothing {
    const { localize, language } = this.i18n;
    const minimum = basket.minimum_order?.home_delivery;
    const amount = parseMoney(minimum?.amount);
    if (!minimum || amount === undefined || amount <= 0) {
      return nothing;
    }
    const currency = basket.currency ?? "EUR";
    const spent = parseMoney(basket.total) ?? parseMoney(basket.item_total) ?? 0;
    const reached = minimum.reached ?? spent >= amount;
    const percent = reached ? 100 : Math.max(0, Math.min(99, Math.round((spent / amount) * 100)));
    const text = reached
      ? localize("basket.minimum_reached", { amount: formatEuros(amount, language, currency) })
      : localize("basket.minimum_remaining", {
          remaining: formatEuros(Math.max(amount - spent, 0), language, currency),
          amount: formatEuros(amount, language, currency),
        });
    return html`<div class="minimum ${reached ? "reached" : ""}">
      <div class="minimum-title">${localize("basket.minimum_title")}</div>
      <div
        class="bar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${percent}
        aria-valuetext=${text}
        aria-label=${localize("basket.minimum_title")}
      >
        <div class="bar-fill" style="width: ${percent}%"></div>
      </div>
      <p class="minimum-text">${reached ? icon("check") : nothing}<span>${text}</span></p>
    </div>`;
  }

  private renderTotals(basket: Basket): TemplateResult {
    const { localize, language } = this.i18n;
    const currency = basket.currency ?? "EUR";
    const money = (value: number): string => formatEuros(value, language, currency);
    const itemTotal = parseMoney(basket.item_total);
    const discount = parseMoney(basket.discount);
    const total = parseMoney(basket.total);
    return html`<dl class="totals">
      ${
        itemTotal === undefined
          ? nothing
          : html`<div>
              <dt>${localize("basket.item_total")}</dt>
              <dd>${money(itemTotal)}</dd>
            </div>`
      }
      ${
        discount === undefined || discount === 0
          ? nothing
          : html`<div class="discount">
              <dt>${localize("basket.discount")}</dt>
              <dd>${money(-Math.abs(discount))}</dd>
            </div>`
      }
      ${
        total === undefined
          ? nothing
          : html`<div class="total">
              <dt>${localize("basket.total")}</dt>
              <dd>${money(total)}</dd>
            </div>`
      }
    </dl>`;
  }

  private removeLine(line: BasketLine): void {
    this.dispatchEvent(
      new CustomEvent<SetQuantityDetail>("jumbo-set-quantity", {
        detail: { sku: line.sku, quantity: 0 },
        bubbles: true,
        composed: true,
      }),
    );
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }

      .layout {
        display: grid;
        gap: 16px;
      }

      @container (min-width: 720px) {
        .layout {
          grid-template-columns: minmax(0, 1fr) 300px;
          align-items: start;
          gap: 24px;
        }

        .summary {
          position: sticky;
          top: 0;
        }
      }

      .lines {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .line {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 0;
        border-bottom: 1px solid var(--_divider);
      }

      .line:last-child {
        border-bottom: 0;
      }

      .thumb {
        width: 56px;
        height: 56px;
        flex: none;
      }

      .thumb jumbo-product-image {
        width: 100%;
        height: 100%;
      }

      .skeleton.thumb {
        border-radius: 8px;
      }

      .skeleton.text {
        flex: 1;
        height: 18px;
      }

      .text {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
        gap: 2px;
      }

      .title {
        text-align: start;
        font-weight: 500;
        line-height: 1.25;
        color: var(--primary-text-color);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        overflow-wrap: anywhere;
      }

      .title:hover {
        text-decoration: underline;
      }

      .subtitle,
      .unit-price {
        font-size: 0.8rem;
        color: var(--_muted);
      }

      .prices {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 0 8px;
      }

      .price {
        font-weight: 700;
        color: var(--primary-text-color);
      }

      .price.promo {
        padding: 0 6px;
        border-radius: 6px;
        background: var(--_promo);
        color: var(--_on-promo);
      }

      .old-price {
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .actions {
        display: flex;
        align-items: center;
        gap: 4px;
        flex: none;
      }

      .remove {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        color: var(--_muted);
      }

      .remove:hover {
        color: var(--_error);
        background: color-mix(in srgb, var(--_error) 10%, transparent);
      }

      @container (max-width: 400px) {
        .line {
          flex-wrap: wrap;
        }

        .actions {
          width: 100%;
          justify-content: flex-end;
        }
      }

      .summary {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 16px;
        border-radius: 12px;
        background: var(--secondary-background-color, #f5f5f5);
      }

      .minimum-title {
        font-weight: 500;
        color: var(--primary-text-color);
        margin-bottom: 8px;
      }

      .bar {
        height: 8px;
        border-radius: 4px;
        background: var(--_divider);
        overflow: hidden;
      }

      .bar-fill {
        height: 100%;
        border-radius: 4px;
        background: var(--_accent);
        transition: width 240ms;
      }

      .reached .bar-fill {
        background: var(--_success);
      }

      .minimum-text {
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 8px 0 0;
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .minimum-text .icon {
        width: 18px;
        height: 18px;
        color: var(--_success);
      }

      .totals {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin: 0;
      }

      .totals div {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        color: var(--_muted);
      }

      .totals dd {
        margin: 0;
        font-variant-numeric: tabular-nums;
      }

      .totals .discount dd {
        color: var(--_success);
      }

      .totals .total {
        margin-top: 6px;
        padding-top: 10px;
        border-top: 1px solid var(--_divider);
        font-size: 1.15rem;
        font-weight: 700;
        color: var(--primary-text-color);
      }

      .unavailable {
        font-size: 0.8rem;
        font-weight: 500;
        color: var(--_error);
      }

      .button.swap {
        min-height: 36px;
        padding: 0 14px;
      }

      .button.swap .icon {
        width: 18px;
        height: 18px;
      }

      .swap-panel {
        margin: 0 0 10px;
        padding: 12px;
        border-radius: 12px;
        background: color-mix(in srgb, var(--_accent) 8%, transparent);
        border-bottom: 1px solid var(--_divider);
      }

      .swap-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-weight: 500;
      }

      .close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        color: var(--_muted);
        flex: none;
      }

      .alternatives {
        margin: 8px 0 0;
        padding: 0;
        list-style: none;
      }

      .alternatives li {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 6px 0;
      }

      .alternatives jumbo-product-image {
        width: 44px;
        height: 44px;
        flex: none;
      }

      .alt-title {
        font-weight: 500;
        overflow-wrap: anywhere;
      }

      .button.choose {
        flex: none;
        min-height: 36px;
        padding: 0 14px;
      }

      .swap-note {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 8px 0 0;
        color: var(--_muted);
      }

      .swap-note.error {
        color: var(--_error);
      }

      .swap-note .icon {
        width: 20px;
        height: 20px;
      }

      .skeleton.swap-skeleton {
        height: 56px;
        margin-top: 8px;
      }

      .updating {
        margin: 0;
        font-size: 0.8rem;
        color: var(--_muted);
        text-align: end;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-basket-view": JumboBasketView;
  }
}
