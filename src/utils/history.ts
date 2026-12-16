import type { PaymentAttempt, Transaction } from "@/types/payment"
import { CARD_LABELS } from "@/utils/card"
import { isCurrency } from "@/utils/money"

const STATUSES = ["processing", "success", "failed", "timeout"]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isDate(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value))
}

function isAttempt(value: unknown): value is PaymentAttempt {
  return (
    isRecord(value) &&
    isDate(value.startedAt) &&
    STATUSES.includes(String(value.status))
  )
}

export function isTransaction(value: unknown): value is Transaction {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.amount === "number" &&
    isCurrency(value.currency) &&
    STATUSES.includes(String(value.status)) &&
    String(value.cardType) in CARD_LABELS &&
    typeof value.last4 === "string" &&
    typeof value.cardholderName === "string" &&
    isDate(value.createdAt) &&
    isDate(value.updatedAt) &&
    Array.isArray(value.attempts) &&
    value.attempts.length > 0 &&
    value.attempts.every(isAttempt)
  )
}

/**
 * A payment still marked as processing after a reload was cut off midway.
 * Its result is unknown, so it is recorded as timed out, not as failed.
 */
function closeInterrupted(transaction: Transaction): Transaction {
  if (transaction.status !== "processing") return transaction
  return {
    ...transaction,
    status: "timeout",
    attempts: transaction.attempts.map((attempt) =>
      attempt.status === "processing"
        ? {
            ...attempt,
            status: "timeout",
            code: "interrupted",
            reason: "Page closed before the bank replied",
          }
        : attempt
    ),
  }
}

/** Reads saved history defensively: bad entries are dropped, not fatal. */
export function restoreTransactions(saved: unknown): Transaction[] {
  if (!isRecord(saved) || !Array.isArray(saved.transactions)) return []
  return saved.transactions.filter(isTransaction).map(closeInterrupted)
}
