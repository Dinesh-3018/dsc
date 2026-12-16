import { beforeEach, describe, expect, it } from "vitest"

import { usePaymentStore, type NewAttempt } from "@/store/paymentStore"
import type { PaymentOutcome } from "@/types/payment"
import { restoreTransactions } from "@/utils/history"

const attempt: NewAttempt = {
  id: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  amount: 10000,
  currency: "INR",
  cardType: "visa",
  last4: "4242",
  cardholderName: "Asha Raman",
}
const declined: PaymentOutcome = {
  status: "failed",
  code: "card_declined",
  reason: "Card declined by the bank",
}
const store = () => usePaymentStore.getState()

beforeEach(() =>
  usePaymentStore.setState({
    status: "idle",
    activeId: null,
    transactions: [],
    selectedId: null,
    isDetailsOpen: false,
  })
)

describe("payment store", () => {
  it("keeps one entry through retries and stops after 3 attempts", () => {
    for (let i = 0; i < 3; i++) {
      expect(store().beginAttempt(attempt)).toBe(true)
      store().settleAttempt(attempt.id, declined)
    }
    expect(store().beginAttempt(attempt)).toBe(false)
    expect(store().transactions).toHaveLength(1)
    expect(store().transactions[0].attempts).toHaveLength(3)
    expect(store().status).toBe("failed")
  })

  it("ignores a second submit while one is in flight", () => {
    expect(store().beginAttempt(attempt)).toBe(true)
    expect(store().beginAttempt(attempt)).toBe(false)
    expect(store().transactions[0].attempts).toHaveLength(1)
  })

  it("does not allow paying again after success", () => {
    store().beginAttempt(attempt)
    store().settleAttempt(attempt.id, { status: "success", reference: "BNK1" })
    expect(store().beginAttempt(attempt)).toBe(false)
  })

  it("reopens only a payment that can still be retried", () => {
    store().beginAttempt(attempt)
    store().settleAttempt(attempt.id, declined)
    store().startNewPayment()
    store().editDetails(attempt.id)
    expect(store().activeId).toBe(attempt.id)

    store().beginAttempt(attempt)
    store().settleAttempt(attempt.id, { status: "success", reference: "BNK1" })
    store().startNewPayment()
    store().editDetails(attempt.id)
    expect(store().activeId).toBeNull()
  })

  it("keeps the same payment open while the card is changed", () => {
    store().beginAttempt(attempt)
    store().settleAttempt(attempt.id, declined)
    store().editDetails(attempt.id)
    expect(store().status).toBe("idle")
    expect(store().activeId).toBe(attempt.id)
    store().startNewPayment()
    expect(store().activeId).toBeNull()
  })
})

describe("restoreTransactions", () => {
  it("marks a payment cut off by a reload as timed out", () => {
    store().beginAttempt(attempt)
    const saved = JSON.parse(
      JSON.stringify({ transactions: store().transactions })
    ) as unknown
    const [restored] = restoreTransactions(saved)
    expect(restored.status).toBe("timeout")
    expect(restored.attempts[0].code).toBe("interrupted")
  })

  it("drops damaged data", () => {
    expect(restoreTransactions(null)).toEqual([])
    expect(restoreTransactions({ transactions: "nope" })).toEqual([])
    expect(restoreTransactions({ transactions: [{ id: 1 }, null] })).toEqual([])
  })
})
