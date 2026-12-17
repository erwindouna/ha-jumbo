import type { Basket, BasketLine, UnsubscribeFunc } from "../types";
import { type JumboApi, type JumboError, toJumboError } from "./api";

export interface BasketSnapshot {
  /** Last basket the server sent, undefined until the first one arrives. */
  basket: Basket | undefined;
  /** Lines with pending changes applied; lines pending removal are left out. */
  lines: BasketLine[];
  /** Quantity per sku, pending changes applied. */
  quantities: ReadonlyMap<string, number>;
  lineCount: number;
  /** True while a change is waiting for the server, so totals may be stale. */
  pending: boolean;
  error: JumboError | undefined;
}

export const RETRY_MIN_DELAY = 5_000;
export const RETRY_MAX_DELAY = 60_000;

type Listener = (snapshot: BasketSnapshot) => void;
type ErrorListener = (error: JumboError, sku: string) => void;

/**
 * Keeps the basket in sync with the server and applies quantity changes optimistically.
 *
 * Per sku at most one request is in flight; presses in the meantime only move the
 * wanted quantity, and the latest one is sent when the running request finishes.
 *
 * The subscription is made again when the websocket connection comes back, and
 * retried with a growing delay while the integration answers that it is unavailable.
 */
export class BasketStore {
  private basket: Basket | undefined;
  private error: JumboError | undefined;
  private readonly wanted = new Map<string, number>();
  private readonly inFlight = new Set<string>();
  private readonly listeners = new Set<Listener>();
  private readonly errorListeners = new Set<ErrorListener>();
  private unsubscribe: UnsubscribeFunc | undefined;
  private connectToken = 0;
  private readyCleanup: (() => void) | undefined;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private retryDelay = RETRY_MIN_DELAY;
  private cached: BasketSnapshot | undefined;

  constructor(private readonly api: JumboApi) {}

  get snapshot(): BasketSnapshot {
    this.cached ??= this.buildSnapshot();
    return this.cached;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  onChangeFailed(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    return () => this.errorListeners.delete(listener);
  }

  async connect(): Promise<void> {
    const token = ++this.connectToken;
    clearTimeout(this.retryTimer);
    this.disconnectSubscription();
    try {
      this.readyCleanup ??= this.api.onConnectionReady(() => void this.connect());
      const unsubscribe = await this.api.subscribeBasket((basket) => {
        if (token === this.connectToken) {
          this.basket = basket;
          this.error = undefined;
          this.notify();
        }
      });
      if (token === this.connectToken) {
        this.unsubscribe = unsubscribe;
        this.retryDelay = RETRY_MIN_DELAY;
      } else {
        this.release(unsubscribe);
      }
    } catch (err) {
      if (token !== this.connectToken) {
        return;
      }
      this.error = toJumboError(err);
      if (this.error.kind === "unavailable") {
        this.retryTimer = setTimeout(() => void this.connect(), this.retryDelay);
        this.retryDelay = Math.min(this.retryDelay * 2, RETRY_MAX_DELAY);
      }
      this.notify();
    }
  }

  disconnect(): void {
    this.connectToken++;
    clearTimeout(this.retryTimer);
    this.readyCleanup?.();
    this.readyCleanup = undefined;
    this.disconnectSubscription();
  }

  quantityOf(sku: string): number {
    return this.snapshot.quantities.get(sku) ?? 0;
  }

  setQuantity(sku: string, quantity: number): void {
    this.wanted.set(sku, Math.max(quantity, 0));
    this.notify();
    if (!this.inFlight.has(sku)) {
      void this.flush(sku);
    }
  }

  private async flush(sku: string): Promise<void> {
    this.inFlight.add(sku);
    try {
      for (;;) {
        const sent = this.wanted.get(sku);
        if (sent === undefined) {
          return;
        }
        let basket: Basket;
        try {
          basket = await this.api.setQuantity(sku, sent);
        } catch (err) {
          this.wanted.delete(sku);
          this.notify();
          const error = toJumboError(err);
          this.errorListeners.forEach((listener) => listener(error, sku));
          return;
        }
        this.basket = basket;
        this.error = undefined;
        if (this.wanted.get(sku) === sent) {
          this.wanted.delete(sku);
          this.notify();
          return;
        }
        this.notify();
      }
    } finally {
      this.inFlight.delete(sku);
    }
  }

  private disconnectSubscription(): void {
    const unsubscribe = this.unsubscribe;
    this.unsubscribe = undefined;
    if (unsubscribe) {
      this.release(unsubscribe);
    }
  }

  private release(unsubscribe: UnsubscribeFunc): void {
    // The subscription may already be gone with the connection; nothing is left to clean up then.
    new Promise((resolve) => {
      resolve(unsubscribe());
    }).catch(() => undefined);
  }

  private notify(): void {
    this.cached = undefined;
    const snapshot = this.snapshot;
    this.listeners.forEach((listener) => listener(snapshot));
  }

  private buildSnapshot(): BasketSnapshot {
    const quantities = new Map<string, number>();
    const lines: BasketLine[] = [];
    for (const line of this.basket?.lines ?? []) {
      const quantity = this.wanted.get(line.sku) ?? line.quantity;
      if (quantity > 0) {
        quantities.set(line.sku, quantity);
        lines.push(quantity === line.quantity ? line : { ...line, quantity });
      }
    }
    let added = 0;
    for (const [sku, quantity] of this.wanted) {
      if (quantity > 0 && !quantities.has(sku)) {
        quantities.set(sku, quantity);
        added++;
      }
    }
    return {
      basket: this.basket,
      lines,
      quantities,
      lineCount: lines.length + added,
      pending: this.wanted.size > 0,
      error: this.error,
    };
  }
}
