import type { ReactiveController, ReactiveControllerHost } from "lit";
import { errorText } from "../components/state";
import type { Localize } from "../i18n";
import type { HomeAssistant, OpenProductDetail, SetQuantityDetail } from "../types";
import { JumboApi, JumboError, resolveEntryId, toJumboError } from "./api";
import { type BasketSnapshot, BasketStore } from "./basket-store";

export const TOAST_DURATION = 6000;

export interface SessionHost extends ReactiveControllerHost {
  hass?: HomeAssistant | undefined;
}

/**
 * The connection of the card or the panel to one Jumbo entry: the api, the basket,
 * the product that is open in the detail view and the toast with the last failure.
 */
export class JumboSession implements ReactiveController {
  api: JumboApi | undefined;

  snapshot: BasketSnapshot | undefined;

  setupError: JumboError | undefined;

  toast: string | undefined;

  detail: OpenProductDetail | undefined;

  /** Gets the focus back when the details close. */
  private detailOpener: HTMLElement | undefined;

  private store: BasketStore | undefined;

  private storeCleanup: (() => void)[] = [];

  private token = 0;

  private toastTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly host: SessionHost,
    private readonly localize: () => Localize,
  ) {
    host.addController(this);
  }

  hostDisconnected(): void {
    this.stop();
    clearTimeout(this.toastTimer);
  }

  /** Connect to an entry; without an id to the only Jumbo entry. */
  async start(entryId: string | undefined): Promise<void> {
    const token = ++this.token;
    const hass = this.host.hass;
    if (!hass) {
      return;
    }
    this.teardownStore();
    this.setupError = undefined;
    this.api = undefined;
    this.snapshot = undefined;
    this.detail = undefined;
    this.host.requestUpdate();
    let resolved: string;
    try {
      resolved = entryId || (await resolveEntryId(hass));
    } catch (err) {
      if (token === this.token) {
        this.setupError = toJumboError(err);
        this.host.requestUpdate();
      }
      return;
    }
    if (token !== this.token) {
      return;
    }
    const api = new JumboApi(() => {
      if (!this.host.hass) {
        throw new JumboError("unavailable");
      }
      return this.host.hass;
    }, resolved);
    const store = new BasketStore(api);
    this.storeCleanup = [
      store.subscribe((snapshot) => {
        this.snapshot = snapshot;
        this.host.requestUpdate();
      }),
      store.onChangeFailed((error) => {
        this.showError(this.localize()("error.change_failed"), error);
      }),
    ];
    this.store = store;
    this.api = api;
    this.snapshot = store.snapshot;
    this.host.requestUpdate();
    await store.connect();
  }

  stop(): void {
    this.token++;
    this.teardownStore();
  }

  readonly onSetQuantity = (event: CustomEvent<SetQuantityDetail>): void => {
    this.store?.setQuantity(event.detail.sku, event.detail.quantity);
  };

  readonly onOpenProduct = (event: CustomEvent<OpenProductDetail>): void => {
    const [origin] = event.composedPath();
    this.detailOpener = origin instanceof HTMLElement ? origin : undefined;
    this.detail = event.detail;
    this.host.requestUpdate();
  };

  readonly closeProduct = (): void => {
    this.detail = undefined;
    const opener = this.detailOpener;
    this.detailOpener = undefined;
    this.host.requestUpdate();
    void this.host.updateComplete.then(() => opener?.focus());
  };

  /** Show what failed, with the reason when it is known. */
  showError(text: string, error: JumboError): void {
    const reason = error.kind === "unknown" ? "" : ` ${errorText(this.localize(), error)}`;
    this.toast = `${text}${reason}`;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(this.dismissToast, TOAST_DURATION);
    this.host.requestUpdate();
  }

  readonly dismissToast = (): void => {
    clearTimeout(this.toastTimer);
    this.toast = undefined;
    this.host.requestUpdate();
  };

  private teardownStore(): void {
    this.storeCleanup.forEach((cleanup) => cleanup());
    this.storeCleanup = [];
    this.store?.disconnect();
    this.store = undefined;
  }
}
