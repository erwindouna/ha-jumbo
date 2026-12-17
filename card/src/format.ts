const formatters = new Map<string, Intl.NumberFormat>();

function currencyFormatter(language: string, currency: string): Intl.NumberFormat {
  const key = `${language}|${currency}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    try {
      formatter = new Intl.NumberFormat(language, { style: "currency", currency });
    } catch {
      formatter = new Intl.NumberFormat("en", { style: "currency", currency: "EUR" });
    }
    formatters.set(key, formatter);
  }
  return formatter;
}

export function formatEuros(amount: number, language: string, currency = "EUR"): string {
  return currencyFormatter(language, currency).format(amount);
}

export function formatCents(cents: number, language: string): string {
  return formatEuros(cents / 100, language);
}

/** Parse a decimal string in euros; undefined when it is missing or not a number. */
export function parseMoney(value: string | null | undefined): number | undefined {
  if (value === null || value === undefined || value.trim() === "") {
    return undefined;
  }
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : undefined;
}

export function formatQuantity(quantity: number, language: string): string {
  try {
    return new Intl.NumberFormat(language, { maximumFractionDigits: 3 }).format(quantity);
  } catch {
    return String(quantity);
  }
}
