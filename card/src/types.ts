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

/** The part of the Home Assistant object the card relies on. */
export interface HomeAssistant {
  connection: HassConnection;
  language?: string;
  locale?: { language?: string };
}

export type TabId = "search" | "basket" | "earlier" | "lists";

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
