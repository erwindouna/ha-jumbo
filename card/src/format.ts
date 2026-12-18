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

const dateFormatters = new Map<string, Intl.DateTimeFormat>();

function dateFormatter(language: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${language}|${JSON.stringify(options)}`;
  let formatter = dateFormatters.get(key);
  if (!formatter) {
    try {
      formatter = new Intl.DateTimeFormat(language, options);
    } catch {
      formatter = new Intl.DateTimeFormat("en", options);
    }
    dateFormatters.set(key, formatter);
  }
  return formatter;
}

/** Parse an ISO 8601 time; undefined when it is missing or not a time. */
export function parseTime(value: string | null | undefined): Date | undefined {
  if (!value) {
    return undefined;
  }
  const time = new Date(value);
  return Number.isNaN(time.getTime()) ? undefined : time;
}

const DAY: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const TIME: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" };

export function formatDay(time: Date, language: string): string {
  return dateFormatter(language, DAY).format(time);
}

export function formatTime(time: Date, language: string): string {
  return dateFormatter(language, TIME).format(time);
}

export function formatDayTime(time: Date, language: string): string {
  return `${formatDay(time, language)} ${formatTime(time, language)}`;
}

/** "Fri 20 Dec, 18:00 – 19:00" for a slot within a day. */
export function formatSlot(start: Date, end: Date | undefined, language: string): string {
  const from = `${formatDay(start, language)}, ${formatTime(start, language)}`;
  return end ? `${from} – ${formatTime(end, language)}` : from;
}
