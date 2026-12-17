import { afterEach, describe, expect, it, vi } from "vitest";
import { JumboApi, type JumboError } from "../src/data/api";
import { BasketStore, RETRY_MAX_DELAY, RETRY_MIN_DELAY } from "../src/data/basket-store";
import type { Basket } from "../src/types";
import { basket, deferred, mockHass, sentOfType, settle, wsError } from "./helpers";

function setup(handlers: Parameters<typeof mockHass>[0] = {}) {
  const mock = mockHass({ "jumbo/basket/subscribe": () => basket({ A: 1 }), ...handlers });
  const store = new BasketStore(new JumboApi(() => mock.hass, "entry-1"));
  return { mock, store };
}

afterEach(() => {
  vi.useRealTimers();
});

describe("BasketStore", () => {
  it("has no basket before the subscription answers", () => {
    const { store } = setup();
    expect(store.snapshot.basket).toBeUndefined();
    expect(store.snapshot.lineCount).toBe(0);
  });

  it("subscribes and follows basket events", async () => {
    const { mock, store } = setup();
    const listener = vi.fn();
    store.subscribe(listener);
    await store.connect();

    expect(sentOfType(mock, "jumbo/basket/subscribe")).toEqual([
      { type: "jumbo/basket/subscribe", entry_id: "entry-1" },
    ]);
    expect(store.quantityOf("A")).toBe(1);
    expect(store.snapshot.lineCount).toBe(1);

    mock.pushBasket(basket({ A: 1, B: 3 }));
    expect(store.quantityOf("B")).toBe(3);
    expect(store.snapshot.lineCount).toBe(2);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("unsubscribes on disconnect and ignores later events", async () => {
    const { mock, store } = setup();
    await store.connect();
    store.disconnect();
    expect(mock.unsubscribe).toHaveBeenCalledOnce();
    expect(mock.subscriptions()).toBe(0);
  });

  it("drops a subscription that resolves after disconnect", async () => {
    const pending = deferred<Basket>();
    const { mock, store } = setup({ "jumbo/basket/subscribe": () => pending.promise });
    const connecting = store.connect();
    store.disconnect();
    pending.resolve(basket({ A: 5 }));
    await connecting;
    expect(store.snapshot.basket).toBeUndefined();
    expect(mock.unsubscribe).toHaveBeenCalledOnce();
  });

  it("reports a failed subscription", async () => {
    const { store } = setup({
      "jumbo/basket/subscribe": () => {
        throw wsError("not_found");
      },
    });
    await store.connect();
    expect(store.snapshot.error?.kind).toBe("not_found");
  });

  it("subscribes again when the connection is back", async () => {
    let current = basket({ A: 1 });
    const { mock, store } = setup({ "jumbo/basket/subscribe": () => current });
    await store.connect();

    current = basket({ A: 7 });
    mock.reconnect();
    await settle();
    expect(sentOfType(mock, "jumbo/basket/subscribe")).toHaveLength(2);
    expect(mock.subscriptions()).toBe(1);
    expect(store.quantityOf("A")).toBe(7);

    store.disconnect();
    mock.reconnect();
    await settle();
    expect(sentOfType(mock, "jumbo/basket/subscribe")).toHaveLength(2);
  });

  it("retries with a growing delay while the entry is unavailable", async () => {
    vi.useFakeTimers();
    let available = false;
    const { mock, store } = setup({
      "jumbo/basket/subscribe": () => {
        if (!available) {
          throw wsError("unavailable");
        }
        return basket({ A: 2 });
      },
    });
    const attempts = () => sentOfType(mock, "jumbo/basket/subscribe").length;
    await store.connect();
    expect(store.snapshot.error?.kind).toBe("unavailable");

    await vi.advanceTimersByTimeAsync(RETRY_MIN_DELAY - 1);
    expect(attempts()).toBe(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(attempts()).toBe(2);
    await vi.advanceTimersByTimeAsync(RETRY_MIN_DELAY * 2 - 1);
    expect(attempts()).toBe(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(attempts()).toBe(3);

    await vi.advanceTimersByTimeAsync(RETRY_MAX_DELAY * 10);
    const before = attempts();
    await vi.advanceTimersByTimeAsync(RETRY_MAX_DELAY);
    expect(attempts()).toBe(before + 1);

    available = true;
    await vi.advanceTimersByTimeAsync(RETRY_MAX_DELAY);
    expect(store.snapshot.error).toBeUndefined();
    expect(store.quantityOf("A")).toBe(2);
    const done = attempts();
    await vi.advanceTimersByTimeAsync(RETRY_MAX_DELAY * 3);
    expect(attempts()).toBe(done);
  });

  it("does not retry other errors and stops retrying on disconnect", async () => {
    vi.useFakeTimers();
    let code = "auth_failed";
    const { mock, store } = setup({
      "jumbo/basket/subscribe": () => {
        throw wsError(code);
      },
    });
    await store.connect();
    await vi.advanceTimersByTimeAsync(RETRY_MAX_DELAY * 2);
    expect(sentOfType(mock, "jumbo/basket/subscribe")).toHaveLength(1);

    code = "unavailable";
    await store.connect();
    store.disconnect();
    await vi.advanceTimersByTimeAsync(RETRY_MAX_DELAY * 2);
    expect(sentOfType(mock, "jumbo/basket/subscribe")).toHaveLength(2);
  });

  it("applies a change optimistically and takes over the server answer", async () => {
    const answer = deferred<Basket>();
    const { mock, store } = setup({ "jumbo/basket/set_quantity": () => answer.promise });
    await store.connect();

    store.setQuantity("B", 2);
    expect(store.quantityOf("B")).toBe(2);
    expect(store.snapshot.pending).toBe(true);
    expect(store.snapshot.lineCount).toBe(2);
    expect(sentOfType(mock, "jumbo/basket/set_quantity")).toEqual([
      { type: "jumbo/basket/set_quantity", entry_id: "entry-1", sku: "B", quantity: 2 },
    ]);

    // The server corrects the quantity, for example to the allowed maximum.
    answer.resolve(basket({ A: 1, B: 1 }));
    await settle();
    expect(store.quantityOf("B")).toBe(1);
    expect(store.snapshot.pending).toBe(false);
  });

  it("hides a line that is being removed", async () => {
    const answer = deferred<Basket>();
    const { store } = setup({ "jumbo/basket/set_quantity": () => answer.promise });
    await store.connect();

    store.setQuantity("A", 0);
    expect(store.snapshot.lines).toHaveLength(0);
    expect(store.snapshot.lineCount).toBe(0);
    expect(store.quantityOf("A")).toBe(0);

    answer.resolve(basket({}));
    await settle();
    expect(store.snapshot.lines).toHaveLength(0);
  });

  it("rolls back and reports when the change fails", async () => {
    const answer = deferred<Basket>();
    const { store } = setup({ "jumbo/basket/set_quantity": () => answer.promise });
    const failed = vi.fn<(error: JumboError, sku: string) => void>();
    store.onChangeFailed(failed);
    await store.connect();

    store.setQuantity("A", 4);
    expect(store.quantityOf("A")).toBe(4);

    answer.reject(wsError("invalid", "Too many"));
    await settle();
    expect(store.quantityOf("A")).toBe(1);
    expect(store.snapshot.pending).toBe(false);
    expect(failed).toHaveBeenCalledOnce();
    expect(failed.mock.calls[0]?.[0]).toMatchObject({ kind: "invalid", detail: "Too many" });
    expect(failed.mock.calls[0]?.[1]).toBe("A");
  });

  it("sends only the latest quantity after quick presses", async () => {
    const answers = [deferred<Basket>(), deferred<Basket>()];
    let call = 0;
    const { mock, store } = setup({
      "jumbo/basket/set_quantity": () => answers[call++]?.promise,
    });
    await store.connect();

    store.setQuantity("A", 2);
    store.setQuantity("A", 3);
    store.setQuantity("A", 4);
    expect(sentOfType(mock, "jumbo/basket/set_quantity")).toHaveLength(1);

    answers[0]?.resolve(basket({ A: 2 }));
    await settle();
    // The answer to the first request must not make the stepper jump back.
    expect(store.quantityOf("A")).toBe(4);
    expect(store.snapshot.pending).toBe(true);
    expect(sentOfType(mock, "jumbo/basket/set_quantity").map((m) => m.quantity)).toEqual([2, 4]);

    answers[1]?.resolve(basket({ A: 4 }));
    await settle();
    expect(store.quantityOf("A")).toBe(4);
    expect(store.snapshot.pending).toBe(false);
  });

  it("keeps a pending change when a basket event arrives in between", async () => {
    const answer = deferred<Basket>();
    const { mock, store } = setup({ "jumbo/basket/set_quantity": () => answer.promise });
    await store.connect();

    store.setQuantity("A", 3);
    mock.pushBasket(basket({ A: 1, C: 1 }));
    expect(store.quantityOf("A")).toBe(3);
    expect(store.quantityOf("C")).toBe(1);

    answer.resolve(basket({ A: 3, C: 1 }));
    await settle();
    expect(store.quantityOf("A")).toBe(3);
  });

  it("changes different products independently", async () => {
    const a = deferred<Basket>();
    const b = deferred<Basket>();
    const { store } = setup({
      "jumbo/basket/set_quantity": (message) => (message.sku === "A" ? a.promise : b.promise),
    });
    await store.connect();

    store.setQuantity("A", 2);
    store.setQuantity("B", 1);
    b.reject(wsError("unavailable"));
    await settle();
    expect(store.quantityOf("A")).toBe(2);
    expect(store.quantityOf("B")).toBe(0);

    a.resolve(basket({ A: 2 }));
    await settle();
    expect(store.quantityOf("A")).toBe(2);
  });
});
