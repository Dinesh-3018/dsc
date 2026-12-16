import { useCallback } from "react"

import { requestPayment } from "@/services/paymentService"
import { selectActiveTransaction, usePaymentStore } from "@/store/paymentStore"
import type { PaymentDetails } from "@/types/payment"
import { detectCardType } from "@/utils/card"

/** Runs a payment attempt from start to finish and exposes where it stands. */
export function usePayment() {
  const status = usePaymentStore((state) => state.status)
  const transaction = usePaymentStore(selectActiveTransaction)
  const editDetails = usePaymentStore((state) => state.editDetails)
  const startNewPayment = usePaymentStore((state) => state.startNewPayment)

  const pay = useCallback(async (details: PaymentDetails) => {
    const { activeId, beginAttempt, settleAttempt } = usePaymentStore.getState()
    const cardType = detectCardType(details.cardNumber)
    if (!cardType) return

    // One ID per payment. A retry finds the existing one and sends it again.
    const transactionId = activeId ?? crypto.randomUUID()
    const started = beginAttempt({
      id: transactionId,
      amount: details.amount,
      currency: details.currency,
      cardholderName: details.cardholderName,
      cardType,
      last4: details.cardNumber.slice(-4),
    })
    if (!started) return

    const outcome = await requestPayment({ ...details, transactionId })
    settleAttempt(transactionId, outcome)
  }, [])

  return { status, transaction, pay, editDetails, startNewPayment }
}
