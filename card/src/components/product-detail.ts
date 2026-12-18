import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, query, state } from "lit/decorators.js";
import { defineElement } from "../define";
import { type JumboApi, type JumboError, toJumboError } from "../data/api";
import type { TranslationKey } from "../i18n";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import type { Product, ProductDetail } from "../types";
import { hasPromo, renderPrice, renderUnitPrice } from "./price";
import "./price-history";
import "./product-image";
import "./quantity-stepper";
import { type I18n, renderError } from "./state";

export const NUTRI_SCORES = ["A", "B", "C", "D", "E"] as const;

type TextField = "description" | "preparation" | "storage" | "origin" | "safety_warning";

const TEXT_FIELDS: { field: TextField; label: TranslationKey }[] = [
  { field: "description", label: "detail.description" },
  { field: "preparation", label: "detail.preparation" },
  { field: "storage", label: "detail.storage" },
  { field: "origin", label: "detail.origin" },
  { field: "safety_warning", label: "detail.safety_warning" },
];

@defineElement("jumbo-product-detail")
export class JumboProductDetail extends LitElement {
  @property({ attribute: false }) api!: JumboApi;

  @property() sku = "";

  /** Shown at once, while the details load. */
  @property({ attribute: false }) preview: Product | null = null;

  @property({ type: Number }) quantity = 0;

  @property({ attribute: false }) i18n!: I18n;

  @state() private detail: ProductDetail | undefined;

  @state() private error: JumboError | undefined;

  @query(".close") private closeButton?: HTMLButtonElement;

  private loadToken = 0;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("sku") || changed.has("api")) {
      void this.load();
    }
  }

  protected firstUpdated(): void {
    this.closeButton?.focus();
  }

  private async load(): Promise<void> {
    const token = ++this.loadToken;
    this.detail = undefined;
    this.error = undefined;
    try {
      const detail = await this.api.product(this.sku);
      if (token === this.loadToken) {
        this.detail = detail;
      }
    } catch (err) {
      if (token === this.loadToken) {
        this.error = toJumboError(err);
      }
    }
  }

  private readonly retry = (): void => {
    void this.load();
  };

  protected render(): TemplateResult {
    const { localize } = this.i18n;
    const product = this.detail ?? this.preview;
    return html`<section
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
      @keydown=${this.onKeydown}
    >
      <div class="bar">
        <button
          type="button"
          class="close"
          aria-label=${localize("detail.close")}
          title=${localize("detail.close")}
          @click=${this.close}
        >
          ${icon("back")}
        </button>
      </div>
      ${product ? this.renderHero(product) : nothing}
      ${
        this.error
          ? renderError(localize, this.error, this.retry)
          : this.detail
            ? this.renderDetails(this.detail)
            : html`<div class="loading" aria-busy="true" aria-label=${localize("products.loading")}>
                ${product ? nothing : html`<div class="skeleton hero-skeleton"></div>`}
                <div class="skeleton line"></div>
                <div class="skeleton line short"></div>
                <div class="skeleton block"></div>
              </div>`
      }
    </section>`;
  }

  private renderHero(product: Product): TemplateResult {
    const { i18n } = this;
    const unavailable = product.available === false;
    return html`<div class="hero">
      <div class="media">
        <jumbo-product-image .src=${product.image} .alt=${product.title}></jumbo-product-image>
        ${
          hasPromo(product)
            ? html`<span class="badge">${i18n.localize("product.promo")}</span>`
            : nothing
        }
      </div>
      <div class="summary">
        ${product.brand ? html`<p class="brand">${product.brand}</p>` : nothing}
        <h2 id="detail-title">${product.title}</h2>
        ${product.subtitle ? html`<p class="subtitle">${product.subtitle}</p>` : nothing}
        <p class="prices">${renderPrice(product, i18n)} ${renderUnitPrice(product, i18n)}</p>
        ${
          unavailable
            ? html`<p class="unavailable">${i18n.localize("product.unavailable")}</p>`
            : nothing
        }
        ${this.detail ? this.renderNutriScore(this.detail.nutri_score) : nothing}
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
    </div>`;
  }

  private renderNutriScore(score: string | null): TemplateResult | typeof nothing {
    if (!score || !(NUTRI_SCORES as readonly string[]).includes(score)) {
      return nothing;
    }
    return html`<div
      class="nutri-score"
      role="img"
      aria-label=${this.i18n.localize("detail.nutri_score", { score })}
    >
      ${NUTRI_SCORES.map(
        (letter) =>
          html`<span class="score-${letter.toLowerCase()} ${letter === score ? "active" : ""}"
            >${letter}</span
          >`,
      )}
    </div>`;
  }

  private renderDetails(detail: ProductDetail): TemplateResult {
    const { localize } = this.i18n;
    const { contains, may_contain: mayContain } = detail.allergens;
    const texts = TEXT_FIELDS.filter(({ field }) => detail[field]);
    const hasContent =
      contains.length > 0 || mayContain.length > 0 || detail.ingredients.length > 0 || texts.length;
    return html`<div class="details">
      <jumbo-price-history
        .api=${this.api}
        .sku=${detail.sku}
        .i18n=${this.i18n}
      ></jumbo-price-history>
      ${
        contains.length > 0 || mayContain.length > 0
          ? html`<section class="allergens">
              <h3>${localize("detail.allergens")}</h3>
              ${this.renderAllergens("contains", localize("detail.contains"), contains)}
              ${this.renderAllergens("may-contain", localize("detail.may_contain"), mayContain)}
            </section>`
          : nothing
      }
      ${
        detail.ingredients.length > 0
          ? html`<section class="ingredients">
              <h3>${localize("detail.ingredients")}</h3>
              <p>${detail.ingredients.join(", ")}</p>
            </section>`
          : nothing
      }
      ${texts.map(
        ({ field, label }) =>
          html`<section class=${field.replace("_", "-")}>
            <h3>${localize(label)}</h3>
            <p>${detail[field]}</p>
          </section>`,
      )}
      ${hasContent ? nothing : html`<p class="no-details">${localize("detail.no_details")}</p>`}
      <footer>
        ${
          detail.ean
            ? html`<span class="ean">${localize("detail.barcode")}: ${detail.ean}</span>`
            : nothing
        }
        ${
          detail.link?.startsWith("https://")
            ? html`<a class="button" href=${detail.link} target="_blank" rel="noopener noreferrer"
                >${localize("detail.view_on_jumbo")}</a
              >`
            : nothing
        }
      </footer>
    </div>`;
  }

  private renderAllergens(
    kind: string,
    label: string,
    allergens: string[],
  ): TemplateResult | typeof nothing {
    if (allergens.length === 0) {
      return nothing;
    }
    return html`<div class="allergen-group ${kind}">
      <span class="allergen-label">${label}</span>
      <ul>
        ${allergens.map((allergen) => html`<li>${allergen}</li>`)}
      </ul>
    </div>`;
  }

  private onKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      event.stopPropagation();
      this.close();
    }
  }

  private readonly close = (): void => {
    this.dispatchEvent(new CustomEvent("jumbo-close-product", { bubbles: true, composed: true }));
  };

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      section[role="dialog"] {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .bar {
        display: flex;
        margin: -8px 0 -8px -8px;
      }

      .close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
      }

      .close:hover {
        background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
      }

      .hero {
        display: grid;
        grid-template-columns: minmax(120px, 220px) 1fr;
        gap: 16px;
        align-items: start;
      }

      @container (max-width: 420px) {
        .hero {
          grid-template-columns: 1fr;
        }

        .media {
          max-width: 220px;
        }
      }

      .media {
        position: relative;
        border: 1px solid var(--_divider);
        border-radius: 10px;
        padding: 8px;
        background: #fff;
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

      .summary {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
        min-width: 0;
      }

      p {
        margin: 0;
      }

      .brand,
      .subtitle,
      .unit-price,
      .ean {
        font-size: 0.85rem;
        color: var(--_muted);
      }

      h2 {
        margin: 0;
        font-size: 1.2rem;
        font-weight: 500;
        line-height: 1.3;
        color: var(--primary-text-color);
        overflow-wrap: anywhere;
      }

      .prices {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 0 8px;
      }

      .price {
        font-size: 1.3rem;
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
        font-size: 0.9rem;
        color: var(--_muted);
      }

      .unavailable {
        font-weight: 500;
        color: var(--_error);
      }

      .nutri-score {
        display: inline-flex;
        align-items: center;
        border-radius: 8px;
        overflow: hidden;
        font-weight: 700;
        color: #fff;
      }

      .nutri-score span {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 26px;
        opacity: 0.45;
        font-size: 0.85rem;
      }

      .nutri-score span.active {
        width: 32px;
        height: 34px;
        opacity: 1;
        font-size: 1.1rem;
        border-radius: 8px;
        box-shadow: 0 0 0 2px #fff inset;
      }

      .score-a {
        background: #038141;
      }

      .score-b {
        background: #85bb2f;
      }

      .score-c {
        background: #fecb02;
        color: #1c1c1c;
      }

      .score-d {
        background: #ee8100;
      }

      .score-e {
        background: #e63e11;
      }

      .details {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      h3 {
        margin: 0 0 6px;
        font-size: 0.95rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .details p {
        line-height: 1.45;
        white-space: pre-line;
        overflow-wrap: anywhere;
      }

      .allergen-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-bottom: 6px;
      }

      .allergen-label {
        font-size: 0.85rem;
        color: var(--_muted);
        margin-inline-end: 4px;
      }

      .allergen-group ul {
        display: contents;
        list-style: none;
      }

      .allergen-group li {
        padding: 2px 10px;
        border-radius: 12px;
        font-size: 0.85rem;
        border: 1px solid var(--_divider);
      }

      .contains li {
        font-weight: 500;
        border-color: var(--_error);
        color: var(--_error);
      }

      .safety-warning p {
        color: var(--_error);
      }

      .no-details {
        color: var(--_muted);
      }

      footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding-top: 12px;
        border-top: 1px solid var(--_divider);
      }

      a.button {
        text-decoration: none;
      }

      .loading {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .hero-skeleton {
        height: 180px;
        border-radius: 10px;
      }

      .skeleton.line {
        height: 16px;
      }

      .skeleton.line.short {
        width: 60%;
      }

      .skeleton.block {
        height: 96px;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-product-detail": JumboProductDetail;
  }
}
