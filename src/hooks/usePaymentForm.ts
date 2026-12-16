import { useMemo, useState, type FocusEvent } from "react"

import type { FormErrors, FormField, PaymentFormValues } from "@/types/form"
import type { PaymentDetails, Transaction } from "@/types/payment"
import {
  cardNumberLength,
  cvvLength,
  detectCardType,
  digitsOnly,
  formatExpiry,
  parseExpiry,
} from "@/utils/card"
import { cleanAmount, fromMinorUnits, toMinorUnits } from "@/utils/money"
import { isCertainError, validateForm } from "@/utils/validation"

const EMPTY: PaymentFormValues = {
  amount: "",
  currency: "INR",
  cardholderName: "",
  cardNumber: "",
  expiry: "",
  cvv: "",
}

type Touched = Partial<Record<FormField, boolean>>

export function usePaymentForm() {
  const [values, setValues] = useState(EMPTY)
  const [touched, setTouched] = useState<Touched>({})
  const [focused, setFocused] = useState<FormField | null>(null)

  const cardType = detectCardType(values.cardNumber)
  const errors = useMemo(() => validateForm(values), [values])
  const visibleErrors = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(errors).filter(
          ([field]) =>
            touched[field as FormField] ||
            isCertainError(field as FormField, values)
        )
      ) as FormErrors,
    [errors, touched, values]
  )

  function update(changes: Partial<PaymentFormValues>) {
    setValues((current) => ({ ...current, ...changes }))
  }

  function setCardNumber(text: string) {
    const digits = digitsOnly(text)
    const type = detectCardType(digits)
    update({
      cardNumber: digits.slice(0, cardNumberLength(type)),
      cvv: values.cvv.slice(0, cvvLength(type)),
    })
  }

  /** Fills in what is known about a payment. The card is always re-entered. */
  function editPayment({ amount, currency, cardholderName }: Transaction) {
    setValues({
      ...EMPTY,
      amount: fromMinorUnits(amount),
      currency,
      cardholderName,
    })
    setTouched({})
  }

  function reset() {
    setValues({ ...EMPTY, currency: values.currency })
    setTouched({})
  }

  function toDetails(): PaymentDetails {
    return {
      amount: toMinorUnits(values.amount),
      currency: values.currency,
      cardholderName: values.cardholderName.trim(),
      cardNumber: values.cardNumber,
      expiry: formatExpiry(values.expiry),
      cvv: values.cvv,
    }
  }

  return {
    values,
    cardType,
    errors,
    visibleErrors,
    isValid: Object.keys(errors).length === 0,
    focused,
    setCardNumber,
    setAmount: (text: string) => update({ amount: cleanAmount(text) }),
    setCurrency: (currency: PaymentFormValues["currency"]) =>
      update({ currency }),
    setCardholderName: (cardholderName: string) => update({ cardholderName }),
    setExpiry: (text: string, deleting: boolean) =>
      update({ expiry: parseExpiry(text, deleting) }),
    setCvv: (text: string) =>
      update({ cvv: digitsOnly(text).slice(0, cvvLength(cardType)) }),
    onFocus: (field: FormField) => setFocused(field),
    onBlur: (field: FormField, event: FocusEvent<HTMLInputElement>) => {
      // Switching to another browser tab is not leaving the field.
      if (document.activeElement === event.target) return
      setFocused(null)

      // Opening a transaction or changing the theme is not skipping a field.
      const { relatedTarget, target } = event
      const wentOutsideForm =
        relatedTarget !== null && !target.form?.contains(relatedTarget)
      if (wentOutsideForm && !values[field]) return
      setTouched((current) => ({ ...current, [field]: true }))
    },
    editPayment,
    reset,
    toDetails,
  }
}

export type PaymentFormState = ReturnType<typeof usePaymentForm>
