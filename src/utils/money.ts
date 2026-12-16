import type { Currency } from "@/types/payment"

export const CURRENCIES: Record<
  Currency,
  { symbol: string; name: string; locale: string }
> = {
  INR: { symbol: "₹", name: "Indian rupee", locale: "en-IN" },
  USD: { symbol: "$", name: "US dollar", locale: "en-US" },
}

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && value in CURRENCIES
}

export function formatMoney(minorUnits: number, currency: Currency): string {
  return new Intl.NumberFormat(CURRENCIES[currency].locale, {
    style: "currency",
    currency,
  }).format(minorUnits / 100)
}

/** Keeps digits and one decimal point with at most two decimals. */
export function cleanAmount(text: string): string {
  const [whole = "", ...rest] = text.replace(/[^\d.]/g, "").split(".")
  const trimmed = whole.replace(/^0+(?=\d)/, "").slice(0, 9)
  if (rest.length === 0) return trimmed
  return `${trimmed || "0"}.${rest.join("").slice(0, 2)}`
}

/** Adds thousands separators while typing: 1,00,000 or 100,000. */
export function groupAmount(amount: string, currency: Currency): string {
  if (!amount) return ""
  const [whole, decimals] = amount.split(".")
  const grouped = Number(whole).toLocaleString(CURRENCIES[currency].locale)
  return decimals === undefined ? grouped : `${grouped}.${decimals}`
}

/** The reverse of toMinorUnits, for putting an amount back in the field. */
export function fromMinorUnits(minorUnits: number): string {
  return (minorUnits / 100).toFixed(2)
}

/** Works on the text, not on floats, so 19.99 is always exactly 1999. */
export function toMinorUnits(amount: string): number {
  const [whole, decimals = ""] = amount.split(".")
  return Number(whole || 0) * 100 + Number(decimals.padEnd(2, "0"))
}
