import { css, html, nothing, type TemplateResult } from "lit";
import type { JumboSession } from "../data/session";
import { icon } from "../icons";
import "./product-detail";
import type { I18n } from "./state";

/** The toast with the last failure of a session. */
export function renderToast(session: JumboSession, i18n: I18n): TemplateResult | typeof nothing {
  if (!session.toast) {
    return nothing;
  }
  return html`<div class="toast" role="alert">
    <span>${session.toast}</span>
    <button
      type="button"
      aria-label=${i18n.localize("error.dismiss")}
      @click=${session.dismissToast}
    >
      ${icon("close")}
    </button>
  </div>`;
}

/** The detail view of the product that is open in a session. */
export function renderDetail(session: JumboSession, i18n: I18n): TemplateResult | typeof nothing {
  const { api, detail } = session;
  if (!api || !detail) {
    return nothing;
  }
  return html`<div
    class="content"
    @jumbo-set-quantity=${session.onSetQuantity}
    @jumbo-close-product=${session.closeProduct}
  >
    <jumbo-product-detail
      .api=${api}
      .sku=${detail.sku}
      .preview=${detail.product}
      .quantity=${session.snapshot?.quantities.get(detail.sku) ?? 0}
      .i18n=${i18n}
    ></jumbo-product-detail>
  </div>`;
}

export const toastStyles = css`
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
`;
