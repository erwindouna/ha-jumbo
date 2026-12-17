import type { QuantitySpec } from "../types";

const positive = (value: number | null | undefined): number | undefined =>
  typeof value === "number" && value > 0 ? value : undefined;

// Weighted products can have fractional steps.
const tidy = (value: number): number => Math.round(value * 1000) / 1000;

export function quantityStep(spec: QuantitySpec | null | undefined): number {
  return positive(spec?.step) ?? 1;
}

/** The quantity one press on plus leads to. */
export function increaseQuantity(current: number, spec: QuantitySpec | null | undefined): number {
  const step = quantityStep(spec);
  const min = positive(spec?.min) ?? step;
  const max = positive(spec?.max) ?? Number.POSITIVE_INFINITY;
  const next = current <= 0 ? Math.max(positive(spec?.default) ?? min, min) : current + step;
  return tidy(Math.max(Math.min(next, max), current));
}

/** The quantity one press on minus leads to; below the minimum the product is removed. */
export function decreaseQuantity(current: number, spec: QuantitySpec | null | undefined): number {
  const step = quantityStep(spec);
  const min = positive(spec?.min) ?? step;
  const next = tidy(current - step);
  return next < min ? 0 : next;
}

export function canIncrease(current: number, spec: QuantitySpec | null | undefined): boolean {
  return increaseQuantity(current, spec) > current;
}
