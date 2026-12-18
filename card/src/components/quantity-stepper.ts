import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { defineElement } from "../define";
import { canIncrease, decreaseQuantity, increaseQuantity } from "../data/quantity";
import { formatQuantity } from "../format";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import type { QuantitySpec, SetQuantityDetail } from "../types";
import type { I18n } from "./state";

@defineElement("jumbo-quantity-stepper")
export class JumboQuantityStepper extends LitElement {
  @property() sku = "";

  @property() label = "";

  @property({ type: Number }) quantity = 0;

  @property({ attribute: false }) spec: QuantitySpec | null = null;

  /** Blocks adding more; lowering an existing quantity stays possible. */
  @property({ type: Boolean }) disabled = false;

  /** Show a bin instead of a minus when the next step down removes the product. */
  @property({ type: Boolean, attribute: "remove-icon" }) removeIcon = false;

  @property({ attribute: false }) i18n!: I18n;

  private refocus = false;

  protected render(): TemplateResult {
    const { localize, language } = this.i18n;
    const values = { title: this.label };
    const expanded = this.quantity > 0;
    const removes = expanded && decreaseQuantity(this.quantity, this.spec) === 0;
    return html`<div
      class="stepper ${expanded ? "expanded" : ""}"
      role="group"
      aria-label=${this.label}
    >
      ${
        expanded
          ? html`<button
                type="button"
                class="minus"
                aria-label=${localize(removes ? "product.remove" : "product.decrease", values)}
                @click=${this.decrease}
              >
                ${icon(removes && this.removeIcon ? "remove" : "minus")}
              </button>
              <output
                class="quantity"
                aria-live="polite"
                aria-label=${localize("product.quantity", {
                  ...values,
                  quantity: formatQuantity(this.quantity, language),
                })}
                >${formatQuantity(this.quantity, language)}</output
              >`
          : nothing
      }
      <button
        type="button"
        class="plus"
        aria-label=${localize(expanded ? "product.increase" : "product.add", values)}
        ?disabled=${this.disabled || !canIncrease(this.quantity, this.spec)}
        @click=${this.increase}
      >
        ${icon("plus")}
      </button>
    </div>`;
  }

  protected updated(changed: PropertyValues<this>): void {
    if (changed.has("quantity") && this.refocus) {
      this.refocus = false;
      // The minus button is gone once the quantity reaches zero.
      if (this.quantity <= 0) {
        this.renderRoot.querySelector<HTMLButtonElement>(".plus")?.focus();
      }
    }
  }

  private increase(): void {
    this.change(increaseQuantity(this.quantity, this.spec));
  }

  private decrease(): void {
    this.refocus = true;
    this.change(decreaseQuantity(this.quantity, this.spec));
  }

  private change(quantity: number): void {
    if (quantity === this.quantity) {
      return;
    }
    this.dispatchEvent(
      new CustomEvent<SetQuantityDetail>("jumbo-set-quantity", {
        detail: { sku: this.sku, quantity },
        bubbles: true,
        composed: true,
      }),
    );
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: inline-block;
      }

      .stepper {
        display: inline-flex;
        align-items: center;
        height: 40px;
        border-radius: 20px;
        background: var(--_accent);
        color: var(--_on-accent);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
      }

      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        transition: background-color 120ms;
      }

      button:hover:not(:disabled) {
        background: color-mix(in srgb, currentColor 16%, transparent);
      }

      button:disabled {
        opacity: 0.45;
      }

      .minus .icon,
      .plus .icon {
        width: 22px;
        height: 22px;
      }

      .quantity {
        min-width: 24px;
        padding: 0 2px;
        text-align: center;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-quantity-stepper": JumboQuantityStepper;
  }
}
