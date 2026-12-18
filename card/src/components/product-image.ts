import { css, html, LitElement, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { defineElement } from "../define";
import { icon } from "../icons";
import { sharedStyles } from "../styles";

@defineElement("jumbo-product-image")
export class JumboProductImage extends LitElement {
  @property() src: string | null = null;

  @property() alt = "";

  @state() private failed = false;

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("src")) {
      this.failed = false;
    }
  }

  protected render(): TemplateResult {
    if (!this.src || this.failed) {
      return html`<div class="placeholder" role="img" aria-label=${this.alt}>
        ${icon("image")}
      </div>`;
    }
    return html`<img
      src=${this.src}
      alt=${this.alt}
      loading="lazy"
      decoding="async"
      referrerpolicy="no-referrer"
      @error=${this.onError}
    />`;
  }

  private onError(): void {
    this.failed = true;
  }

  static styles = [
    sharedStyles,
    css`
      :host {
        display: block;
        aspect-ratio: 1;
        border-radius: 8px;
        overflow: hidden;
        /* Product photos are cut out on white, also in dark themes. */
        background: #fff;
      }

      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .placeholder {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        background: var(--_placeholder);
        color: var(--_muted);
      }

      .placeholder .icon {
        width: 40%;
        height: 40%;
        max-width: 48px;
        max-height: 48px;
        opacity: 0.6;
      }
    `,
  ];
}

declare global {
  interface HTMLElementTagNameMap {
    "jumbo-product-image": JumboProductImage;
  }
}
