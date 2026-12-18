import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { type JumboApi, type JumboError, toJumboError } from "../data/api";
import { defineElement } from "../define";
import { formatDay, formatQuantity } from "../format";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import type { RestockSuggestion, SetQuantityDetail } from "../types";
import "./product-image";
import { errorText, type I18n } from "./state";

/** Parse a date like "2026-12-20" as a day in the local time zone. */
export function parseDate(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return undefined;
  }
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

/** The products that are expected to run out soon, from the online order history. */
@defineElement("jumbo-restock-view")
export class JumboRestockView extends LitElement {
  @property({ attribute: false }) api!: JumboApi;

  @property({ attribute: false }) quantities: ReadonlyMap<string, number> = new Map();

  @property({ attribute: false }) i18n!: I18n;

  /** The suggestions are read again each time the view is shown. */
  @property({ type: Boolean }) active = false;

  @state() private products: RestockSuggestion[] | undefined;

  @state() private error: JumboError | undefined;

  @state() private adding = false;

  @state() private feedback: { error: boolean; text: string } | undefined;

  private token = 0;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("api") && changed.get("api") !== undefined) {
      this.token++;
      this.products = undefined;
    }
    if (this.active && (changed.has("active") || changed.has("api"))) {
      void this.load();
    }
  }

  protected render(): TemplateResult | typeof nothing {
    const { localize } = this.i18n;
    if (this.error) {
      return html`<section aria-labelledby="restock-title">
        ${this.renderTitle()}
        <p class="note error" role="alert">
          ${icon("alert")}<span>${errorText(localize, this.error)}</span>
        </p>
      </section>`;
    }
    const products = this.products;
    if (!products || products.length === 0) {
      return nothing;
    }
    const missing = products.filter((product) => !this.inBasket(product));
    const feedback = this.feedback;
    return html`<section aria-labelledby="restock-title">
      ${this.renderTitle()}
      <p class="intro">${localize("restock.intro")}</p>
      <ul class="products">
        ${repeat(
          products,
          (product) => product.sku,
          (product) => this.renderProduct(product),
        )}
      </ul>
      <div class="footer">
        ${
          feedback
            ? html`<p
                class="feedback ${feedback.error ? "error" : ""}"
                role=${feedback.error ? "alert" : "status"}
              >
                ${feedback.text}
              </p>`
            : nothing
        }
        <button
          type="button"
          class="button add-all"
          ?disabled=${this.adding || missing.length === 0}
          @click=${() => void this.addAll()}
        >
          ${icon("basket")} ${localize(this.adding ? "restock.adding" : "restock.add_all")}
        </button>
      </div>
    </section>`;
  }

  private renderTitle(): TemplateResult {
    return html`<h2 id="restock-title">
      ${icon("running_out")} ${this.i18n.localize("restock.title")}
    </h2>`;
  }

  private renderProduct(product: RestockSuggestion): TemplateResult {
    const { localize, language } = this.i18n;
    const expected = parseDate(product.expected);
    const inBasket = this.inBasket(product);
    const when =
      expected && expected.getTime() <= startOfToday()
        ? localize("restock.now")
        : localize("restock.expected", {
            date: expected ? formatDay(expected, language) : product.expected,
          });
    return html`<li>
      <jumbo-product-image .src=${product.image} .alt=${product.title}></jumbo-product-image>
      <div class="text">
        <span class="title">${product.title}</span>
        <span class="meta">
          ${when} ·
          ${localize("restock.usual", { quantity: formatQuantity(product.quantity, language) })}
        </span>
      </div>
      ${
        inBasket
          ? html`<span class="in-basket">${icon("check")} ${localize("restock.in_basket")}</span>`
          : html`<button
              type="button"
              class="button add"
              aria-label=${localize("product.add", { title: product.title })}
              @click=${() => this.add(product)}
            >
              ${icon("plus")} ${localize("restock.add")}
            </button>`
      }
    </li>`;
  }

  private inBasket(product: RestockSuggestion): boolean {
    return (this.quantities.get(product.sku) ?? 0) > 0;
  }

  private add(product: RestockSuggestion): void {
    this.dispatchEvent(
      new CustomEvent<SetQuantityDetail>("jumbo-set-quantity", {
        detail: { sku: product.sku, quantity: Math.max(1, Math.round(product.quantity)) },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private async load(): Promise<void> {
    const token = ++this.token;
    try {
      const products = await this.api.restock();
      if (token === this.token) {
        this.products = products;
        this.error = undefined;
      }
    } catch (err) {
      if (token === this.token) {
        this.error = toJumboError(err);
      }
    }
  }

  private async addAll(): Promise<void> {
    const { localize } = this.i18n;
    this.adding = true;
    this.feedback = undefined;
    try {
      const result = await this.api.addRestockToBasket();
      const count = result.added.reduce((sum, line) => sum + line.quantity, 0);
      this.feedback = { error: false, text: localize("restock.added", { count }) };
    } catch (err) {
      const error = toJumboError(err);
      this.feedback = {
        error: true,
        text:
          error.kind === "unknown" ? localize("restock.add_failed") : errorText(localize, error),
      };
    } finally {
      this.adding = false;
    }
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      section {
        margin-top: 24px;
      }

      h2 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 4px;
        font-size: 1.05rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      h2 .icon {
        color: var(--_accent);
      }

      .intro {
        margin: 0 0 8px;
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .products {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8px 0;
        border-bottom: 1px solid var(--_divider);
      }

      li:last-child {
        border-bottom: 0;
      }

      jumbo-product-image {
        width: 48px;
        height: 48px;
        flex: none;
      }

      .text {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
        gap: 2px;
      }

      .title {
        font-weight: 500;
        overflow-wrap: anywhere;
      }

      .meta {
        font-size: 0.8rem;
        color: var(--_muted);
      }

      .button.add {
        flex: none;
        min-height: 36px;
        padding: 0 14px;
      }

      .button .icon {
        width: 18px;
        height: 18px;
      }

      .in-basket {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex: none;
        font-size: 0.85rem;
        color: var(--_success);
      }

      .in-basket .icon {
        width: 18px;
        height: 18px;
      }

      .footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px 16px;
        margin-top: 8px;
      }

      .feedback {
        margin: 0;
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .feedback.error,
      .note.error {
        color: var(--_error);
      }

      .note {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 8px 0;
      }

      .note .icon {
        width: 20px;
        height: 20px;
      }
    `,
  ];
}

function startOfToday(): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today.getTime();
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-restock-view": JumboRestockView;
  }
}
