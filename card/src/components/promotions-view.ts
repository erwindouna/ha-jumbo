import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { type JumboApi, type JumboError, toJumboError } from "../data/api";
import { defineElement } from "../define";
import { formatDay, parseTime } from "../format";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import type { Promotion } from "../types";
import { type I18n, renderError, renderState } from "./state";

const SKELETONS = [0, 1, 2];

/** The personal promotions of the customer. */
@defineElement("jumbo-promotions-view")
export class JumboPromotionsView extends LitElement {
  @property({ attribute: false }) api!: JumboApi;

  @property({ attribute: false }) i18n!: I18n;

  /** Loading starts the first time the view is shown. */
  @property({ type: Boolean }) active = false;

  @state() private promotions: Promotion[] | undefined;

  @state() private error: JumboError | undefined;

  private started = false;

  private token = 0;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("api")) {
      this.started = false;
    }
    if (this.active && !this.started) {
      this.started = true;
      void this.load();
    }
  }

  protected render(): TemplateResult {
    const { localize } = this.i18n;
    if (this.error) {
      return renderError(localize, this.error, () => void this.load());
    }
    if (!this.promotions) {
      return html`<div
        class="promotions"
        aria-busy="true"
        aria-label=${localize("products.loading")}
      >
        ${SKELETONS.map(() => html`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`;
    }
    if (this.promotions.length === 0) {
      return renderState({
        icon: "tag",
        title: localize("promotions.empty_title"),
        text: localize("promotions.empty_text"),
      });
    }
    return html`<ul class="promotions">
      ${this.promotions.map((promotion) => html`<li>${this.renderPromotion(promotion)}</li>`)}
    </ul>`;
  }

  private renderPromotion(promotion: Promotion): TemplateResult {
    const { localize, language } = this.i18n;
    const start = parseTime(promotion.start);
    const end = parseTime(promotion.end);
    let validity: string | undefined;
    if (start && end) {
      validity = localize("promotions.valid", {
        start: formatDay(start, language),
        end: formatDay(end, language),
      });
    } else if (end) {
      validity = localize("promotions.valid_until", { end: formatDay(end, language) });
    }
    return html`<article class="promotion">
      <span class="promotion-icon">${icon("tag")}</span>
      <div class="text">
        <h3>${promotion.title ?? promotion.id}</h3>
        ${promotion.description ? html`<p>${promotion.description}</p>` : nothing}
        ${validity ? html`<p class="validity">${validity}</p>` : nothing}
      </div>
    </article>`;
  }

  private async load(): Promise<void> {
    const token = ++this.token;
    this.error = undefined;
    this.promotions = undefined;
    try {
      const promotions = await this.api.promotions();
      if (token === this.token) {
        this.promotions = promotions;
      }
    } catch (err) {
      if (token === this.token) {
        this.error = toJumboError(err);
      }
    }
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      .promotions {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 12px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .skeleton.row {
        height: 96px;
        border-radius: 12px;
      }

      .promotion {
        display: flex;
        gap: 12px;
        height: 100%;
        padding: 14px 16px;
        border-radius: 12px;
        border: 1px solid var(--_divider);
      }

      .promotion-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--_promo);
        color: var(--_on-promo);
        flex: none;
      }

      .text {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }

      h3 {
        margin: 0;
        font-size: 1rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      p {
        margin: 0;
        line-height: 1.4;
        color: var(--primary-text-color);
      }

      .validity {
        font-size: 0.85rem;
        color: var(--_muted);
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-promotions-view": JumboPromotionsView;
  }
}
