export interface UnitPrice {
  price: number | null;
  unit: string | null;
}

export interface QuantitySpec {
  min: number | null;
  max: number | null;
  step: number | null;
  default: number | null;
}

/** Prices are integer cents. */
export interface Product {
  sku: string;
  title: string;
  subtitle: string | null;
  brand: string | null;
  image: string | null;
  link: string | null;
  price: number | null;
  promo_price: number | null;
  unit_price: UnitPrice | null;
  available: boolean | null;
  quantity: QuantitySpec | null;
}

export interface Allergens {
  contains: string[];
  may_contain: string[];
}

/** A product with the details Jumbo shows on its product page. */
export interface ProductDetail extends Product {
  ean: string | null;
  description: string | null;
  ingredients: string[];
  allergens: Allergens;
  nutri_score: string | null;
  storage: string | null;
  preparation: string | null;
  origin: string | null;
  safety_warning: string | null;
}

export interface BasketLine {
  id: string;
  sku: string;
  quantity: number;
  product: Product | null;
}

export interface MinimumOrderValue {
  reached: boolean | null;
  amount: string | null;
}

/** Money amounts are decimal strings in euros. */
export interface Basket {
  lines: BasketLine[];
  line_count: number;
  total: string | null;
  item_total: string | null;
  discount: string | null;
  currency: string | null;
  minimum_order: {
    home_delivery: MinimumOrderValue | null;
    collection: MinimumOrderValue | null;
  } | null;
}

export interface ProductPage {
  products: Product[];
  total: number;
}

export interface ProductListPage extends ProductPage {
  title: string | null;
}

export interface ProductListSummary {
  id: string;
  title: string;
  product_count: number | null;
}

export interface ListProduct {
  sku: string;
  title: string | null;
}

/** The response of the jumbo.add_list_to_basket action. */
export interface AddListResult {
  list: string | null;
  added: (ListProduct & { quantity: number })[];
  skipped: ListProduct[];
}

export type OrderStage =
  | "open"
  | "processing"
  | "out_for_delivery"
  | "ready_for_collection"
  | "delivered"
  | "collected"
  | "cancelled"
  | "not_delivered"
  | "not_collected";

export interface OrderEta {
  state: string | null;
  stops_ahead: number | null;
  start: string | null;
  end: string | null;
}

export interface OrderedProduct {
  sku: string;
  title: string | null;
  quantity: number;
  unit: string | null;
}

/** What of the last delivered order was missing or replaced. */
export interface OrderMissing {
  missing_products: OrderedProduct[];
  substituted_products: (OrderedProduct & { substituted_by: OrderedProduct[] })[];
}

/** Times are ISO 8601 strings, the total a decimal string in euros. */
export interface Order {
  id: string;
  status: string | null;
  stage: OrderStage | null;
  delivery_type: "home_delivery" | "collection" | "unknown" | null;
  start: string | null;
  end: string | null;
  cutoff: string | null;
  delivery_date: string | null;
  total: string | null;
  currency: string | null;
  eta: OrderEta | null;
  missing: OrderMissing | null;
}

/** The response of the jumbo.add_missing_to_basket action. */
export interface AddMissingResult {
  order_id: string;
  added: (ListProduct & { quantity: number })[];
}

export interface Orders {
  orders: Order[];
}

export interface Promotion {
  id: string;
  title: string | null;
  description: string | null;
  start: string | null;
  end: string | null;
}

/** An item of a to-do list entity, as todo/item/subscribe sends it. */
export interface TodoItem {
  uid: string;
  summary: string;
  status: "needs_action" | "completed";
}

/** A price of a day, in euros. */
export interface PricePoint {
  date: string;
  price: number;
  promo_price: number | null;
  effective: number;
}

/** The answer of jumbo/price_history for one product; amounts in euros. */
export interface PriceHistory {
  sku: string;
  current: PricePoint | null;
  lowest: number | null;
  highest: number | null;
  history: PricePoint[];
}

export interface ConfigEntry {
  entry_id: string;
  domain: string;
  title: string;
  state: string;
}

export interface JumboCardConfig {
  type: string;
  entry_id?: string;
}

export type UnsubscribeFunc = () => void | Promise<void>;

export interface HassConnection {
  sendMessagePromise<T>(message: { type: string; [key: string]: unknown }): Promise<T>;
  subscribeMessage<T>(
    callback: (event: T) => void,
    message: { type: string; [key: string]: unknown },
    options?: { resubscribe?: boolean },
  ): Promise<UnsubscribeFunc>;
  addEventListener(type: "ready", listener: () => void): void;
  removeEventListener(type: "ready", listener: () => void): void;
}

export interface EntityRegistryEntry {
  entity_id: string;
  device_id?: string | null;
  platform?: string;
  translation_key?: string | null;
}

export interface DeviceRegistryEntry {
  id: string;
  config_entries: string[];
}

/** The part of the Home Assistant object the card and the panel rely on. */
export interface HomeAssistant {
  connection: HassConnection;
  language?: string;
  locale?: { language?: string };
  entities?: Record<string, EntityRegistryEntry>;
  devices?: Record<string, DeviceRegistryEntry>;
}

export type TabId = "search" | "basket" | "earlier" | "lists";

export type PanelTabId = "shop" | "earlier" | "basket" | "orders" | "lists" | "promotions";

/** The route Home Assistant gives a panel: prefix "/jumbo", path for example "/basket". */
export interface PanelRoute {
  prefix: string;
  path: string;
}

export interface SetQuantityDetail {
  sku: string;
  quantity: number;
}

export interface OpenProductDetail {
  sku: string;
  /** What the opener already knows, shown while the details load. */
  product: Product | null;
}

declare global {
  interface HTMLElementEventMap {
    "jumbo-set-quantity": CustomEvent<SetQuantityDetail>;
    "jumbo-open-product": CustomEvent<OpenProductDetail>;
    "jumbo-close-product": CustomEvent<undefined>;
    "jumbo-load-more": CustomEvent<undefined>;
  }
  interface Window {
    customCards?: {
      type: string;
      name: string;
      description?: string;
      preview?: boolean;
      documentationURL?: string;
    }[];
  }
}
