import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { defineElement } from "../define";
import { repeat } from "lit/directives/repeat.js";
import type { BasketSnapshot } from "../data/basket-store";
import { formatEuros, parseMoney } from "../format";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import type { Basket, BasketLine, SetQuantityDetail } from "../types";
import { openProduct } from "./open-product";
import { renderPrice, renderUnitPrice } from "./price";
import "./product-image";
import "./quantity-stepper";
import { type I18n, renderState } from "./state";

const SKELETONS = [0, 1, 2];

@defineElement("jumbo-basket-view")
export class JumboBasketView extends LitElement {
  @property({ attribute: false }) snapshot!: BasketSnapshot;

  @property({ attribute: false }) i18n!: I18n;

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
          (line) => this.renderLine(line),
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
          product
            ? html`<span class="prices"
                >${renderPrice(product, i18n)} ${renderUnitPrice(product, i18n)}</span
              >`
            : nothing
        }
      </div>
      <div class="actions">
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
