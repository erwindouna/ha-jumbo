import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { defineElement } from "../define";
import { type JumboApi, type JumboError, toJumboError } from "../data/api";
import { PagedLoader } from "../data/paged-loader";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import type { ProductListSummary } from "../types";
import "./product-grid";
import { errorText, type I18n, renderError, renderState } from "./state";

const SKELETONS = [0, 1, 2];

interface Feedback {
  error: boolean;
  text: string;
}

@defineElement("jumbo-lists-view")
export class JumboListsView extends LitElement {
  @property({ attribute: false }) api!: JumboApi;

  @property({ attribute: false }) quantities: ReadonlyMap<string, number> = new Map();

  @property({ attribute: false }) i18n!: I18n;

  /** Loading starts the first time the view is shown. */
  @property({ type: Boolean }) active = false;

  @state() private lists: ProductListSummary[] | undefined;

  @state() private error: JumboError | undefined;

  @state() private selected: ProductListSummary | undefined;

  @state() private adding = false;

  @state() private feedback: Feedback | undefined;

  private readonly loader = new PagedLoader(() => this.requestUpdate());

  private started = false;

  private token = 0;

  private addToken = 0;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("api")) {
      this.started = false;
      this.selected = undefined;
    }
    if (this.active && !this.started) {
      this.started = true;
      void this.loadLists();
    }
  }

  protected render(): TemplateResult {
    return this.selected ? this.renderList(this.selected) : this.renderLists();
  }

  private renderLists(): TemplateResult {
    const { localize } = this.i18n;
    if (this.error) {
      return renderError(localize, this.error, () => void this.loadLists());
    }
    if (!this.lists) {
      return html`<div class="lists" aria-busy="true" aria-label=${localize("products.loading")}>
        ${SKELETONS.map(() => html`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`;
    }
    if (this.lists.length === 0) {
      return renderState({
        icon: "lists",
        title: localize("lists.empty_title"),
        text: localize("lists.empty_text"),
      });
    }
    return html`<ul class="lists">
      ${this.lists.map(
        (list) =>
          html`<li>
            <button type="button" class="list" @click=${() => this.select(list)}>
              <span class="list-icon">${icon("lists")}</span>
              <span class="list-text">
                <span class="list-title">${list.title}</span>
                ${
                  list.product_count === null
                    ? nothing
                    : html`<span class="list-count"
                        >${localize("lists.count", { count: list.product_count })}</span
                      >`
                }
              </span>
              ${icon("chevron")}
            </button>
          </li>`,
      )}
    </ul>`;
  }

  private renderList(list: ProductListSummary): TemplateResult {
    const { localize } = this.i18n;
    const result = this.loader.state;
    return html`<div class="list-header">
        <button
          type="button"
          class="back"
          aria-label=${localize("lists.back")}
          title=${localize("lists.back")}
          @click=${this.back}
        >
          ${icon("back")}
        </button>
        <h2>${list.title}</h2>
        ${
          result.products.length > 0
            ? html`<button
                type="button"
                class="button add-all"
                ?disabled=${this.adding}
                @click=${() => void this.addAll(list)}
              >
                ${icon("basket")} ${localize(this.adding ? "lists.adding" : "lists.add_all")}
              </button>`
            : nothing
        }
      </div>
      ${
        this.feedback
          ? html`<p
              class="feedback ${this.feedback.error ? "error" : ""}"
              role=${this.feedback.error ? "alert" : "status"}
            >
              ${icon(this.feedback.error ? "alert" : "check")}
              <span>${this.feedback.text}</span>
            </p>`
          : nothing
      }
      ${
        result.error && result.products.length === 0
          ? renderError(localize, result.error, () => void this.loader.reload())
          : result.loaded && result.products.length === 0
            ? renderState({
                icon: "lists",
                title: localize("lists.list_empty_title"),
                text: localize("lists.list_empty_text"),
              })
            : html`<jumbo-product-grid
                .state=${result}
                .quantities=${this.quantities}
                .i18n=${this.i18n}
                @jumbo-load-more=${() => void this.loader.loadMore()}
              ></jumbo-product-grid>`
      }`;
  }

  private async loadLists(): Promise<void> {
    const token = ++this.token;
    this.error = undefined;
    this.lists = undefined;
    try {
      const lists = await this.api.lists();
      if (token === this.token) {
        this.lists = lists;
      }
    } catch (err) {
      if (token === this.token) {
        this.error = toJumboError(err);
      }
    }
  }

  private async addAll(list: ProductListSummary): Promise<void> {
    const { localize } = this.i18n;
    const token = ++this.addToken;
    this.adding = true;
    this.feedback = undefined;
    try {
      const result = await this.api.addListToBasket(list.id);
      if (token !== this.addToken) {
        return;
      }
      const added = result.added.reduce((sum, line) => sum + line.quantity, 0);
      const skipped = result.skipped.length;
      this.feedback = {
        error: false,
        text: [
          localize("lists.added", { count: added }),
          ...(skipped > 0 ? [localize("lists.skipped", { count: skipped })] : []),
        ].join(" "),
      };
    } catch (err) {
      if (token !== this.addToken) {
        return;
      }
      const error = toJumboError(err);
      this.feedback = {
        error: true,
        text: error.kind === "unknown" ? localize("lists.add_failed") : errorText(localize, error),
      };
    } finally {
      if (token === this.addToken) {
        this.adding = false;
      }
    }
  }

  private select(list: ProductListSummary): void {
    this.addToken++;
    this.adding = false;
    this.feedback = undefined;
    this.selected = list;
    void this.loader.load((offset, limit) => this.api.list(list.id, offset, limit));
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLButtonElement>(".back")?.focus(),
    );
  }

  private back(): void {
    this.addToken++;
    this.adding = false;
    this.feedback = undefined;
    this.selected = undefined;
    this.loader.reset();
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      .lists {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: 8px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .skeleton.row {
        height: 64px;
        border-radius: 12px;
      }

      .list {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        min-height: 64px;
        padding: 8px 12px;
        border-radius: 12px;
        border: 1px solid var(--_divider);
        text-align: start;
        transition: background-color 120ms;
      }

      .list:hover {
        background: color-mix(in srgb, var(--_accent) 8%, transparent);
      }

      .list-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--_accent) 16%, transparent);
        color: var(--_accent);
        flex: none;
      }

      .list-text {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
      }

      .list-title {
        font-weight: 500;
        color: var(--primary-text-color);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .list-count {
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .list > .icon {
        color: var(--_muted);
      }

      .list-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 16px;
      }

      .back {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        flex: none;
      }

      .back:hover {
        background: color-mix(in srgb, var(--_accent) 10%, transparent);
      }

      .add-all {
        flex: none;
      }

      .add-all .icon {
        width: 18px;
        height: 18px;
      }

      .feedback {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: -8px 0 16px;
        color: var(--_success);
      }

      .feedback.error {
        color: var(--_error);
      }

      .feedback .icon {
        width: 20px;
        height: 20px;
        flex: none;
      }

      .list-header h2 {
        flex: 1;
        min-width: 0;
      }

      h2 {
        margin: 0;
        font-size: 1.15rem;
        font-weight: 500;
        color: var(--primary-text-color);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-lists-view": JumboListsView;
  }
}
