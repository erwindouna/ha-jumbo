import type { Basket, HomeAssistant, UnsubscribeFunc } from "../src/types";
import {
  buildBasket,
  EARLIER_SKUS,
  LISTS,
  productBySku,
  productDetailBySku,
  searchProducts,
  suggest,
} from "./fake-data";

export type Scenario = "ok" | "not_set_up" | "not_loaded" | "fail_changes" | "empty";

export interface FakeHassOptions {
  language?: string;
  scenario?: Scenario;
  /** Simulated network delay in milliseconds. */
  delay?: number;
  basket?: Record<string, number>;
}

interface Message {
  type: string;
  [key: string]: unknown;
}

/** Shaped like the error results Home Assistant's websocket connection rejects with. */
export class WebsocketError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

const DEFAULT_BASKET: Record<string, number> = {
  DEMO1001: 2,
  DEMO1008: 1,
  DEMO1012: 1,
  DEMO1023: 1,
};

/** A stand-in for Home Assistant that answers the Jumbo websocket commands from invented data. */
export function createFakeHass(options: FakeHassOptions = {}): HomeAssistant {
  const { language = "en", scenario = "ok", delay = 350 } = options;
  const quantities = new Map(
    Object.entries(scenario === "empty" ? {} : (options.basket ?? DEFAULT_BASKET)),
  );
  const subscribers = new Set<(basket: Basket) => void>();

  const wait = <T>(result: () => T): Promise<T> =>
    new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          resolve(result());
        } catch (err) {
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      }, delay);
    });

  const page = (skus: string[], message: Message) => {
    const offset = typeof message.offset === "number" ? message.offset : 0;
    const limit = typeof message.limit === "number" ? message.limit : 24;
    const products = skus.flatMap((sku) => productBySku(sku) ?? []);
    return { products: products.slice(offset, offset + limit), total: products.length };
  };

  const handle = (message: Message): unknown => {
    if (message.type === "config_entries/get") {
      if (scenario === "not_set_up") {
        return [];
      }
      return [
        {
          entry_id: "demo-entry",
          domain: "jumbo",
          title: "Jumbo",
          state: scenario === "not_loaded" ? "setup_retry" : "loaded",
        },
      ];
    }
    switch (message.type) {
      case "jumbo/search": {
        const found = searchProducts(String(message.query)).map((product) => product.sku);
        // Small pages in the demo so that "load more" shows up.
        return page(found, { ...message, limit: 12 });
      }
      case "jumbo/suggestions":
        return { suggestions: suggest(String(message.query)) };
      case "jumbo/earlier_bought":
        return page(scenario === "empty" ? [] : EARLIER_SKUS, { ...message, limit: 12 });
      case "jumbo/lists":
        return {
          lists:
            scenario === "empty"
              ? []
              : LISTS.map(({ id, title, product_count }) => ({ id, title, product_count })),
        };
      case "jumbo/list": {
        const list = LISTS.find((candidate) => candidate.id === message.list_id);
        if (!list) {
          throw new WebsocketError("invalid", "Unknown list");
        }
        return { title: list.title, ...page(list.skus, message) };
      }
      case "jumbo/product": {
        const detail = productDetailBySku(String(message.sku));
        if (!detail) {
          throw new WebsocketError("product_not_found", "Product not found");
        }
        return detail;
      }
      case "jumbo/basket/set_quantity": {
        if (scenario === "fail_changes") {
          throw new WebsocketError("unavailable", "Jumbo cannot be reached");
        }
        const sku = String(message.sku);
        const quantity = Number(message.quantity);
        if (quantity > 0) {
          quantities.set(sku, quantity);
        } else {
          quantities.delete(sku);
        }
        const basket = buildBasket(quantities);
        subscribers.forEach((subscriber) => subscriber(basket));
        return basket;
      }
      default:
        throw new WebsocketError("unknown_command", "Unknown command.");
    }
  };

  return {
    language,
    locale: { language },
    connection: {
      sendMessagePromise: <T>(message: Message) => wait(() => handle(message) as T),
      subscribeMessage: <T>(callback: (event: T) => void, message: Message) =>
        wait((): UnsubscribeFunc => {
          if (message.type !== "jumbo/basket/subscribe") {
            throw new WebsocketError("unknown_command", "Unknown command.");
          }
          const subscriber = callback as unknown as (basket: Basket) => void;
          subscribers.add(subscriber);
          setTimeout(() => subscriber(buildBasket(quantities)), 0);
          return () => {
            subscribers.delete(subscriber);
          };
        }),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    },
  };
}
