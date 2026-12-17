import { describe, expect, it } from "vitest";
import { canIncrease, decreaseQuantity, increaseQuantity } from "../src/data/quantity";

describe("quantity steps", () => {
  it("steps by one without a spec", () => {
    expect(increaseQuantity(0, null)).toBe(1);
    expect(increaseQuantity(1, null)).toBe(2);
    expect(decreaseQuantity(2, null)).toBe(1);
    expect(decreaseQuantity(1, null)).toBe(0);
  });

  it("starts at the default and removes below the minimum", () => {
    const spec = { min: 3, max: 20, step: 1, default: 5 };
    expect(increaseQuantity(0, spec)).toBe(5);
    expect(decreaseQuantity(4, spec)).toBe(3);
    expect(decreaseQuantity(3, spec)).toBe(0);
  });

  it("never starts below the minimum", () => {
    expect(increaseQuantity(0, { min: 2, max: null, step: 2, default: 1 })).toBe(2);
  });

  it("stops at the maximum", () => {
    const spec = { min: 1, max: 4, step: 1, default: 1 };
    expect(increaseQuantity(4, spec)).toBe(4);
    expect(canIncrease(4, spec)).toBe(false);
    expect(canIncrease(3, spec)).toBe(true);
  });

  it("handles fractional steps without rounding noise", () => {
    const spec = { min: 0.1, max: 2, step: 0.1, default: 0.1 };
    expect(increaseQuantity(0.2, spec)).toBe(0.3);
    expect(decreaseQuantity(0.3, spec)).toBe(0.2);
    expect(decreaseQuantity(0.1, spec)).toBe(0);
  });

  it("ignores zero or missing spec values", () => {
    const spec = { min: 0, max: 0, step: 0, default: null };
    expect(increaseQuantity(0, spec)).toBe(1);
    expect(increaseQuantity(5, spec)).toBe(6);
  });
});
