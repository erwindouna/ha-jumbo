import { css, html, LitElement, type PropertyValues, type TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { defineElement } from "../define";
import type { JumboApi } from "../data/api";
import { PagedLoader } from "../data/paged-loader";
import { sharedStyles } from "../styles";
import "./product-grid";
import { type I18n, renderError, renderState } from "./state";

@defineElement("jumbo-earlier-view")
export class JumboEarlierView extends LitElement {
  @property({ attribute: false }) api!: JumboApi;

  @property({ attribute: false }) quantities: ReadonlyMap<string, number> = new Map();

  @property({ attribute: false }) i18n!: I18n;

  /** Loading starts the first time the view is shown. */
  @property({ type: Boolean }) active = false;

  private readonly loader = new PagedLoader(() => this.requestUpdate());

  private started = false;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("api")) {
      this.started = false;
    }
    if (this.active && !this.started) {
      this.started = true;
      void this.loader.load((offset, limit) => this.api.earlierBought(offset, limit));
    }
  }

  protected render(): TemplateResult {
    const { localize } = this.i18n;
    const result = this.loader.state;
    if (result.error && result.products.length === 0) {
      return renderError(localize, result.error, () => void this.loader.reload());
    }
    if (result.loaded && result.products.length === 0) {
      return renderState({
        icon: "earlier",
        title: localize("earlier.empty_title"),
        text: localize("earlier.empty_text"),
      });
    }
    return html`<jumbo-product-grid
      .state=${result}
      .quantities=${this.quantities}
      .i18n=${this.i18n}
      @jumbo-load-more=${() => void this.loader.loadMore()}
    ></jumbo-product-grid>`;
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-earlier-view": JumboEarlierView;
  }
}
