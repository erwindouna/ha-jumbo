import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { type JumboApi, type JumboError, toJumboError } from "../data/api";
import { defineElement } from "../define";
import {
  formatDayTime,
  formatEuros,
  formatQuantity,
  formatSlot,
  formatTime,
  parseMoney,
  parseTime,
} from "../format";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import type { Order, OrderedProduct, OrderMissing, OrderStage, UnsubscribeFunc } from "../types";
import { errorText, type I18n, renderError, renderState } from "./state";

const CURRENT_STAGES = new Set<OrderStage | null>([
  "open",
  "processing",
  "out_for_delivery",
  "ready_for_collection",
]);

const SKELETONS = [0, 1];

/** The open and recent orders, kept up to date by the orders subscription. */
@defineElement("jumbo-orders-view")
export class JumboOrdersView extends LitElement {
  @property({ attribute: false }) api!: JumboApi;

  @property({ attribute: false }) i18n!: I18n;

  /** The subscription starts the first time the view is shown. */
  @property({ type: Boolean }) active = false;

  @state() private orders: Order[] | undefined;

  @state() private error: JumboError | undefined;

  @state() private addingMissing = false;

  @state() private missingFeedback: { error: boolean; text: string } | undefined;

  private unsubscribe: UnsubscribeFunc | undefined;

  private subscribed = false;

  private token = 0;

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.requestUpdate();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stop();
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("api") && changed.get("api") !== undefined) {
      this.stop();
      this.orders = undefined;
    }
    if (this.active && this.isConnected && !this.subscribed) {
      void this.subscribe();
    }
  }

  protected render(): TemplateResult {
    const { localize } = this.i18n;
    if (this.error) {
      return renderError(localize, this.error, this.retry);
    }
    if (!this.orders) {
      return html`<div class="orders" aria-busy="true" aria-label=${localize("products.loading")}>
        ${SKELETONS.map(() => html`<div class="skeleton order-skeleton" aria-hidden="true"></div>`)}
      </div>`;
    }
    if (this.orders.length === 0) {
      return renderState({
        icon: "orders",
        title: localize("orders.empty_title"),
        text: localize("orders.empty_text"),
      });
    }
    const current = this.orders.filter((order) => CURRENT_STAGES.has(order.stage));
    const recent = this.orders.filter((order) => !CURRENT_STAGES.has(order.stage));
    return html`${this.renderSection("orders.current", current)}
    ${this.renderSection("orders.recent", recent)}`;
  }

  private renderSection(
    title: "orders.current" | "orders.recent",
    orders: Order[],
  ): TemplateResult | typeof nothing {
    if (orders.length === 0) {
      return nothing;
    }
    return html`<section>
      <h2>${this.i18n.localize(title)}</h2>
      <ul class="orders">
        ${orders.map((order) => html`<li>${this.renderOrder(order)}</li>`)}
      </ul>
    </section>`;
  }

  private renderOrder(order: Order): TemplateResult {
    const { localize, language } = this.i18n;
    const start = parseTime(order.start);
    const end = parseTime(order.end);
    const cutoff = parseTime(order.cutoff);
    const total = parseMoney(order.total);
    const collection = order.delivery_type === "collection";
    const stage = order.stage ?? "unknown";
    return html`<article class="order" aria-label=${localize("orders.number", { id: order.id })}>
      <header>
        <span class="kind">
          ${icon(collection ? "store" : "truck")}
          ${localize(collection ? "orders.collection" : "orders.home_delivery")}
        </span>
        <span class="stage stage-${stage}">${localize(`stage.${stage}`)}</span>
      </header>
      ${start ? html`<p class="slot">${formatSlot(start, end, language)}</p>` : nothing}
      ${this.renderEta(order)}
      ${
        order.stage === "open" && cutoff && cutoff.getTime() > Date.now()
          ? html`<p class="cutoff">
              ${icon("clock")}
              <span
                >${localize("orders.change_until", { time: formatDayTime(cutoff, language) })}</span
              >
            </p>`
          : nothing
      }
      ${order.missing ? this.renderMissing(order.missing) : nothing}
      <footer>
        <span class="number">${localize("orders.number", { id: order.id })}</span>
        ${
          total === undefined
            ? nothing
            : html`<span class="total"
                >${localize("orders.total")}
                <strong>${formatEuros(total, language, order.currency ?? "EUR")}</strong></span
              >`
        }
      </footer>
    </article>`;
  }

  private renderMissing(missing: OrderMissing): TemplateResult | typeof nothing {
    const { localize, language } = this.i18n;
    const { missing_products: missed, substituted_products: substituted } = missing;
    if (missed.length === 0 && substituted.length === 0) {
      return nothing;
    }
    const name = (product: OrderedProduct): string => {
      const title = product.title ?? product.sku;
      return product.unit === null || product.unit === "pieces"
        ? `${formatQuantity(product.quantity, language)}× ${title}`
        : title;
    };
    const feedback = this.missingFeedback;
    return html`<div class="missing">
      ${
        missed.length > 0
          ? html`<h3>${localize("orders.missing")}</h3>
              <ul>
                ${missed.map((product) => html`<li>${name(product)}</li>`)}
              </ul>`
          : nothing
      }
      ${
        substituted.length > 0
          ? html`<h3>${localize("orders.substituted")}</h3>
              <ul>
                ${substituted.map(
                  (product) =>
                    html`<li>
                      ${localize("orders.substituted_by", {
                        product: name(product),
                        replacements: product.substituted_by.map(name).join(", "),
                      })}
                    </li>`,
                )}
              </ul>`
          : nothing
      }
      ${
        missed.length > 0
          ? html`<button
              type="button"
              class="button add-missing"
              ?disabled=${this.addingMissing}
              @click=${() => void this.addMissing()}
            >
              ${icon("basket")}
              ${localize(this.addingMissing ? "orders.adding_missing" : "orders.add_missing")}
            </button>`
          : nothing
      }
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
    </div>`;
  }

  private async addMissing(): Promise<void> {
    const { localize } = this.i18n;
    this.addingMissing = true;
    this.missingFeedback = undefined;
    try {
      const result = await this.api.addMissingToBasket();
      const count = result.added.reduce((sum, line) => sum + line.quantity, 0);
      this.missingFeedback = { error: false, text: localize("orders.added_missing", { count }) };
    } catch (err) {
      const error = toJumboError(err);
      this.missingFeedback = {
        error: true,
        text:
          error.kind === "unknown"
            ? localize("orders.add_missing_failed")
            : errorText(localize, error),
      };
    } finally {
      this.addingMissing = false;
    }
  }

  private renderEta(order: Order): TemplateResult | typeof nothing {
    const { localize, language } = this.i18n;
    const eta = order.eta;
    if (!eta) {
      return nothing;
    }
    const start = parseTime(eta.start);
    const end = parseTime(eta.end);
    const parts: string[] = [];
    if (start && end) {
      parts.push(
        localize("orders.eta", {
          start: formatTime(start, language),
          end: formatTime(end, language),
        }),
      );
    }
    if (eta.stops_ahead !== null) {
      parts.push(localize("orders.stops_ahead", { count: eta.stops_ahead }));
    }
    if (parts.length === 0) {
      return nothing;
    }
    return html`<p class="eta">${icon("truck")}<span>${parts.join(" · ")}</span></p>`;
  }

  private async subscribe(): Promise<void> {
    const token = ++this.token;
    this.subscribed = true;
    this.error = undefined;
    try {
      const unsubscribe = await this.api.subscribeOrders((result) => {
        if (token === this.token) {
          this.orders = result.orders;
        }
      });
      if (token === this.token) {
        this.unsubscribe = unsubscribe;
      } else {
        void unsubscribe();
      }
    } catch (err) {
      if (token === this.token) {
        this.error = toJumboError(err);
      }
    }
  }

  private stop(): void {
    this.token++;
    this.subscribed = false;
    const unsubscribe = this.unsubscribe;
    this.unsubscribe = undefined;
    if (unsubscribe) {
      // The subscription may already be gone with the connection.
      new Promise((resolve) => {
        resolve(unsubscribe());
      }).catch(() => undefined);
    }
  }

  private readonly retry = (): void => {
    this.stop();
    this.error = undefined;
    this.requestUpdate();
  };

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      section + section {
        margin-top: 24px;
      }

      h2 {
        margin: 0 0 12px;
        font-size: 1.05rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .orders {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 12px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .order-skeleton {
        height: 150px;
        border-radius: 12px;
      }

      .order {
        display: flex;
        flex-direction: column;
        gap: 8px;
        height: 100%;
        padding: 14px 16px;
        border-radius: 12px;
        border: 1px solid var(--_divider);
      }

      header,
      footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }

      .kind {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .kind .icon {
        color: var(--_accent);
      }

      .stage {
        padding: 2px 10px;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: 500;
        background: color-mix(in srgb, var(--_accent) 14%, transparent);
        color: var(--primary-text-color);
      }

      .stage-out_for_delivery,
      .stage-ready_for_collection {
        background: var(--_promo);
        color: var(--_on-promo);
      }

      .stage-delivered,
      .stage-collected {
        background: color-mix(in srgb, var(--_success) 18%, transparent);
      }

      .stage-cancelled,
      .stage-not_delivered,
      .stage-not_collected {
        background: color-mix(in srgb, var(--_error) 14%, transparent);
      }

      p {
        margin: 0;
      }

      .slot {
        font-size: 1.05rem;
        color: var(--primary-text-color);
      }

      .eta,
      .cutoff {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.9rem;
        color: var(--_muted);
      }

      .eta .icon,
      .cutoff .icon {
        width: 18px;
        height: 18px;
      }

      footer {
        margin-top: auto;
        padding-top: 8px;
        border-top: 1px solid var(--_divider);
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .missing {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
        padding: 10px 12px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--_promo) 14%, transparent);
      }

      .missing h3 {
        margin: 0;
        font-size: 0.85rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .missing ul {
        margin: 0 0 4px;
        padding-inline-start: 18px;
        font-size: 0.9rem;
        color: var(--primary-text-color);
      }

      .add-missing {
        margin-top: 4px;
      }

      .add-missing .icon {
        width: 18px;
        height: 18px;
      }

      .feedback {
        font-size: 0.85rem;
        color: var(--_success);
      }

      .feedback.error {
        color: var(--_error);
      }

      .total strong {
        margin-inline-start: 4px;
        font-size: 1rem;
        color: var(--primary-text-color);
        font-variant-numeric: tabular-nums;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-orders-view": JumboOrdersView;
  }
}
