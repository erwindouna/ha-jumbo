import type { Basket, HomeAssistant, TodoItem, UnsubscribeFunc } from "../src/types";
import {
  buildBasket,
  deliverySlots,
  demoOrders,
  EARLIER_SKUS,
  LISTS,
  PROMOTIONS,
  SHOPPING_LIST,
  PRODUCTS,
  productBySku,
  productDetailBySku,
  recipeById,
  restockSuggestions,
  searchProducts,
  searchRecipes,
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
  DEMO1018: 1,
  DEMO1023: 1,
};

/** A stand-in for Home Assistant that answers the Jumbo websocket commands from invented data. */
export function createFakeHass(options: FakeHassOptions = {}): HomeAssistant {
  const { language = "en", scenario = "ok", delay = 350 } = options;
  const quantities = new Map(
    Object.entries(scenario === "empty" ? {} : (options.basket ?? DEFAULT_BASKET)),
  );
  const subscribers = new Set<(basket: Basket) => void>();
  let shoppingList: TodoItem[] =
    scenario === "empty" ? [] : SHOPPING_LIST.map((item) => ({ ...item }));
  const listSubscribers = new Set<(event: { items: TodoItem[] }) => void>();
  const pushList = (): void => {
    listSubscribers.forEach((subscriber) => subscriber({ items: shoppingList }));
  };
  let nextItem = 100;

  const pushBasket = (): void => {
    const basket = buildBasket(quantities);
    subscribers.forEach((subscriber) => subscriber(basket));
  };

  const callService = (message: Message): unknown => {
    const data = (message.service_data ?? {}) as Record<string, unknown>;
    const key = `${String(message.domain)}.${String(message.service)}`;
    switch (key) {
      case "jumbo.get_alternatives":
        return {
          response: {
            alternatives: PRODUCTS.filter((product) => /kip|gehakt/i.test(product.title)),
          },
        };
      case "jumbo.swap_product": {
        const quantity = quantities.get(String(data.sku)) ?? 1;
        quantities.delete(String(data.sku));
        quantities.set(String(data.new_sku), quantity);
        pushBasket();
        return { response: { product: productBySku(String(data.new_sku)), quantity } };
      }
      case "jumbo.add_recipe_to_basket": {
        const recipe = recipeById(String(data.recipe_id), Number(data.portions ?? 4));
        const added: { sku: string; title: string; quantity: number }[] = [];
        const skipped: { sku: string; title: string }[] = [];
        const unavailable: { sku: string; title: string }[] = [];
        for (const ingredient of recipe?.ingredients ?? []) {
          const product = ingredient.product;
          if (!product) {
            continue;
          }
          if (product.available === false) {
            unavailable.push({ sku: product.sku, title: product.title });
          } else if (data.only_missing && quantities.has(product.sku)) {
            skipped.push({ sku: product.sku, title: product.title });
          } else {
            quantities.set(product.sku, (quantities.get(product.sku) ?? 0) + ingredient.quantity);
            added.push({ sku: product.sku, title: product.title, quantity: ingredient.quantity });
          }
        }
        pushBasket();
        return {
          response: { recipe, added, skipped, unavailable, without_product: ["Water"] },
        };
      }
      case "jumbo.get_restock_suggestions": {
        const added = restockSuggestions()
          .filter((product) => !quantities.has(product.sku))
          .map((product) => {
            quantities.set(product.sku, product.quantity);
            return { sku: product.sku, title: product.title, quantity: product.quantity };
          });
        pushBasket();
        return { response: { products: restockSuggestions(), added, skipped: [] } };
      }
      case "jumbo.empty_basket": {
        quantities.clear();
        const basket = buildBasket(quantities);
        subscribers.forEach((subscriber) => subscriber(basket));
        return {};
      }
      case "jumbo.add_list_to_basket": {
        const list = LISTS.find((candidate) => candidate.id === data.list_id);
        const added = (list?.skus ?? []).map((sku) => {
          quantities.set(sku, (quantities.get(sku) ?? 0) + 1);
          return { sku, title: productBySku(sku)?.title ?? null, quantity: 1 };
        });
        const basket = buildBasket(quantities);
        subscribers.forEach((subscriber) => subscriber(basket));
        return { response: { list: list?.title ?? null, added, skipped: [] } };
      }
      case "jumbo.add_missing_to_basket":
        quantities.set("DEMO1001", (quantities.get("DEMO1001") ?? 0) + 2);
        subscribers.forEach((subscriber) => subscriber(buildBasket(quantities)));
        return {
          response: {
            order_id: "9100178",
            added: [{ sku: "DEMO1001", title: "Halfvolle melk", quantity: 2 }],
          },
        };
      case "todo.add_item":
        shoppingList = [
          ...shoppingList,
          { uid: `item-${nextItem++}`, summary: String(data.item), status: "needs_action" },
        ];
        pushList();
        return {};
      case "todo.update_item":
        shoppingList = shoppingList.map((item) =>
          item.uid === data.item ? { ...item, status: data.status as TodoItem["status"] } : item,
        );
        pushList();
        return {};
      case "todo.remove_item":
        shoppingList = shoppingList.filter((item) => item.uid !== data.item);
        pushList();
        return {};
      default:
        throw new WebsocketError("not_found", "Action not found.");
    }
  };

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
      case "call_service":
        return callService(message);
      case "jumbo/price_history": {
        const product = productBySku(String(message.sku));
        if (!product?.price) {
          throw new WebsocketError("product_not_found", "Product not tracked");
        }
        const base = product.price / 100;
        const history = Array.from({ length: 30 }, (_, index) => {
          const day = new Date(Date.now() - (29 - index) * 86_400_000);
          const promo = index % 9 > 6 ? Math.round(base * 80) / 100 : null;
          const price = Math.round(base * (index < 12 ? 95 : 100)) / 100;
          return {
            date: day.toISOString().slice(0, 10),
            price,
            promo_price: promo,
            effective: promo ?? price,
          };
        });
        const effective = history.map((point) => point.effective);
        return {
          sku: product.sku,
          current: history[history.length - 1],
          lowest: Math.min(...effective),
          highest: Math.max(...effective),
          history,
        };
      }
      case "jumbo/promotions":
        return { promotions: scenario === "empty" ? [] : PROMOTIONS };
      case "jumbo/restock":
        return { products: scenario === "empty" ? [] : restockSuggestions() };
      case "jumbo/delivery_slots":
        return deliverySlots();
      case "jumbo/recipe/search": {
        const recipes = searchRecipes(String(message.query));
        return { recipes, total: recipes.length };
      }
      case "jumbo/recipe": {
        const recipe = recipeById(String(message.recipe_id), Number(message.portions ?? 4));
        if (!recipe) {
          throw new WebsocketError("recipe_not_found", "Recipe not found");
        }
        return recipe;
      }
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
    entities: {
      "todo.jumbo_shopping_list": {
        entity_id: "todo.jumbo_shopping_list",
        device_id: "demo-device",
        platform: "jumbo",
        translation_key: "shopping_list",
      },
      "sensor.jumbo_next_delivery_slot": {
        entity_id: "sensor.jumbo_next_delivery_slot",
        device_id: "demo-device",
        platform: "jumbo",
        translation_key: "next_delivery_slot",
      },
    },
    devices: { "demo-device": { id: "demo-device", config_entries: ["demo-entry"] } },
    connection: {
      sendMessagePromise: <T>(message: Message) => wait(() => handle(message) as T),
      subscribeMessage: <T>(callback: (event: T) => void, message: Message) =>
        wait((): UnsubscribeFunc => {
          if (message.type === "jumbo/orders/subscribe") {
            setTimeout(() => {
              callback({ orders: scenario === "empty" ? [] : demoOrders() } as T);
            }, 0);
            return () => undefined;
          }
          if (message.type === "todo/item/subscribe") {
            const subscriber = callback as unknown as (event: { items: TodoItem[] }) => void;
            listSubscribers.add(subscriber);
            setTimeout(() => subscriber({ items: shoppingList }), 0);
            return () => {
              listSubscribers.delete(subscriber);
            };
          }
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
