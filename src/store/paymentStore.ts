import { create } from "zustand"
import { persist } from "zustand/middleware"

import type {
  PaymentAttempt,
  PaymentOutcome,
  PaymentStatus,
  Transaction,
} from "@/types/payment"
import { restoreTransactions } from "@/utils/history"
import { canRetry } from "@/utils/retry"
import { createSafeStorage } from "@/utils/storage"

export type NewAttempt = Pick<
  Transaction,
  "id" | "amount" | "currency" | "cardType" | "last4" | "cardholderName"
>

interface PaymentState {
  status: PaymentStatus
  /** The payment on screen. Kept through retries, cleared for a new one. */
  activeId: string | null
  transactions: Transaction[]
  /** The history entry last opened. Kept while its window fades out. */
  selectedId: string | null
  isDetailsOpen: boolean

  /** Returns false when the attempt is not allowed, and changes nothing. */
  beginAttempt: (attempt: NewAttempt) => boolean
  settleAttempt: (id: string, outcome: PaymentOutcome) => void
  /** To the form to enter a card for a payment that did not go through. */
  editDetails: (id: string) => void
  startNewPayment: () => void
  openDetails: (id: string) => void
  closeDetails: () => void
}

function toAttempt(startedAt: string, outcome: PaymentOutcome): PaymentAttempt {
  if (outcome.status === "success") return { startedAt, status: "success" }
  const { status, reason } = outcome
  return outcome.status === "failed"
    ? { startedAt, status, reason, code: outcome.code }
    : { startedAt, status, reason }
}

export const usePaymentStore = create<PaymentState>()(
  persist(
    (set, get) => ({
      status: "idle",
      activeId: null,
      transactions: [],
      selectedId: null,
      isDetailsOpen: false,

      beginAttempt: (attempt) => {
        const { status, transactions } = get()
        const existing = transactions.find(({ id }) => id === attempt.id)
        const isOver = existing !== undefined && !canRetry(existing)
        if (status === "processing" || isOver) return false

        const now = new Date().toISOString()
        const transaction: Transaction = {
          ...attempt,
          status: "processing",
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
          attempts: [
            ...(existing?.attempts ?? []),
            { startedAt: now, status: "processing" },
          ],
        }
        set({
          status: "processing",
          activeId: attempt.id,
          transactions: existing
            ? transactions.map((t) => (t.id === attempt.id ? transaction : t))
            : [transaction, ...transactions],
        })
        return true
      },

      settleAttempt: (id, outcome) =>
        set((state) => ({
          status: state.activeId === id ? outcome.status : state.status,
          transactions: state.transactions.map((transaction) => {
            if (transaction.id !== id) return transaction
            const previous = transaction.attempts.slice(0, -1)
            const current =
              transaction.attempts[transaction.attempts.length - 1]
            return {
              ...transaction,
              status: outcome.status,
              updatedAt: new Date().toISOString(),
              attempts: [...previous, toAttempt(current.startedAt, outcome)],
              ...(outcome.status === "success" && {
                reference: outcome.reference,
              }),
            }
          }),
        })),

      editDetails: (id) => {
        const { status, transactions } = get()
        const existing = transactions.find((t) => t.id === id)
        if (status === "processing" || !existing || !canRetry(existing)) return
        set({ status: "idle", activeId: id })
      },
      startNewPayment: () => set({ status: "idle", activeId: null }),
      openDetails: (selectedId) => set({ selectedId, isDetailsOpen: true }),
      closeDetails: () => set({ isDetailsOpen: false }),
    }),
    {
      name: "payment-history",
      storage: createSafeStorage(),
      version: 1,
      partialize: ({ transactions }) => ({ transactions }),
      merge: (saved, current) => ({
        ...current,
        transactions: restoreTransactions(saved),
      }),
    }
  )
)

export const selectActiveTransaction = (state: PaymentState) =>
  state.transactions.find(({ id }) => id === state.activeId)

export const selectSelectedTransaction = (state: PaymentState) =>
  state.transactions.find(({ id }) => id === state.selectedId)
