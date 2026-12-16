import { useState } from "react"

import { useLeaveWarning } from "@/hooks/useLeaveWarning"
import { usePayment } from "@/hooks/usePayment"
import { usePaymentForm } from "@/hooks/usePaymentForm"
import { usePaymentStore } from "@/store/paymentStore"
import type { FormField } from "@/types/form"
import type { Transaction } from "@/types/payment"

/** A new object each time, so asking for the same field twice still works. */
export interface ReturnFocus {
  field: FormField
}

/** Joins the form to the payment, and decides where focus goes afterwards. */
export function useCheckout() {
  const form = usePaymentForm()
  const payment = usePayment()
  const closeDetails = usePaymentStore((state) => state.closeDetails)
  const [returnFocus, setReturnFocus] = useState<ReturnFocus | null>(null)
  const { status, transaction } = payment

  useLeaveWarning(status === "processing")

  /** Card details are only in memory while their payment is on screen. */
  const hasCardFor = (other: Transaction) =>
    status !== "idle" && other.id === transaction?.id

  const pay = () => void payment.pay(form.toDetails())

  function changeCard(target: Transaction) {
    closeDetails()
    form.editPayment(target)
    setReturnFocus({ field: "cardNumber" })
    payment.editDetails(target.id)
  }

  function retry(target: Transaction) {
    if (!hasCardFor(target)) return changeCard(target)
    closeDetails()
    pay()
  }

  function startNew() {
    form.reset()
    setReturnFocus({ field: "amount" })
    payment.startNewPayment()
  }

  return {
    form,
    returnFocus,
    status,
    transaction,
    hasCardFor,
    pay,
    retry,
    changeCard,
    startNew,
  }
}

export type Checkout = ReturnType<typeof useCheckout>
