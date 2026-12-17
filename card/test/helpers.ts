import { vi } from "vitest";
import type {
  Basket,
  BasketLine,
  HomeAssistant,
  Product,
  ProductDetail,
  UnsubscribeFunc,
} from "../src/types";

export function product(sku: string, overrides: Partial<Product> = {}): Product {
  return {
    sku,
    title: `Product ${sku}`,
    subtitle: "1 l",
    brand: "Brand",
    image: null,
    link: null,
    price: 199,
    promo_price: null,
    unit_price: { price: 199, unit: "l" },
    available: true,
    quantity: { min: 1, max: 10, step: 1, default: 1 },
    ...overrides,
  };
}

export function productDetail(sku: string, overrides: Partial<ProductDetail> = {}): ProductDetail {
  return {
    ...product(sku),
    link: `https://shop.example/${sku}`,
    ean: "8710000000001",
    description: "Fresh and creamy.\nFrom Dutch farms.",
    ingredients: ["Semi-skimmed MILK"],
    allergens: { contains: ["milk"], may_contain: ["soy"] },
    nutri_score: "B",
    storage: "Keep refrigerated.",
    preparation: null,
    origin: "Netherlands",
    safety_warning: null,
    ...overrides,
  };
}

export function basket(
  quantities: Record<string, number>,
  overrides: Partial<Basket> = {},
): Basket {
  const lines: BasketLine[] = Object.entries(quantities).map(([sku, quantity]) => ({
    id: `line-${sku}`,
    sku,
    quantity,
    product: product(sku),
  }));
  return {
    lines,
    line_count: lines.length,
    total: "10.00",
    item_total: "12.00",
    discount: "2.00",
    currency: "EUR",
    minimum_order: { home_delivery: { reached: false, amount: "50.00" }, collection: null },
    ...overrides,
  };
}

export interface Message {
  type: string;
  [key: string]: unknown;
}

export type Handler = (message: Message) => unknown;

export interface MockHass {
  hass: HomeAssistant;
  sent: Message[];
  handlers: Record<string, Handler>;
  /** Send a basket event to every basket subscriber. */
  pushBasket: (basket: Basket) => void;
  subscriptions: () => number;
  /** Drop all subscriptions and announce a new connection, like a reconnect does. */
  reconnect: () => void;
  unsubscribe: ReturnType<typeof vi.fn<() => void>>;
}

export function wsError(code: string, message = code): Error & { code: string } {
  return Object.assign(new Error(message), { code });
}

/** A mocked hass whose websocket commands are answered by handlers per message type. */
export function mockHass(handlers: Record<string, Handler> = {}, language = "en"): MockHass {
  const sent: Message[] = [];
  const subscribers = new Set<(basket: Basket) => void>();
  const unsubscribe = vi.fn<() => void>();
  const readyListeners = new Set<() => void>();
  const all: Record<string, Handler> = {
    "config_entries/get": () => [
      { entry_id: "entry-1", domain: "jumbo", title: "Jumbo", state: "loaded" },
    ],
    "jumbo/basket/subscribe": () => basket({}),
    ...handlers,
  };
  const answer = (message: Message): unknown => {
    sent.push(message);
    const handler = all[message.type];
    if (!handler) {
      throw wsError("unknown_command");
    }
    return handler(message);
  };
  const hass: HomeAssistant = {
    language,
    locale: { language },
    connection: {
      sendMessagePromise: async <T>(message: Message) => (await answer(message)) as T,
      subscribeMessage: async <T>(callback: (event: T) => void, message: Message) => {
        const initial = (await answer(message)) as T;
        const subscriber = callback as unknown as (basket: Basket) => void;
        subscribers.add(subscriber);
        callback(initial);
        const stop: UnsubscribeFunc = () => {
          subscribers.delete(subscriber);
          unsubscribe();
        };
        return stop;
      },
      addEventListener: (_type, listener) => readyListeners.add(listener),
      removeEventListener: (_type, listener) => readyListeners.delete(listener),
    },
  };
  return {
    hass,
    sent,
    handlers: all,
    pushBasket: (next) => subscribers.forEach((subscriber) => subscriber(next)),
    subscriptions: () => subscribers.size,
    reconnect: () => {
      subscribers.clear();
      [...readyListeners].forEach((listener) => listener());
    },
    unsubscribe,
  };
}

export interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: unknown) => void;
}

export function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** Let pending promise callbacks and Lit updates run. */
export async function settle(rounds = 6): Promise<void> {
  for (let round = 0; round < rounds; round++) {
    await new Promise<void>((resolve) => queueMicrotask(resolve));
    await Promise.resolve();
  }
}

export function sentOfType(mock: MockHass, type: string): Message[] {
  return mock.sent.filter((message) => message.type === type);
}
