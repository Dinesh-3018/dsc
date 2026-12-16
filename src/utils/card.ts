import type { CardType } from "@/types/payment"

export const CARD_LABELS: Record<CardType, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
}

const MASTERCARD = /^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "")
}

export function detectCardType(digits: string): CardType | null {
  if (digits.startsWith("4")) return "visa"
  if (/^3[47]/.test(digits)) return "amex"
  if (MASTERCARD.test(digits)) return "mastercard"
  return null
}

export function cardNumberLength(type: CardType | null): number {
  return type === "amex" ? 15 : 16
}

export function cvvLength(type: CardType | null): number {
  return type === "amex" ? 4 : 3
}

/** Groups of four, except Amex, which is printed 4-6-5 on the real card. */
export function cardNumberGroups(type: CardType | null): number[] {
  return type === "amex" ? [4, 6, 5] : [4, 4, 4, 4]
}

export function formatCardNumber(digits: string): string {
  const parts: string[] = []
  let start = 0
  for (const size of cardNumberGroups(detectCardType(digits))) {
    if (start >= digits.length) break
    parts.push(digits.slice(start, start + size))
    start += size
  }
  return parts.join(" ")
}

/** The checksum every real card number satisfies. Catches most typing slips. */
export function passesLuhn(digits: string): boolean {
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let digit = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
  }
  return digits.length > 0 && sum % 10 === 0
}

export function formatExpiry(digits: string): string {
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

/** Turns typed, pasted or autofilled text into up to four digits, MMYY. */
export function parseExpiry(text: string, deleting = false): string {
  const digits = digitsOnly(text)
  if (digits.length >= 6) return digits.slice(0, 2) + digits.slice(4, 6)
  if (!deleting) {
    if (/^\s*\d\s*\//.test(text)) return `0${digits}`.slice(0, 4)
    if (digits.length === 1 && Number(digits) > 1) return `0${digits}`
  }
  return digits.slice(0, 4)
}
