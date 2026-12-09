export interface CurrencyOption {
  code: string;
  label: string;
}

const POPULAR_CODES = [
  "USD",
  "INR",
  "EUR",
  "GBP",
  "AED",
  "SGD",
  "AUD",
  "CAD",
  "JPY",
  "CHF",
];

function getCurrencySymbol(code: string): string {
  try {
    const parts = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      currencyDisplay: "narrowSymbol",
    }).formatToParts(0);
    return parts.find((p) => p.type === "currency")?.value || code;
  } catch {
    return code;
  }
}

function buildSupportedCurrencies(): CurrencyOption[] {
  const allCodes: string[] =
    typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("currency")
      : POPULAR_CODES;

  const displayNames =
    typeof Intl.DisplayNames === "function"
      ? new Intl.DisplayNames(["en"], { type: "currency" })
      : null;

  const popularSet = new Set(POPULAR_CODES);
  const orderedCodes = [
    ...POPULAR_CODES.filter((c) => allCodes.includes(c)),
    ...allCodes.filter((c) => !popularSet.has(c)).sort(),
  ];

  return orderedCodes.map((code) => {
    const symbol = getCurrencySymbol(code);
    const name = displayNames?.of(code);
    const symbolPart = symbol && symbol !== code ? ` (${symbol})` : "";
    const namePart = name && name !== code ? ` — ${name}` : "";
    return {
      code,
      label: `${code}${symbolPart}${namePart}`,
    };
  });
}

export const SUPPORTED_CURRENCIES: CurrencyOption[] =
  buildSupportedCurrencies();

export function formatPrice(amount: number, currency = "USD"): string {
  const code = (currency || "USD").toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `$${amount.toLocaleString()}`;
  }
}
