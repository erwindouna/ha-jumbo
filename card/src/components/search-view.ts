import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { defineElement } from "../define";
import type { JumboApi } from "../data/api";
import { PagedLoader } from "../data/paged-loader";
import { icon } from "../icons";
import { sharedStyles } from "../styles";
import "./product-grid";
import { type I18n, renderError, renderState } from "./state";

export const SUGGEST_DELAY = 250;
export const SUGGEST_MIN_LENGTH = 2;

@defineElement("jumbo-search-view")
export class JumboSearchView extends LitElement {
  @property({ attribute: false }) api!: JumboApi;

  @property({ attribute: false }) quantities: ReadonlyMap<string, number> = new Map();

  @property({ attribute: false }) i18n!: I18n;

  @state() private query = "";

  @state() private submitted = "";

  @state() private suggestions: string[] = [];

  @state() private activeIndex = -1;

  @state() private open = false;

  private readonly loader = new PagedLoader(() => this.requestUpdate());

  private timer: ReturnType<typeof setTimeout> | undefined;

  private suggestToken = 0;

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.cancelSuggestions();
  }

  protected render(): TemplateResult {
    const { localize } = this.i18n;
    const showList = this.open && this.suggestions.length > 0;
    return html`<form role="search" @submit=${this.onSubmit}>
        <div class="field">
          ${icon("search")}
          <input
            type="search"
            role="combobox"
            enterkeyhint="search"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            aria-label=${localize("search.label")}
            aria-autocomplete="list"
            aria-controls="suggestions"
            aria-expanded=${showList ? "true" : "false"}
            aria-activedescendant=${
              this.activeIndex >= 0 ? `suggestion-${this.activeIndex}` : nothing
            }
            placeholder=${localize("search.placeholder")}
            .value=${this.query}
            @input=${this.onInput}
            @keydown=${this.onKeydown}
            @focus=${this.onFocus}
            @blur=${this.onBlur}
          />
          ${
            this.query
              ? html`<button
                  type="button"
                  class="clear"
                  aria-label=${localize("search.clear")}
                  @click=${this.clear}
                >
                  ${icon("close")}
                </button>`
              : nothing
          }
        </div>
        <ul
          id="suggestions"
          role="listbox"
          aria-label=${localize("search.suggestions")}
          ?hidden=${!showList}
        >
          ${this.suggestions.map(
            (suggestion, index) =>
              html`<li
                id="suggestion-${index}"
                role="option"
                aria-selected=${index === this.activeIndex ? "true" : "false"}
                @mousedown=${this.keepFocus}
                @click=${() => this.search(suggestion)}
              >
                ${icon("search")}<span>${suggestion}</span>
              </li>`,
          )}
        </ul>
      </form>
      ${this.renderResults()}`;
  }

  private renderResults(): TemplateResult {
    const { localize } = this.i18n;
    const result = this.loader.state;
    if (result.error && result.products.length === 0) {
      return renderError(localize, result.error, () => void this.loader.reload());
    }
    if (!this.submitted) {
      return renderState({
        icon: "search",
        title: localize("search.start_title"),
        text: localize("search.start_text"),
      });
    }
    if (result.loaded && result.products.length === 0) {
      return renderState({
        icon: "search",
        title: localize("search.empty_title"),
        text: localize("search.empty_text", { query: this.submitted }),
      });
    }
    return html`${
        result.loaded
          ? html`<p class="count" role="status">
              ${localize("search.results", { count: result.total })}
            </p>`
          : nothing
      }
      <jumbo-product-grid
        .state=${result}
        .quantities=${this.quantities}
        .i18n=${this.i18n}
        @jumbo-load-more=${() => void this.loader.loadMore()}
      ></jumbo-product-grid>
      ${result.error ? html`<p class="inline-error" role="alert">${localize("error.unknown")}</p>` : nothing}`;
  }

  private onSubmit(event: Event): void {
    event.preventDefault();
    this.search(this.suggestions[this.activeIndex] ?? this.query);
  }

  private onInput(event: InputEvent): void {
    this.query = (event.target as HTMLInputElement).value;
    this.activeIndex = -1;
    this.cancelSuggestions();
    const query = this.query.trim();
    if (query.length < SUGGEST_MIN_LENGTH) {
      this.suggestions = [];
      return;
    }
    const token = this.suggestToken;
    this.timer = setTimeout(() => {
      this.api.suggestions(query).then(
        (suggestions) => {
          if (token === this.suggestToken) {
            this.suggestions = suggestions;
            this.open = true;
          }
        },
        () => {
          // Suggestions are a convenience; searching still works without them.
          if (token === this.suggestToken) {
            this.suggestions = [];
          }
        },
      );
    }, SUGGEST_DELAY);
  }

  private onKeydown(event: KeyboardEvent): void {
    const count = this.suggestions.length;
    if (event.key === "Escape" && this.open) {
      this.open = false;
      this.activeIndex = -1;
      event.stopPropagation();
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && count > 0) {
      event.preventDefault();
      this.open = true;
      const delta = event.key === "ArrowDown" ? 1 : -1;
      // Position -1 is the input itself, so the cycle has count + 1 stops.
      this.activeIndex = ((this.activeIndex + 1 + delta + count + 1) % (count + 1)) - 1;
    }
  }

  private onFocus(): void {
    this.open = true;
  }

  private onBlur(): void {
    this.open = false;
    this.activeIndex = -1;
  }

  private keepFocus(event: Event): void {
    event.preventDefault();
  }

  private clear(): void {
    this.cancelSuggestions();
    this.query = "";
    this.submitted = "";
    this.suggestions = [];
    this.activeIndex = -1;
    this.loader.reset();
    this.renderRoot.querySelector("input")?.focus();
  }

  private search(text: string): void {
    const query = text.trim();
    this.cancelSuggestions();
    this.open = false;
    this.activeIndex = -1;
    if (!query) {
      return;
    }
    this.query = query;
    this.submitted = query;
    this.suggestions = [];
    void this.loader.load((offset, limit) => this.api.search(query, offset, limit));
  }

  private cancelSuggestions(): void {
    this.suggestToken++;
    clearTimeout(this.timer);
    this.timer = undefined;
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }

      form {
        position: relative;
        margin-bottom: 16px;
      }

      .field {
        display: flex;
        align-items: center;
        gap: 8px;
        height: 48px;
        padding: 0 8px 0 14px;
        border-radius: 24px;
        border: 1px solid var(--_divider);
        background: var(--secondary-background-color, #f5f5f5);
        color: var(--_muted);
      }

      .field:focus-within {
        border-color: var(--_accent);
        box-shadow: 0 0 0 1px var(--_accent);
      }

      input {
        flex: 1;
        min-width: 0;
        height: 100%;
        border: 0;
        outline: 0;
        background: none;
        font: inherit;
        font-size: 1rem;
        color: var(--primary-text-color);
        appearance: none;
      }

      input:focus-visible {
        outline: none;
      }

      input::placeholder {
        color: var(--_muted);
      }

      input::-webkit-search-cancel-button {
        display: none;
      }

      .clear {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
      }

      .clear .icon {
        width: 20px;
        height: 20px;
      }

      ul {
        position: absolute;
        z-index: 2;
        top: 52px;
        left: 0;
        right: 0;
        margin: 0;
        padding: 6px 0;
        list-style: none;
        border-radius: 12px;
        border: 1px solid var(--_divider);
        background: var(--_surface);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
        max-height: 320px;
        overflow-y: auto;
      }

      li {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 16px;
        cursor: pointer;
        color: var(--primary-text-color);
      }

      li .icon {
        width: 18px;
        height: 18px;
        color: var(--_muted);
      }

      li:hover,
      li[aria-selected="true"] {
        background: color-mix(in srgb, var(--_accent) 12%, transparent);
      }

      .count {
        margin: 0 0 12px;
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .inline-error {
        margin: 12px 0 0;
        text-align: center;
        color: var(--_error);
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-search-view": JumboSearchView;
  }
}
