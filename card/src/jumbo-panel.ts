import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import "./components/basket-view";
import "./components/delivery-slots-view";
import "./components/earlier-view";
import "./components/lists-view";
import "./components/orders-view";
import "./components/promotions-view";
import "./components/recipes-view";
import "./components/restock-view";
import "./components/search-view";
import { renderDetail, renderToast, toastStyles } from "./components/shell";
import "./components/shopping-list-view";
import { type I18n, renderError } from "./components/state";
import { getEntries, JumboError, toJumboError } from "./data/api";
import { JumboSession } from "./data/session";
import { defineElement } from "./define";
import { createLocalize, hassLanguage, type TranslationKey } from "./i18n";
import { icon, type IconName } from "./icons";
import { sharedStyles } from "./styles";
import type { ConfigEntry, HomeAssistant, PanelRoute, PanelTabId } from "./types";

const TABS: { id: PanelTabId; icon: IconName; label: TranslationKey }[] = [
  { id: "shop", icon: "search", label: "panel.tab.shop" },
  { id: "earlier", icon: "earlier", label: "tab.earlier" },
  { id: "basket", icon: "basket", label: "tab.basket" },
  { id: "orders", icon: "orders", label: "panel.tab.orders" },
  { id: "lists", icon: "lists", label: "tab.lists" },
  { id: "recipes", icon: "recipe", label: "panel.tab.recipes" },
  { id: "promotions", icon: "tag", label: "panel.tab.promotions" },
];

const DEFAULT_PREFIX = "/jumbo";
export const ENTRY_STORAGE_KEY = "jumbo-panel-entry";

function tabFromPath(path: string | undefined): PanelTabId {
  const segment = path?.split("/")[1];
  return TABS.find((tab) => tab.id === segment)?.id ?? "shop";
}

/** The Jumbo sidebar panel: the card's views on a full page, plus orders, lists and offers. */
@defineElement("jumbo-panel")
export class JumboPanel extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;

  @property({ type: Boolean }) narrow = false;

  @property({ attribute: false }) route?: PanelRoute;

  @state() private entries: ConfigEntry[] | undefined;

  @state() private entryId: string | undefined;

  @state() private entriesError: JumboError | undefined;

  /** Used when Home Assistant gives no route. */
  @state() private localTab: PanelTabId = "shop";

  @state() private confirmEmpty = false;

  @state() private emptying = false;

  private readonly session = new JumboSession(this, () => this.i18n.localize);

  private needsEntries = true;

  private startedEntry: string | undefined;

  private i18nCache: I18n | undefined;

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.startedEntry = undefined;
      this.requestUpdate();
    }
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (!this.hass) {
      return;
    }
    if (this.needsEntries) {
      this.needsEntries = false;
      void this.loadEntries();
    }
    if (this.entryId && this.entryId !== this.startedEntry) {
      this.startedEntry = this.entryId;
      this.confirmEmpty = false;
      void this.session.start(this.entryId);
    }
    if (changed.has("route")) {
      this.confirmEmpty = false;
    }
  }

  protected updated(changed: PropertyValues): void {
    if (changed.has("route") || changed.has("localTab")) {
      // On a phone the tabs scroll; keep the current one in sight.
      this.renderRoot
        .querySelector<HTMLElement>('.tab[aria-current="page"]')
        ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }

  private get i18n(): I18n {
    const language = hassLanguage(this.hass);
    if (this.i18nCache?.language !== language) {
      this.i18nCache = { language, localize: createLocalize(language) };
    }
    return this.i18nCache;
  }

  private get tab(): PanelTabId {
    return this.route ? tabFromPath(this.route.path) : this.localTab;
  }

  protected render(): TemplateResult {
    if (!this.hass) {
      return html``;
    }
    const i18n = this.i18n;
    const { session } = this;
    const error = this.entriesError ?? session.setupError ?? session.snapshot?.error;
    return html`<div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <h1>${i18n.localize("panel.title")}</h1>
        ${this.renderEntryPicker(i18n)}
      </div>
      ${error ? nothing : this.renderTabs(i18n)}
      <div class="page">
        <div class="surface">
          ${
            error
              ? renderError(i18n.localize, error, this.retry)
              : html`${this.renderViews(i18n)} ${renderDetail(session, i18n)}`
          }
          ${renderToast(session, i18n)}
        </div>
      </div>`;
  }

  private renderEntryPicker(i18n: I18n): TemplateResult | typeof nothing {
    const entries = this.entries;
    if (!entries || entries.length < 2) {
      return nothing;
    }
    return html`<select
      class="entry"
      aria-label=${i18n.localize("panel.account")}
      .value=${this.entryId ?? ""}
      @change=${this.onEntryChange}
    >
      ${entries.map(
        (entry) =>
          html`<option value=${entry.entry_id} ?selected=${entry.entry_id === this.entryId}>
            ${entry.title}
          </option>`,
      )}
    </select>`;
  }

  private renderTabs(i18n: I18n): TemplateResult {
    const count = this.session.snapshot?.lineCount ?? 0;
    const prefix = this.route?.prefix ?? DEFAULT_PREFIX;
    return html`<nav class="tabs" aria-label=${i18n.localize("panel.sections")}>
      ${TABS.map((tab) => {
        const selected = tab.id === this.tab;
        const badge = tab.id === "basket" && count > 0;
        return html`<a
          href="${prefix}/${tab.id}"
          class="tab"
          id="tab-${tab.id}"
          aria-current=${selected ? "page" : "false"}
          @click=${(event: MouseEvent) => this.onTabClick(event, tab.id)}
        >
          <span class="tab-icon ${badge ? "has-badge" : ""}">
            ${icon(tab.icon)}
            ${
              badge
                ? html`<span class="badge" aria-hidden="true">${count > 99 ? "99+" : count}</span>`
                : nothing
            }
          </span>
          <span class="tab-label">${i18n.localize(tab.label)}</span>
          ${
            badge
              ? html`<span class="sr-only">${i18n.localize("tab.basket_count", { count })}</span>`
              : nothing
          }
        </a>`;
      })}
    </nav>`;
  }

  private renderViews(i18n: I18n): TemplateResult {
    const { session, tab } = this;
    const { api, snapshot, detail } = session;
    if (!api || !snapshot) {
      return html`<div class="starting" aria-busy="true">
        <div class="skeleton bar"></div>
        <div class="skeleton block"></div>
      </div>`;
    }
    const quantities = snapshot.quantities;
    return html`<div
      class="content"
      ?hidden=${detail !== undefined}
      @jumbo-set-quantity=${session.onSetQuantity}
      @jumbo-open-product=${session.onOpenProduct}
    >
      <div id="view-shop" ?hidden=${tab !== "shop"}>
        <jumbo-search-view .api=${api} .quantities=${quantities} .i18n=${i18n}></jumbo-search-view>
      </div>
      <div id="view-earlier" ?hidden=${tab !== "earlier"}>
        <jumbo-earlier-view
          .api=${api}
          .quantities=${quantities}
          .i18n=${i18n}
          .active=${tab === "earlier"}
        ></jumbo-earlier-view>
      </div>
      <div id="view-basket" ?hidden=${tab !== "basket"}>
        ${this.renderEmptyBasket(i18n)}
        <jumbo-basket-view .snapshot=${snapshot} .api=${api} .i18n=${i18n}></jumbo-basket-view>
        <jumbo-restock-view
          .api=${api}
          .quantities=${quantities}
          .i18n=${i18n}
          .active=${tab === "basket"}
        ></jumbo-restock-view>
      </div>
      <div id="view-orders" ?hidden=${tab !== "orders"}>
        <jumbo-orders-view
          .api=${api}
          .i18n=${i18n}
          .active=${tab === "orders"}
        ></jumbo-orders-view>
        <jumbo-delivery-slots-view
          .api=${api}
          .i18n=${i18n}
          .active=${tab === "orders"}
        ></jumbo-delivery-slots-view>
      </div>
      <div id="view-lists" ?hidden=${tab !== "lists"}>
        <jumbo-shopping-list-view
          .api=${api}
          .i18n=${i18n}
          .active=${tab === "lists"}
        ></jumbo-shopping-list-view>
        <h2 class="lists-title">${icon("lists")} ${i18n.localize("lists.product_lists")}</h2>
        <jumbo-lists-view
          .api=${api}
          .quantities=${quantities}
          .i18n=${i18n}
          .active=${tab === "lists"}
        ></jumbo-lists-view>
      </div>
      <div id="view-recipes" ?hidden=${tab !== "recipes"}>
        <jumbo-recipes-view
          .api=${api}
          .quantities=${quantities}
          .i18n=${i18n}
        ></jumbo-recipes-view>
      </div>
      <div id="view-promotions" ?hidden=${tab !== "promotions"}>
        <jumbo-promotions-view
          .api=${api}
          .i18n=${i18n}
          .active=${tab === "promotions"}
        ></jumbo-promotions-view>
      </div>
    </div>`;
  }

  private renderEmptyBasket(i18n: I18n): TemplateResult | typeof nothing {
    const { localize } = i18n;
    const count = this.session.snapshot?.lines.length ?? 0;
    if (count === 0) {
      return nothing;
    }
    if (!this.confirmEmpty) {
      return html`<div class="basket-actions">
        <button type="button" class="button empty" @click=${this.askEmpty}>
          ${icon("remove")} ${localize("basket.empty_basket")}
        </button>
      </div>`;
    }
    return html`<div class="basket-actions confirm" role="alertdialog" aria-labelledby="empty-text">
      <span id="empty-text">${localize("basket.empty_confirm", { count })}</span>
      <button
        type="button"
        class="button cancel"
        ?disabled=${this.emptying}
        @click=${this.cancelEmpty}
      >
        ${localize("basket.empty_cancel")}
      </button>
      <button
        type="button"
        class="button danger"
        ?disabled=${this.emptying}
        @click=${() => void this.emptyBasket()}
      >
        ${localize(this.emptying ? "basket.emptying" : "basket.empty_basket")}
      </button>
    </div>`;
  }

  private async loadEntries(): Promise<void> {
    const hass = this.hass;
    if (!hass) {
      return;
    }
    this.entriesError = undefined;
    let entries: ConfigEntry[];
    try {
      entries = await getEntries(hass);
    } catch (err) {
      this.entriesError = toJumboError(err);
      return;
    }
    const loaded = entries.filter((entry) => entry.state === "loaded");
    if (loaded.length === 0) {
      this.entriesError = new JumboError(entries.length === 0 ? "not_set_up" : "not_loaded");
      return;
    }
    const stored = readStoredEntry();
    this.entries = loaded;
    this.entryId =
      loaded.find((entry) => entry.entry_id === stored)?.entry_id ?? loaded[0]?.entry_id;
  }

  private readonly retry = (): void => {
    if (this.entriesError) {
      this.needsEntries = true;
      this.entriesError = undefined;
    } else {
      this.startedEntry = undefined;
    }
    this.requestUpdate();
  };

  private onEntryChange(event: Event): void {
    const entryId = (event.target as HTMLSelectElement).value;
    this.entryId = entryId;
    try {
      localStorage.setItem(ENTRY_STORAGE_KEY, entryId);
    } catch {
      // Storage can be unavailable, for example in private windows; the choice then lasts until a reload.
    }
  }

  private onTabClick(event: MouseEvent, tab: PanelTabId): void {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return;
    }
    event.preventDefault();
    this.localTab = tab;
    if (tab === this.tab) {
      return;
    }
    const prefix = this.route?.prefix ?? DEFAULT_PREFIX;
    history.pushState(null, "", `${prefix}/${tab}`);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }

  private readonly askEmpty = (): void => {
    this.confirmEmpty = true;
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLButtonElement>(".basket-actions .cancel")?.focus(),
    );
  };

  private readonly cancelEmpty = (): void => {
    this.confirmEmpty = false;
  };

  private async emptyBasket(): Promise<void> {
    const api = this.session.api;
    if (!api) {
      return;
    }
    this.emptying = true;
    try {
      await api.emptyBasket();
      this.confirmEmpty = false;
    } catch (err) {
      this.session.showError(this.i18n.localize("basket.empty_failed"), toJumboError(err));
    } finally {
      this.emptying = false;
    }
  }

  static styles = [
    sharedStyles,
    toastStyles,
    css`
      :host {
        display: block;
        min-height: 100%;
        background: var(--primary-background-color);
        color: var(--primary-text-color);
        font-family: var(--ha-font-family-body, Roboto, sans-serif);
      }

      .toolbar {
        display: flex;
        align-items: center;
        gap: 4px;
        height: var(--header-height, 56px);
        padding: 0 12px;
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
        border-bottom: var(--app-header-border-bottom, none);
        box-sizing: border-box;
      }

      h1 {
        flex: 1;
        margin: 0 0 0 12px;
        font-size: 1.25rem;
        font-weight: 400;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .entry {
        max-width: 50%;
        height: 36px;
        padding: 0 8px;
        border-radius: 8px;
        border: 1px solid currentColor;
        background: transparent;
        color: inherit;
        font: inherit;
      }

      .entry option {
        color: var(--primary-text-color);
        background: var(--card-background-color, #fff);
      }

      .tabs {
        display: flex;
        gap: 4px;
        overflow-x: auto;
        scrollbar-width: none;
        padding: 0 8px;
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
      }

      .tab {
        position: relative;
        display: flex;
        align-items: center;
        gap: 8px;
        flex: none;
        min-height: 48px;
        padding: 0 14px;
        color: inherit;
        opacity: 0.8;
        text-decoration: none;
        font-weight: 500;
        white-space: nowrap;
      }

      .tab:hover,
      .tab[aria-current="page"] {
        opacity: 1;
      }

      .tab[aria-current="page"]::after {
        content: "";
        position: absolute;
        left: 10px;
        right: 10px;
        bottom: 0;
        height: 3px;
        border-radius: 3px 3px 0 0;
        background: currentColor;
      }

      .tab:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: -4px;
        border-radius: 8px;
      }

      .tab-icon {
        position: relative;
        display: inline-flex;
      }

      .tab-icon.has-badge {
        margin-inline-end: 10px;
      }

      .badge {
        position: absolute;
        top: -6px;
        right: -10px;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: 9px;
        background: var(--_promo);
        color: var(--_on-promo);
        font-size: 0.7rem;
        font-weight: 700;
        line-height: 18px;
        text-align: center;
      }

      .page {
        max-width: 1200px;
        margin: 0 auto;
        padding: 16px;
        box-sizing: border-box;
      }

      .surface {
        position: relative;
        border-radius: var(--ha-card-border-radius, 12px);
        background: var(--ha-card-background, var(--card-background-color, #fff));
        border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
      }

      .content {
        padding: 16px;
      }

      .starting {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 16px;
      }

      .skeleton.bar {
        height: 48px;
        border-radius: 24px;
      }

      .skeleton.block {
        height: 240px;
        border-radius: 12px;
      }

      .basket-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 12px;
      }

      .basket-actions.confirm {
        padding: 10px 12px;
        border-radius: 12px;
        background: color-mix(in srgb, var(--_error) 10%, transparent);
      }

      .basket-actions.confirm span {
        flex: 1;
        min-width: 12em;
      }

      .basket-actions .icon {
        width: 18px;
        height: 18px;
      }

      .button.danger {
        color: var(--_error);
        border-color: var(--_error);
      }

      .lists-title {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 24px 0 12px;
        font-size: 1.05rem;
        font-weight: 500;
      }

      .lists-title .icon {
        color: var(--_accent);
      }

      @media (max-width: 600px) {
        .page {
          padding: 0;
        }

        .surface {
          border-radius: 0;
          border-width: 0;
        }

        .content {
          padding: 12px;
        }

        .tab {
          padding: 0 10px;
        }
      }
    `,
  ];
}

function readStoredEntry(): string | null {
  try {
    return localStorage.getItem(ENTRY_STORAGE_KEY);
  } catch {
    return null;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-panel": JumboPanel;
  }
}
