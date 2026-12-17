import type {
  AddListResult,
  Basket,
  ConfigEntry,
  HomeAssistant,
  ProductDetail,
  ProductListPage,
  ProductListSummary,
  ProductPage,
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

/** Find the config entry to use when the card config does not name one. */
export async function resolveEntryId(hass: HomeAssistant): Promise<string> {
  let entries: ConfigEntry[];
  try {
    entries = await hass.connection.sendMessagePromise<ConfigEntry[]>({
      type: "config_entries/get",
      domain: DOMAIN,
    });
  } catch (err) {
    throw toJumboError(err);
  }
  const [first, ...others] = entries;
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
  async addListToBasket(listId: string): Promise<AddListResult> {
    const result = await this.request<{ response: AddListResult }>({
      type: "call_service",
      domain: DOMAIN,
      service: "add_list_to_basket",
      service_data: { config_entry_id: this.entryId, list_id: listId },
      return_response: true,
    });
    return result.response;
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
