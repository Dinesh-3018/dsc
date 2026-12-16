import * as z from "zod"

import type { FormErrors, FormField, PaymentFormValues } from "@/types/form"
import type { Currency } from "@/types/payment"
import {
  cardNumberLength,
  cvvLength,
  detectCardType,
  passesLuhn,
} from "@/utils/card"
import { formatMoney, toMinorUnits } from "@/utils/money"

const MAX_AMOUNT: Record<Currency, number> = {
  INR: 1_000_000_00,
  USD: 10_000_00,
}

const MAX_MONTHS_AHEAD = 20 * 12
const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u

function hasValidMonth(digits: string): boolean {
  const month = Number(digits.slice(0, 2))
  return digits.length < 2 || (month >= 1 && month <= 12)
}

/** Zero in the last month a card is valid, negative once it has expired. */
function monthsUntil(digits: string): number {
  const now = new Date()
  const month = Number(digits.slice(0, 2))
  const year = 2000 + Number(digits.slice(2))
  return (year - now.getFullYear()) * 12 + (month - 1 - now.getMonth())
}

/** The rules for each field are in order: only the first broken one is shown. */
export const paymentFormSchema = z
  .object({
    amount: z
      .string()
      .min(1, "Enter an amount.")
      .refine(
        (value) => toMinorUnits(value) > 0,
        "Enter an amount above zero."
      ),
    currency: z.enum(["INR", "USD"]),
    cardholderName: z
      .string()
      .trim()
      .min(1, "Enter the name on the card.")
      .regex(/^\D*$/, "A name cannot contain numbers.")
      .regex(NAME, "Use only letters, spaces, hyphens and full stops.")
      .min(2, "Enter the full name on the card."),
    cardNumber: z
      .string()
      .min(1, "Enter your card number.")
      .refine(
        (digits) => digits.length < 4 || detectCardType(digits) !== null,
        "We accept Visa, Mastercard and Amex."
      )
      .refine(
        (digits) => digits.length >= cardNumberLength(detectCardType(digits)),
        "This card number is too short."
      )
      .refine(passesLuhn, "This card number is not valid. Check the digits."),
    expiry: z
      .string()
      .min(1, "Enter the expiry date.")
      .refine(hasValidMonth, "The month must be 01 to 12.")
      .length(4, "Use the format MM/YY.")
      .refine((digits) => monthsUntil(digits) >= 0, "This card has expired.")
      .refine(
        (digits) => monthsUntil(digits) <= MAX_MONTHS_AHEAD,
        "Check the expiry year."
      ),
    cvv: z.string().min(1, "Enter the CVV."),
  })
  .superRefine(({ amount, currency, cardNumber, cvv }, context) => {
    // Rules that need a second field: the currency, or the type of card.
    const limit = MAX_AMOUNT[currency]
    if (toMinorUnits(amount) > limit) {
      context.addIssue({
        code: "custom",
        path: ["amount"],
        message: `The limit is ${formatMoney(limit, currency)} per payment.`,
      })
    }

    const type = detectCardType(cardNumber)
    if (cvv.length !== cvvLength(type)) {
      context.addIssue({
        code: "custom",
        path: ["cvv"],
        message:
          type === "amex"
            ? "Amex uses 4 digits, on the front."
            : `The CVV must be ${cvvLength(type)} digits.`,
      })
    }
  })

/** One message per field that has a problem. Empty when all is well. */
export function validateForm(values: PaymentFormValues): FormErrors {
  const errors: FormErrors = {}
  const result = paymentFormSchema.safeParse(values)
  for (const { path, message } of result.error?.issues ?? []) {
    errors[path[0] as FormField] ??= message
  }
  return errors
}

/**
 * Problems worth showing before the user leaves the field, because typing
 * more cannot fix them.
 */
export function isCertainError(
  field: FormField,
  values: PaymentFormValues
): boolean {
  switch (field) {
    case "cardNumber": {
      const type = detectCardType(values.cardNumber)
      return type
        ? values.cardNumber.length === cardNumberLength(type)
        : values.cardNumber.length >= 4
    }
    case "expiry":
      return values.expiry.length === 4 || !hasValidMonth(values.expiry)
    case "cardholderName":
      return values.cardholderName.trim().length > 1
    case "amount":
      return toMinorUnits(values.amount) > MAX_AMOUNT[values.currency]
    default:
      return false
  }
}
