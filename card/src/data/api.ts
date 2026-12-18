import type {
  AddListResult,
  AddMissingResult,
  AddRecipeResult,
  AddRestockResult,
  Basket,
  ConfigEntry,
  DeliverySlots,
  HomeAssistant,
  Orders,
  PriceHistory,
  Product,
  ProductDetail,
  ProductListPage,
  ProductListSummary,
  ProductPage,
  Promotion,
  Recipe,
  RecipePage,
  RestockSuggestion,
  TodoItem,
  UnsubscribeFunc,
} from "../types";

export const DOMAIN = "jumbo";
export const PAGE_SIZE = 24;

export type ErrorKind =
  | "not_set_up"
  | "not_loaded"
  | "multiple_entries"
  | "not_found"
  | "auth_failed"
  | "unavailable"
  | "invalid"
  | "product_not_found"
  | "action_failed"
  | "unknown";

export class JumboError extends Error {
  constructor(
    public readonly kind: ErrorKind,
    public readonly detail?: string,
  ) {
    super(detail ?? kind);
    this.name = "JumboError";
  }
}

const CODE_TO_KIND: Record<string, ErrorKind> = {
  not_found: "not_found",
  auth_failed: "auth_failed",
  unavailable: "unavailable",
  invalid: "invalid",
  product_not_found: "product_not_found",
  // Actions answer with a message Home Assistant already translated.
  service_validation_error: "action_failed",
  home_assistant_error: "action_failed",
  // Home Assistant answers this when the integration has not registered its commands.
  unknown_command: "not_set_up",
};

export function toJumboError(err: unknown): JumboError {
  if (err instanceof JumboError) {
    return err;
  }
  if (typeof err === "object" && err !== null) {
    const { code, message } = err as { code?: unknown; message?: unknown };
    const detail = typeof message === "string" ? message : undefined;
    if (typeof code === "string") {
      return new JumboError(CODE_TO_KIND[code] ?? "unknown", detail);
    }
    return new JumboError("unknown", detail);
  }
  return new JumboError("unknown", typeof err === "string" ? err : undefined);
}

/** Return the Jumbo config entries. */
export async function getEntries(hass: HomeAssistant): Promise<ConfigEntry[]> {
  try {
    return await hass.connection.sendMessagePromise<ConfigEntry[]>({
      type: "config_entries/get",
      domain: DOMAIN,
    });
  } catch (err) {
    throw toJumboError(err);
  }
}

/** Find the config entry to use when the card config does not name one. */
export async function resolveEntryId(hass: HomeAssistant): Promise<string> {
  const [first, ...others] = await getEntries(hass);
  if (first === undefined) {
    throw new JumboError("not_set_up");
  }
  if (others.length > 0) {
    throw new JumboError("multiple_entries");
  }
  if (first.state !== "loaded") {
    throw new JumboError("not_loaded");
  }
  return first.entry_id;
}

export class JumboApi {
  constructor(
    private readonly getHass: () => HomeAssistant,
    public readonly entryId: string,
  ) {}

  search(query: string, offset = 0, limit = PAGE_SIZE): Promise<ProductPage> {
    return this.send<ProductPage>("jumbo/search", { query, offset, limit });
  }

  async suggestions(query: string): Promise<string[]> {
    const result = await this.send<{ suggestions: string[] }>("jumbo/suggestions", { query });
    return result.suggestions;
  }

  product(sku: string): Promise<ProductDetail> {
    return this.send<ProductDetail>("jumbo/product", { sku });
  }

  setQuantity(sku: string, quantity: number): Promise<Basket> {
    return this.send<Basket>("jumbo/basket/set_quantity", { sku, quantity });
  }

  earlierBought(offset = 0, limit = PAGE_SIZE): Promise<ProductPage> {
    return this.send<ProductPage>("jumbo/earlier_bought", { offset, limit });
  }

  async lists(): Promise<ProductListSummary[]> {
    const result = await this.send<{ lists: ProductListSummary[] }>("jumbo/lists", {});
    return result.lists;
  }

  list(listId: string, offset = 0, limit = PAGE_SIZE): Promise<ProductListPage> {
    return this.send<ProductListPage>("jumbo/list", { list_id: listId, offset, limit });
  }

  /** Add all products of a list through the jumbo.add_list_to_basket action. */
  addListToBasket(listId: string): Promise<AddListResult> {
    return this.action<AddListResult>("add_list_to_basket", { list_id: listId });
  }

  /** Remove everything from the basket through the jumbo.empty_basket action. */
  async emptyBasket(): Promise<void> {
    await this.callService(DOMAIN, "empty_basket", { config_entry_id: this.entryId });
  }

  priceHistory(sku: string, days = 90): Promise<PriceHistory> {
    return this.send<PriceHistory>("jumbo/price_history", { sku, days });
  }

  async promotions(): Promise<Promotion[]> {
    const result = await this.send<{ promotions: Promotion[] }>("jumbo/promotions", {});
    return result.promotions;
  }

  subscribeOrders(callback: (orders: Orders) => void): Promise<UnsubscribeFunc> {
    return this.subscribe(callback, { type: "jumbo/orders/subscribe", entry_id: this.entryId });
  }

  /** Return the to-do entity of the in-store shopping list of this entry, if it is enabled. */
  shoppingListEntityId(): string | undefined {
    return this.entityId("shopping_list");
  }

  /** Whether the delivery slot sensors of this entry exist, which the options turn on. */
  hasDeliverySlots(): boolean {
    return this.entityId("next_delivery_slot") !== undefined;
  }

  deliverySlots(): Promise<DeliverySlots> {
    return this.send<DeliverySlots>("jumbo/delivery_slots", {});
  }

  async restock(): Promise<RestockSuggestion[]> {
    const result = await this.send<{ products: RestockSuggestion[] }>("jumbo/restock", {});
    return result.products;
  }

  /** Add the products that run out soon and are not in the basket yet. */
  addRestockToBasket(): Promise<AddRestockResult> {
    return this.action<AddRestockResult>("get_restock_suggestions", { add_to_basket: true });
  }

  async alternatives(sku: string): Promise<Product[]> {
    const result = await this.action<{ alternatives: Product[] }>("get_alternatives", { sku });
    return result.alternatives;
  }

  /** Replace a product in the basket by another, with the same quantity. */
  async swapProduct(sku: string, newSku: string): Promise<void> {
    await this.action("swap_product", { sku, new_sku: newSku });
  }

  searchRecipes(query: string, offset = 0, limit = PAGE_SIZE): Promise<RecipePage> {
    return this.send<RecipePage>("jumbo/recipe/search", { query, offset, limit });
  }

  recipe(recipeId: string, portions?: number): Promise<Recipe> {
    return this.send<Recipe>("jumbo/recipe", {
      recipe_id: recipeId,
      ...(portions === undefined ? {} : { portions }),
    });
  }

  addRecipeToBasket(
    recipeId: string,
    portions: number,
    onlyMissing: boolean,
  ): Promise<AddRecipeResult> {
    return this.action<AddRecipeResult>("add_recipe_to_basket", {
      recipe_id: recipeId,
      portions,
      only_missing: onlyMissing,
    });
  }

  subscribeTodoItems(
    entityId: string,
    callback: (items: TodoItem[]) => void,
  ): Promise<UnsubscribeFunc> {
    return this.subscribe<{ items: TodoItem[] }>((event) => callback(event.items), {
      type: "todo/item/subscribe",
      entity_id: entityId,
    });
  }

  async addTodoItem(entityId: string, item: string): Promise<void> {
    await this.callService("todo", "add_item", { item }, entityId);
  }

  async setTodoItemDone(entityId: string, uid: string, done: boolean): Promise<void> {
    await this.callService(
      "todo",
      "update_item",
      { item: uid, status: done ? "completed" : "needs_action" },
      entityId,
    );
  }

  async removeTodoItem(entityId: string, uid: string): Promise<void> {
    await this.callService("todo", "remove_item", { item: uid }, entityId);
  }

  /** Add what the last order missed through the jumbo.add_missing_to_basket action. */
  addMissingToBasket(): Promise<AddMissingResult> {
    return this.action<AddMissingResult>("add_missing_to_basket", { include_substituted: false });
  }

  async subscribeBasket(callback: (basket: Basket) => void): Promise<UnsubscribeFunc> {
    try {
      // The basket store subscribes again itself when the connection is back.
      return await this.getHass().connection.subscribeMessage<Basket>(
        callback,
        { type: "jumbo/basket/subscribe", entry_id: this.entryId },
        { resubscribe: false },
      );
    } catch (err) {
      throw toJumboError(err);
    }
  }

  /** Call back each time the websocket connection is established again. */
  onConnectionReady(callback: () => void): () => void {
    const connection = this.getHass().connection;
    connection.addEventListener("ready", callback);
    return () => connection.removeEventListener("ready", callback);
  }

  private entityId(translationKey: string): string | undefined {
    const { entities = {}, devices = {} } = this.getHass();
    return Object.values(entities).find(
      (entity) =>
        entity.platform === DOMAIN &&
        entity.translation_key === translationKey &&
        !!entity.device_id &&
        devices[entity.device_id]?.config_entries.includes(this.entryId),
    )?.entity_id;
  }

  /** Call a Jumbo action of this entry and return its response. */
  private async action<T>(service: string, data: Record<string, unknown>): Promise<T> {
    const result = await this.request<{ response: T }>({
      type: "call_service",
      domain: DOMAIN,
      service,
      service_data: { config_entry_id: this.entryId, ...data },
      return_response: true,
    });
    return result.response;
  }

  private async subscribe<T>(
    callback: (event: T) => void,
    message: { type: string; [key: string]: unknown },
  ): Promise<UnsubscribeFunc> {
    try {
      return await this.getHass().connection.subscribeMessage<T>(callback, message);
    } catch (err) {
      throw toJumboError(err);
    }
  }

  private async callService(
    domain: string,
    service: string,
    data: Record<string, unknown>,
    entityId?: string,
  ): Promise<void> {
    await this.request({
      type: "call_service",
      domain,
      service,
      service_data: data,
      ...(entityId ? { target: { entity_id: entityId } } : {}),
    });
  }

  private send<T>(type: string, payload: Record<string, unknown>): Promise<T> {
    return this.request<T>({ type, entry_id: this.entryId, ...payload });
  }

  private async request<T>(message: { type: string; [key: string]: unknown }): Promise<T> {
    try {
      return await this.getHass().connection.sendMessagePromise<T>(message);
    } catch (err) {
      throw toJumboError(err);
    }
  }
}
