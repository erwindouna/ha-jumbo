import { describe, expect, it } from "vitest";
import { formatCents, formatEuros, formatQuantity, parseMoney } from "../src/format";
import { createLocalize, hassLanguage, translations } from "../src/i18n";

const plain = (text: string): string => text.replace(/\s/g, " ");

describe("format", () => {
  it("formats cents as euros in the locale", () => {
    expect(plain(formatCents(119, "nl"))).toBe("€ 1,19");
    expect(formatCents(119, "en")).toBe("€1.19");
    expect(plain(formatEuros(-3.7, "nl"))).toBe("€ -3,70");
  });

  it("falls back for an unknown locale or currency", () => {
    expect(formatEuros(1, "not a locale", "nope")).toContain("1.00");
  });

  it("parses decimal strings", () => {
    expect(parseMoney("4.85")).toBe(4.85);
    expect(parseMoney(null)).toBeUndefined();
    expect(parseMoney("")).toBeUndefined();
    expect(parseMoney("abc")).toBeUndefined();
  });

  it("formats quantities", () => {
    expect(formatQuantity(2, "nl")).toBe("2");
    expect(formatQuantity(0.5, "nl")).toBe("0,5");
  });
});

describe("i18n", () => {
  it("has the same keys in every language", () => {
    expect(Object.keys(translations.nl).sort()).toEqual(Object.keys(translations.en).sort());
  });

  it("keeps the placeholders in the Dutch texts", () => {
    const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const [key, text] of Object.entries(translations.en)) {
      expect(placeholders(translations.nl[key as keyof typeof translations.nl]), key).toEqual(
        placeholders(text),
      );
    }
  });

  it("picks the language and fills in values", () => {
    expect(createLocalize("nl-NL")("tab.basket")).toBe("Mandje");
    expect(createLocalize("de")("tab.basket")).toBe("Basket");
    expect(createLocalize("en")("search.results", { count: 3 })).toBe("3 results");
  });

  it("prefers the locale language of hass", () => {
    const connection = {} as never;
    expect(hassLanguage({ connection, language: "en", locale: { language: "nl" } })).toBe("nl");
    expect(hassLanguage({ connection, language: "nl" })).toBe("nl");
    expect(hassLanguage(undefined)).toBe("en");
  });
});
