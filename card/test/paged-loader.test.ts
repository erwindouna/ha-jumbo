import { describe, expect, it, vi } from "vitest";
import { PagedLoader } from "../src/data/paged-loader";
import type { ProductPage } from "../src/types";
import { deferred, product, wsError } from "./helpers";

const page = (skus: string[], total: number): ProductPage => ({
  products: skus.map((sku) => product(sku)),
  total,
});

describe("PagedLoader", () => {
  it("loads the first page and more pages", async () => {
    const onChange = vi.fn();
    const fetchPage = vi
      .fn<(offset: number, limit: number) => Promise<ProductPage>>()
      .mockResolvedValueOnce(page(["A", "B"], 3))
      .mockResolvedValueOnce(page(["C"], 3));
    const loader = new PagedLoader(onChange, 2);

    const loading = loader.load(fetchPage);
    expect(loader.state.loading).toBe(true);
    await loading;
    expect(loader.state).toMatchObject({ loading: false, loaded: true, total: 3, hasMore: true });

    await loader.loadMore();
    expect(fetchPage).toHaveBeenLastCalledWith(2, 2);
    expect(loader.state.products.map((p) => p.sku)).toEqual(["A", "B", "C"]);
    expect(loader.state.hasMore).toBe(false);
    expect(onChange).toHaveBeenCalled();

    await loader.loadMore();
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it("skips products it already has and stops on an empty page", async () => {
    const fetchPage = vi
      .fn<(offset: number, limit: number) => Promise<ProductPage>>()
      .mockResolvedValueOnce(page(["A", "B"], 10))
      .mockResolvedValueOnce(page(["B", "C"], 10))
      .mockResolvedValueOnce(page([], 10));
    const loader = new PagedLoader(() => undefined, 2);
    await loader.load(fetchPage);
    await loader.loadMore();
    expect(loader.state.products.map((p) => p.sku)).toEqual(["A", "B", "C"]);
    await loader.loadMore();
    expect(loader.state.hasMore).toBe(false);
  });

  it("ignores the answer of a superseded load", async () => {
    const first = deferred<ProductPage>();
    const loader = new PagedLoader(() => undefined);
    const stale = loader.load(() => first.promise);
    await loader.load(() => Promise.resolve(page(["NEW"], 1)));
    first.resolve(page(["OLD"], 1));
    await stale;
    expect(loader.state.products.map((p) => p.sku)).toEqual(["NEW"]);
  });

  it("reports errors and can reload", async () => {
    const fetchPage = vi
      .fn<(offset: number, limit: number) => Promise<ProductPage>>()
      .mockRejectedValueOnce(wsError("unavailable"))
      .mockResolvedValueOnce(page(["A"], 1));
    const loader = new PagedLoader(() => undefined);
    await loader.load(fetchPage);
    expect(loader.state.error?.kind).toBe("unavailable");
    expect(loader.state.loaded).toBe(false);
    await loader.reload();
    expect(loader.state.error).toBeUndefined();
    expect(loader.state.products).toHaveLength(1);
  });

  it("keeps the products when loading more fails", async () => {
    const fetchPage = vi
      .fn<(offset: number, limit: number) => Promise<ProductPage>>()
      .mockResolvedValueOnce(page(["A"], 2))
      .mockRejectedValueOnce(wsError("unavailable"));
    const loader = new PagedLoader(() => undefined, 1);
    await loader.load(fetchPage);
    await loader.loadMore();
    expect(loader.state.products).toHaveLength(1);
    expect(loader.state.error?.kind).toBe("unavailable");
    expect(loader.state.hasMore).toBe(true);
  });

  it("resets to empty", async () => {
    const loader = new PagedLoader(() => undefined);
    await loader.load(() => Promise.resolve(page(["A"], 1)));
    loader.reset();
    expect(loader.state).toMatchObject({ products: [], loaded: false, hasMore: false });
  });
});
