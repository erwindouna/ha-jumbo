import type { Product, ProductPage } from "../types";
import { type JumboError, PAGE_SIZE, toJumboError } from "./api";

export interface PagedState {
  products: Product[];
  total: number;
  /** Loading the first page. */
  loading: boolean;
  loadingMore: boolean;
  loaded: boolean;
  error: JumboError | undefined;
  hasMore: boolean;
}

export type FetchPage = (offset: number, limit: number) => Promise<ProductPage>;

const EMPTY: PagedState = {
  products: [],
  total: 0,
  loading: false,
  loadingMore: false,
  loaded: false,
  error: undefined,
  hasMore: false,
};

/** Loads products page by page and ignores answers of requests that were superseded. */
export class PagedLoader {
  state: PagedState = EMPTY;
  private fetchPage: FetchPage | undefined;
  private token = 0;

  constructor(
    private readonly onChange: () => void,
    private readonly pageSize = PAGE_SIZE,
  ) {}

  reset(): void {
    this.token++;
    this.fetchPage = undefined;
    this.update(EMPTY);
  }

  async load(fetchPage: FetchPage): Promise<void> {
    this.fetchPage = fetchPage;
    const token = ++this.token;
    this.update({ ...EMPTY, loading: true });
    try {
      const page = await fetchPage(0, this.pageSize);
      if (token === this.token) {
        this.update({ ...EMPTY, loaded: true, ...this.merge([], page) });
      }
    } catch (err) {
      if (token === this.token) {
        this.update({ ...EMPTY, error: toJumboError(err) });
      }
    }
  }

  async reload(): Promise<void> {
    if (this.fetchPage) {
      await this.load(this.fetchPage);
    }
  }

  async loadMore(): Promise<void> {
    const { state, fetchPage } = this;
    if (!fetchPage || !state.hasMore || state.loading || state.loadingMore) {
      return;
    }
    const token = this.token;
    this.update({ ...state, loadingMore: true, error: undefined });
    try {
      const page = await fetchPage(state.products.length, this.pageSize);
      if (token === this.token) {
        this.update({ ...state, loadingMore: false, ...this.merge(state.products, page) });
      }
    } catch (err) {
      if (token === this.token) {
        this.update({ ...state, loadingMore: false, error: toJumboError(err) });
      }
    }
  }

  private merge(
    current: Product[],
    page: ProductPage,
  ): Pick<PagedState, "products" | "total" | "hasMore"> {
    const seen = new Set(current.map((product) => product.sku));
    const fresh = page.products.filter((product) => !seen.has(product.sku));
    const products = [...current, ...fresh];
    return {
      products,
      total: page.total,
      // An empty page ends paging even when the reported total is higher.
      hasMore: page.products.length > 0 && current.length + page.products.length < page.total,
    };
  }

  private update(state: PagedState): void {
    this.state = state;
    this.onChange();
  }
}
