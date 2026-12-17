import type { OpenProductDetail, Product } from "../types";

/** Ask the card to show the details of a product; the card gives the focus back to the clicked element. */
export function openProduct(event: Event, sku: string, product: Product | null): void {
  event.currentTarget?.dispatchEvent(
    new CustomEvent<OpenProductDetail>("jumbo-open-product", {
      detail: { sku, product },
      bubbles: true,
      composed: true,
    }),
  );
}
