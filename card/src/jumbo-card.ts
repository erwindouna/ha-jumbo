import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import "./components/basket-view";
import "./components/earlier-view";
import "./components/lists-view";
import "./components/product-detail";
import "./components/search-view";
import { errorText, type I18n, renderError } from "./components/state";
import { JumboApi, JumboError, resolveEntryId, toJumboError } from "./data/api";
import { type BasketSnapshot, BasketStore } from "./data/basket-store";
import { createLocalize, hassLanguage } from "./i18n";
import { icon, type IconName } from "./icons";
import { sharedStyles } from "./styles";
import type {
  HomeAssistant,
  JumboCardConfig,
  OpenProductDetail,
  SetQuantityDetail,
  TabId,
} from "./types";

const TABS: { id: TabId; icon: IconName }[] = [
  { id: "search", icon: "search" },
  { id: "basket", icon: "basket" },
  { id: "earlier", icon: "earlier" },
  { id: "lists", icon: "lists" },
];

export const TOAST_DURATION = 6000;

@customElement("jumbo-card")
export class JumboCard extends LitElement {
  @property({ attribute: false }) hass?: HomeAssistant;

  @state() private config: JumboCardConfig | undefined;

  @state() private tab: TabId = "search";

  @state() private api: JumboApi | undefined;

  @state() private snapshot: BasketSnapshot | undefined;

  @state() private setupError: JumboError | undefined;

  @state() private toast: string | undefined;

  @state() private detail: OpenProductDetail | undefined;

  /** Gets the focus back when the details close. */
  private detailOpener: HTMLElement | undefined;

  private store: BasketStore | undefined;

  private storeCleanup: (() => void)[] = [];

  private setupToken = 0;

  private needsSetup = true;

  private toastTimer: ReturnType<typeof setTimeout> | undefined;

  private i18nCache: I18n | undefined;

  static getConfigElement(): HTMLElement {
    return document.createElement("jumbo-card-editor");
  }

  static getStubConfig(): JumboCardConfig {
    return { type: "custom:jumbo-card" };
  }

  setConfig(config: JumboCardConfig): void {
    if (config.entry_id !== undefined && typeof config.entry_id !== "string") {
      throw new Error("entry_id must be a string");
    }
    if (this.config?.entry_id !== config.entry_id) {
      this.needsSetup = true;
    }
    this.config = config;
  }

  getCardSize(): number {
    return 8;
  }

  getGridOptions(): Record<string, number | string> {
    return { columns: "full", min_columns: 6, min_rows: 6 };
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.needsSetup = true;
      this.requestUpdate();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.setupToken++;
    this.teardownStore();
    clearTimeout(this.toastTimer);
  }

  protected willUpdate(): void {
    if (this.needsSetup && this.hass && this.config) {
      this.needsSetup = false;
      void this.setup();
    }
  }

  private get i18n(): I18n {
    const language = hassLanguage(this.hass);
    if (this.i18nCache?.language !== language) {
      this.i18nCache = { language, localize: createLocalize(language) };
    }
    return this.i18nCache;
  }

  protected render(): TemplateResult {
    if (!this.hass || !this.config) {
      return html``;
    }
    const i18n = this.i18n;
    const error = this.setupError ?? this.snapshot?.error;
    return html`<ha-card>
      ${error ? renderError(i18n.localize, error, this.retry) : this.renderApp(i18n)}
      ${
        this.toast
          ? html`<div class="toast" role="alert">
              <span>${this.toast}</span>
              <button
                type="button"
                aria-label=${i18n.localize("error.dismiss")}
                @click=${this.dismissToast}
              >
                ${icon("close")}
              </button>
            </div>`
          : nothing
      }
    </ha-card>`;
  }

  private renderApp(i18n: I18n): TemplateResult {
    const { api, snapshot } = this;
    const quantities = snapshot?.quantities ?? new Map<string, number>();
    const count = snapshot?.lineCount ?? 0;
    const detail = this.detail;
    return html`<div
        class="tabs"
        role="tablist"
        ?hidden=${detail !== undefined}
        aria-label=${i18n.localize("card.name")}
        @keydown=${this.onTabKeydown}
      >
        ${TABS.map((tab) => {
          const selected = tab.id === this.tab;
          return html`<button
            type="button"
            role="tab"
            id="tab-${tab.id}"
            class="tab"
            aria-selected=${selected ? "true" : "false"}
            aria-controls="panel-${tab.id}"
            tabindex=${selected ? 0 : -1}
            @click=${() => this.selectTab(tab.id)}
          >
            <span class="tab-icon ${tab.id === "basket" && count > 0 ? "has-badge" : ""}">
              ${icon(tab.icon)}
              ${
                tab.id === "basket" && count > 0
                  ? html`<span class="badge" aria-hidden="true"
                      >${count > 99 ? "99+" : count}</span
                    >`
                  : nothing
              }
            </span>
            <span class="tab-label">${i18n.localize(`tab.${tab.id}`)}</span>
            ${
              tab.id === "basket" && count > 0
                ? html`<span class="sr-only">${i18n.localize("tab.basket_count", { count })}</span>`
                : nothing
            }
          </button>`;
        })}
      </div>
      <div
        class="content"
        ?hidden=${detail !== undefined}
        @jumbo-set-quantity=${this.onSetQuantity}
        @jumbo-open-product=${this.onOpenProduct}
      >
        ${
          api && snapshot
            ? html`<div
                  id="panel-search"
                  role="tabpanel"
                  aria-labelledby="tab-search"
                  ?hidden=${this.tab !== "search"}
                >
                  <jumbo-search-view
                    .api=${api}
                    .quantities=${quantities}
                    .i18n=${i18n}
                  ></jumbo-search-view>
                </div>
                <div
                  id="panel-basket"
                  role="tabpanel"
                  aria-labelledby="tab-basket"
                  ?hidden=${this.tab !== "basket"}
                >
                  <jumbo-basket-view .snapshot=${snapshot} .i18n=${i18n}></jumbo-basket-view>
                </div>
                <div
                  id="panel-earlier"
                  role="tabpanel"
                  aria-labelledby="tab-earlier"
                  ?hidden=${this.tab !== "earlier"}
                >
                  <jumbo-earlier-view
                    .api=${api}
                    .quantities=${quantities}
                    .i18n=${i18n}
                    .active=${this.tab === "earlier"}
                  ></jumbo-earlier-view>
                </div>
                <div
                  id="panel-lists"
                  role="tabpanel"
                  aria-labelledby="tab-lists"
                  ?hidden=${this.tab !== "lists"}
                >
                  <jumbo-lists-view
                    .api=${api}
                    .quantities=${quantities}
                    .i18n=${i18n}
                    .active=${this.tab === "lists"}
                  ></jumbo-lists-view>
                </div>`
            : html`<div class="starting" aria-busy="true">
                <div class="skeleton bar"></div>
                <div class="skeleton block"></div>
              </div>`
        }
      </div>
      ${
        api && detail
          ? html`<div
              class="content"
              @jumbo-set-quantity=${this.onSetQuantity}
              @jumbo-close-product=${this.closeProduct}
            >
              <jumbo-product-detail
                .api=${api}
                .sku=${detail.sku}
                .preview=${detail.product}
                .quantity=${quantities.get(detail.sku) ?? 0}
                .i18n=${i18n}
              ></jumbo-product-detail>
            </div>`
          : nothing
      }`;
  }

  private async setup(): Promise<void> {
    const token = ++this.setupToken;
    const hass = this.hass;
    const config = this.config;
    if (!hass || !config) {
      return;
    }
    this.teardownStore();
    this.setupError = undefined;
    this.api = undefined;
    this.snapshot = undefined;
    this.detail = undefined;
    let entryId: string;
    try {
      entryId = config.entry_id || (await resolveEntryId(hass));
    } catch (err) {
      if (token === this.setupToken) {
        this.setupError = toJumboError(err);
      }
      return;
    }
    if (token !== this.setupToken) {
      return;
    }
    const api = new JumboApi(() => {
      if (!this.hass) {
        throw new JumboError("unavailable");
      }
      return this.hass;
    }, entryId);
    const store = new BasketStore(api);
    this.storeCleanup = [
      store.subscribe((snapshot) => {
        this.snapshot = snapshot;
      }),
      store.onChangeFailed((error) => this.showToast(error)),
    ];
    this.store = store;
    this.api = api;
    this.snapshot = store.snapshot;
    await store.connect();
  }

  private teardownStore(): void {
    this.storeCleanup.forEach((cleanup) => cleanup());
    this.storeCleanup = [];
    this.store?.disconnect();
    this.store = undefined;
  }

  private readonly retry = (): void => {
    this.needsSetup = true;
    this.requestUpdate();
  };

  private onSetQuantity(event: CustomEvent<SetQuantityDetail>): void {
    this.store?.setQuantity(event.detail.sku, event.detail.quantity);
  }

  private onOpenProduct(event: CustomEvent<OpenProductDetail>): void {
    const [origin] = event.composedPath();
    this.detailOpener = origin instanceof HTMLElement ? origin : undefined;
    this.detail = event.detail;
  }

  private readonly closeProduct = (): void => {
    this.detail = undefined;
    const opener = this.detailOpener;
    this.detailOpener = undefined;
    void this.updateComplete.then(() => opener?.focus());
  };

  private showToast(error: JumboError): void {
    const { localize } = this.i18n;
    const reason = error.kind === "unknown" ? "" : ` ${errorText(localize, error)}`;
    this.toast = `${localize("error.change_failed")}${reason}`;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(this.dismissToast, TOAST_DURATION);
  }

  private readonly dismissToast = (): void => {
    clearTimeout(this.toastTimer);
    this.toast = undefined;
  };

  private selectTab(tab: TabId): void {
    this.tab = tab;
  }

  private onTabKeydown(event: KeyboardEvent): void {
    const index = TABS.findIndex((tab) => tab.id === this.tab);
    let next: number;
    if (event.key === "ArrowRight") {
      next = (index + 1) % TABS.length;
    } else if (event.key === "ArrowLeft") {
      next = (index - 1 + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = TABS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const tab = TABS[next];
    if (tab) {
      this.tab = tab.id;
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector<HTMLButtonElement>(`#tab-${tab.id}`)?.focus(),
      );
    }
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
        height: 100%;
      }

      ha-card {
        position: relative;
        display: flex;
        flex-direction: column;
        height: 100%;
        /* Unlike hidden, clip keeps the toast sticky against the page scroll. */
        overflow: clip;
        container-type: inline-size;
      }

      .tabs {
        display: flex;
        flex: none;
        border-bottom: 1px solid var(--_divider);
      }

      .tab {
        position: relative;
        display: flex;
        flex: 1 1 0;
        min-width: 0;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 52px;
        padding: 6px 8px;
        color: var(--_muted);
        font-size: 0.9rem;
        font-weight: 500;
        transition: color 120ms;
      }

      .tab:hover {
        color: var(--primary-text-color);
      }

      .tab:focus-visible {
        outline-offset: -3px;
        border-radius: 8px;
      }

      .tab[aria-selected="true"] {
        color: var(--primary-text-color);
      }

      .tab[aria-selected="true"]::after {
        content: "";
        position: absolute;
        left: 12px;
        right: 12px;
        bottom: 0;
        height: 3px;
        border-radius: 3px 3px 0 0;
        background: var(--_accent);
      }

      .tab-icon {
        position: relative;
        display: inline-flex;
      }

      .tab-icon.has-badge {
        margin-inline-end: 10px;
      }

      .tab-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .badge {
        position: absolute;
        top: -6px;
        right: -10px;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: 9px;
        background: var(--_accent);
        color: var(--_on-accent);
        font-size: 0.7rem;
        font-weight: 700;
        line-height: 18px;
        text-align: center;
      }

      @container (max-width: 520px) {
        .tab {
          flex-direction: column;
          gap: 2px;
          min-height: 58px;
          font-size: 0.72rem;
        }

        .tab-icon.has-badge {
          margin-inline-end: 0;
        }

        .tab-label {
          max-width: 100%;
          white-space: normal;
          line-height: 1.15;
          text-align: center;
        }
      }

      .content {
        flex: 1;
        min-height: 0;
        padding: 16px;
        overflow-y: auto;
      }

      .starting {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .skeleton.bar {
        height: 48px;
        border-radius: 24px;
      }

      .skeleton.block {
        height: 180px;
        border-radius: 12px;
      }

      .toast {
        position: sticky;
        z-index: 3;
        bottom: 12px;
        margin: 0 12px 12px;
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 8px 10px 16px;
        border-radius: 8px;
        background: var(--_error);
        color: #fff;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      }

      .toast span {
        flex: 1;
      }

      .toast button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        flex: none;
      }

      .toast button:focus-visible {
        outline-color: #fff;
      }

      .toast .icon {
        width: 20px;
        height: 20px;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-card": JumboCard;
  }
}
