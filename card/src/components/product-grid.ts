import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { defineElement } from "../define";
import { repeat } from "lit/directives/repeat.js";
import type { PagedState } from "../data/paged-loader";
import { sharedStyles } from "../styles";
import "./product-tile";
import type { I18n } from "./state";

const SKELETONS = Array.from({ length: 8 }, (_, index) => index);

@defineElement("jumbo-product-grid")
export class JumboProductGrid extends LitElement {
  @property({ attribute: false }) state!: PagedState;

  @property({ attribute: false }) quantities: ReadonlyMap<string, number> = new Map();

  @property({ attribute: false }) i18n!: I18n;

  protected render(): TemplateResult {
    const { state, i18n } = this;
    if (state.loading) {
      return html`<div
        class="grid"
        aria-busy="true"
        aria-label=${i18n.localize("products.loading")}
      >
        ${SKELETONS.map(
          () =>
            html`<div class="skeleton-tile" aria-hidden="true">
              <div class="skeleton image"></div>
              <div class="skeleton line"></div>
              <div class="skeleton line short"></div>
            </div>`,
        )}
      </div>`;
    }
    return html`<ul class="grid">
        ${repeat(
          state.products,
          (product) => product.sku,
          (product) =>
            html`<li>
              <jumbo-product-tile
                .product=${product}
                .quantity=${this.quantities.get(product.sku) ?? 0}
                .i18n=${i18n}
              ></jumbo-product-tile>
            </li>`,
        )}
      </ul>
      ${
        state.products.length > 0 && (state.hasMore || state.loadingMore)
          ? html`<div class="more">
              <span class="shown"
                >${i18n.localize("products.shown", {
                  shown: state.products.length,
                  total: state.total,
                })}</span
              >
              <button
                class="button"
                type="button"
                ?disabled=${state.loadingMore}
                @click=${this.loadMore}
              >
                ${i18n.localize(state.loadingMore ? "products.loading" : "products.load_more")}
              </button>
            </div>`
          : nothing
      }`;
  }

  private loadMore(): void {
    this.dispatchEvent(new CustomEvent("jumbo-load-more", { bubbles: true, composed: true }));
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(var(--jumbo-card-tile-width, 136px), 1fr));
        gap: 20px 12px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        min-width: 0;
      }

      .skeleton-tile {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .skeleton.image {
        aspect-ratio: 1;
        border-radius: 10px;
      }

      .skeleton.line {
        height: 14px;
      }

      .skeleton.line.short {
        width: 55%;
      }

      .more {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        margin-top: 24px;
      }

      .shown {
        font-size: 0.8rem;
        color: var(--_muted);
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-product-grid": JumboProductGrid;
  }
}
