import { css, html, LitElement, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import type { JumboApi } from "../data/api";
import { defineElement } from "../define";
import { formatEuros } from "../format";
import { sharedStyles } from "../styles";
import type { PriceHistory } from "../types";
import type { I18n } from "./state";

export const HISTORY_DAYS = 90;
const WIDTH = 240;
const HEIGHT = 48;

/**
 * The price history of a product, from the price tracking of the integration.
 * Shows nothing when prices are not tracked or the product has no history.
 */
@defineElement("jumbo-price-history")
export class JumboPriceHistory extends LitElement {
  @property({ attribute: false }) api!: JumboApi;

  @property() sku = "";

  @property({ attribute: false }) i18n!: I18n;

  @state() private history: PriceHistory | undefined;

  private token = 0;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("sku") || changed.has("api")) {
      void this.load();
    }
  }

  protected render(): TemplateResult | typeof nothing {
    const history = this.history;
    if (!history || history.history.length === 0) {
      return nothing;
    }
    const { localize, language } = this.i18n;
    const money = (amount: number): string => formatEuros(amount, language);
    const values = history.history.map((point) => point.effective);
    const current = history.current?.effective ?? values[values.length - 1];
    return html`<section>
      <h3>${localize("price.title")}</h3>
      <p class="period">${localize("price.days", { days: HISTORY_DAYS })}</p>
      ${values.length > 1 ? this.renderLine(values) : nothing}
      <dl>
        ${
          current === undefined
            ? nothing
            : html`<div>
                <dt>${localize("price.now")}</dt>
                <dd>${money(current)}</dd>
              </div>`
        }
        ${
          history.lowest === null
            ? nothing
            : html`<div>
                <dt>${localize("price.lowest")}</dt>
                <dd class="lowest">${money(history.lowest)}</dd>
              </div>`
        }
        ${
          history.highest === null
            ? nothing
            : html`<div>
                <dt>${localize("price.highest")}</dt>
                <dd>${money(history.highest)}</dd>
              </div>`
        }
      </dl>
    </section>`;
  }

  private renderLine(values: number[]): TemplateResult {
    const min = Math.min(...values);
    const span = Math.max(...values) - min || 1;
    const step = WIDTH / (values.length - 1);
    const points = values
      .map((value, index) => {
        const y = HEIGHT - 4 - ((value - min) / span) * (HEIGHT - 8);
        return `${(index * step).toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
    return html`<svg
      class="line"
      viewBox="0 0 ${WIDTH} ${HEIGHT}"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      ${svg`<polyline points=${points}></polyline>`}
    </svg>`;
  }

  private async load(): Promise<void> {
    const token = ++this.token;
    this.history = undefined;
    if (!this.sku) {
      return;
    }
    try {
      const history = await this.api.priceHistory(this.sku, HISTORY_DAYS);
      if (token === this.token) {
        this.history = history;
      }
    } catch {
      // Price tracking is off or the product is not tracked: there is no history to show.
    }
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      h3 {
        margin: 0;
        font-size: 1rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .period {
        margin: 2px 0 8px;
        font-size: 0.8rem;
        color: var(--_muted);
      }

      .line {
        display: block;
        width: 100%;
        max-width: 480px;
        height: 48px;
      }

      polyline {
        fill: none;
        stroke: var(--_accent);
        stroke-width: 2;
        vector-effect: non-scaling-stroke;
        stroke-linejoin: round;
      }

      dl {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 24px;
        margin: 8px 0 0;
      }

      dt {
        font-size: 0.8rem;
        color: var(--_muted);
      }

      dd {
        margin: 0;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        color: var(--primary-text-color);
      }

      dd.lowest {
        color: var(--_success);
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-price-history": JumboPriceHistory;
  }
}
