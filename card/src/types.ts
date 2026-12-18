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
  /** The root category of the catalog, for example "Zuivel, boter en eieren". */
  department?: string | null;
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
  /** The Jumbo shopping list puts the department of a product here. */
  description?: string | null;
}

/** A recipe the way a recipe search lists it. */
export interface RecipeSummary {
  id: string;
  title: string;
  url: string | null;
  image: string | null;
  /** Minutes. */
  cooking_time: number | null;
  persons: number | null;
}

export interface RecipePage {
  recipes: RecipeSummary[];
  total: number;
}

export interface RecipeIngredient {
  name: string;
  /** What the recipe needs, for example "200 g". */
  amount: string | null;
  /** How many of the product go in the basket. */
  quantity: number;
  product: Product | null;
}

export interface Recipe extends RecipeSummary {
  description: string | null;
  ingredients: RecipeIngredient[];
  instructions: string[];
}

/** The response of the jumbo.add_recipe_to_basket action. */
export interface AddRecipeResult {
  recipe: RecipeSummary;
  added: (ListProduct & { quantity: number })[];
  skipped: ListProduct[];
  unavailable: ListProduct[];
  without_product: string[];
}

/** A product that is expected to run out, from jumbo/restock. */
export interface RestockSuggestion {
  sku: string;
  title: string;
  image: string | null;
  last_bought: string;
  /** The date it is expected to run out. */
  expected: string;
  interval_days: number;
  purchases: number;
  quantity: number;
  confidence: string;
  in_basket: boolean;
}

/** The response of jumbo.get_restock_suggestions with add_to_basket. */
export interface AddRestockResult {
  added: (ListProduct & { quantity: number })[];
  skipped: ListProduct[];
}

/** Times are ISO 8601 strings, the price in euros. */
export interface DeliverySlot {
  start: string;
  end: string | null;
  cutoff: string | null;
  price: number | null;
  available: boolean;
  tags: string[];
}

export interface DeliverySlots {
  slots: DeliverySlot[];
  next_available: DeliverySlot | null;
  cheapest: DeliverySlot | null;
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

export type PanelTabId =
  "shop" | "earlier" | "basket" | "orders" | "lists" | "recipes" | "promotions";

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
