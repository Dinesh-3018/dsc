import type { FormErrors } from "@/types/form"
import type {
  FailureCode,
  Transaction,
  TransactionStatus,
} from "@/types/payment"
import { MAX_ATTEMPTS } from "@/utils/constants"
import { canRetry } from "@/utils/retry"

export const STATUS_LABELS: Record<TransactionStatus, string> = {
  processing: "Processing",
  success: "Success",
  failed: "Failed",
  timeout: "Timeout",
}

const ADVICE: Record<FailureCode, string> = {
  insufficient_funds:
    "There is not enough balance on this card. Add money and try again, or use another card.",
  card_declined:
    "Your bank turned this payment down. They can tell you why, or you can use another card.",
  limit_exceeded:
    "This payment is above the limit set on your card. Raise the limit with your bank, or use another card.",
  network:
    "Your connection dropped before we got an answer. Check your internet, then try again.",
  interrupted: "The page was closed before the bank replied.",
  unknown: "This one is on our side. Trying again usually works.",
}

export interface ResultMessage {
  title: string
  body: string
}

/** The wording for a failed or timed out payment, including the last one. */
export function describeProblem(transaction: Transaction): ResultMessage {
  const latest = transaction.attempts[transaction.attempts.length - 1]
  const isRetryable = canRetry(transaction)
  const reason = latest.reason ?? "Something went wrong"

  if (transaction.status === "timeout") {
    return isRetryable
      ? {
          title: "Your bank did not reply",
          body: "We stopped waiting after 6 seconds. It is safe to try again: the transaction ID stays the same, so you cannot be charged twice.",
        }
      : {
          title: "Your bank is not responding",
          body: `We tried ${MAX_ATTEMPTS} times without an answer, so this payment is now closed. Check your bank statement before you pay again.`,
        }
  }

  return isRetryable
    ? { title: reason, body: ADVICE[latest.code ?? "unknown"] }
    : {
        title: "This payment could not be completed",
        body: `All ${MAX_ATTEMPTS} attempts failed, so this payment is now closed. The last reason was: ${reason.toLowerCase()}. Start a new payment with another card.`,
      }
}

const FIELD_NAMES: Record<keyof Required<FormErrors>, string> = {
  amount: "amount",
  currency: "currency",
  cardholderName: "name",
  cardNumber: "card number",
  expiry: "expiry date",
  cvv: "CVV",
}

const LIST = new Intl.ListFormat("en-GB", { type: "conjunction" })

/** Explains why the pay button is still disabled. */
export function describeMissing(errors: FormErrors): string {
  const names = Object.entries(FIELD_NAMES)
    .filter(([field]) => field in errors)
    .map(([, name]) => name)
  return `To continue, complete the ${LIST.format(names)}.`
}
