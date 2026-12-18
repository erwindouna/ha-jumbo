import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { defineElement } from "../define";
import { sharedStyles } from "../styles";
import type { Product } from "../types";
import { openProduct } from "./open-product";
import { hasPromo, renderPrice, renderUnitPrice } from "./price";
import "./product-image";
import "./quantity-stepper";
import type { I18n } from "./state";

@defineElement("jumbo-product-tile")
export class JumboProductTile extends LitElement {
  @property({ attribute: false }) product!: Product;

  @property({ type: Number }) quantity = 0;

  @property({ attribute: false }) i18n!: I18n;

  protected render(): TemplateResult {
    const { product, i18n } = this;
    const unavailable = product.available === false;
    return html`<article class=${unavailable ? "unavailable" : ""} aria-label=${product.title}>
      <div class="media">
        <button
          type="button"
          class="open-image"
          tabindex="-1"
          aria-hidden="true"
          @click=${this.open}
        >
          <jumbo-product-image .src=${product.image} .alt=${product.title}></jumbo-product-image>
        </button>
        ${
          hasPromo(product)
            ? html`<span class="badge">${i18n.localize("product.promo")}</span>`
            : nothing
        }
        ${
          unavailable && this.quantity <= 0
            ? nothing
            : html`<jumbo-quantity-stepper
                .sku=${product.sku}
                .label=${product.title}
                .quantity=${this.quantity}
                .spec=${product.quantity}
                .disabled=${unavailable}
                .removeIcon=${true}
                .i18n=${i18n}
              ></jumbo-quantity-stepper>`
        }
      </div>
      <div class="info">
        <h3 class="title">
          <button
            type="button"
            class="open"
            title=${i18n.localize("product.details", { title: product.title })}
            @click=${this.open}
          >
            ${product.title}
          </button>
        </h3>
        ${product.subtitle ? html`<p class="subtitle">${product.subtitle}</p>` : nothing}
        <p class="prices">${renderPrice(product, i18n)}</p>
        ${
          unavailable
            ? html`<p class="unavailable-label">${i18n.localize("product.unavailable")}</p>`
            : html`<p class="unit">${renderUnitPrice(product, i18n)}</p>`
        }
      </div>
    </article>`;
  }

  private readonly open = (event: Event): void => {
    openProduct(event, this.product.sku, this.product);
  };

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }

      article {
        display: flex;
        flex-direction: column;
        height: 100%;
        gap: 8px;
      }

      .media {
        position: relative;
        border: 1px solid var(--_divider);
        border-radius: 10px;
        padding: 8px 8px 22px;
        background: #fff;
      }

      .unavailable jumbo-product-image {
        opacity: 0.4;
        filter: grayscale(1);
      }

      .badge {
        position: absolute;
        top: 8px;
        left: 0;
        padding: 2px 8px;
        border-radius: 0 6px 6px 0;
        background: var(--_promo);
        color: var(--_on-promo);
        font-size: 0.75rem;
        font-weight: 700;
      }

      jumbo-quantity-stepper {
        position: absolute;
        right: 6px;
        bottom: 6px;
      }

      .info {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        padding: 0 2px;
      }

      .title {
        margin: 0;
        font-size: 0.9rem;
        font-weight: 500;
        line-height: 1.25;
        color: var(--primary-text-color);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        overflow-wrap: anywhere;
      }

      .open-image {
        display: block;
        width: 100%;
      }

      .open {
        text-align: start;
      }

      .open:hover {
        text-decoration: underline;
      }

      p {
        margin: 0;
      }

      .subtitle,
      .unit {
        font-size: 0.8rem;
        color: var(--_muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .prices {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 0 8px;
        margin-top: 2px;
      }

      .price {
        font-size: 1.1rem;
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

      .unavailable-label {
        font-size: 0.8rem;
        font-weight: 500;
        color: var(--_error);
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-product-tile": JumboProductTile;
  }
}
