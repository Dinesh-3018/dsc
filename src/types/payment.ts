export type CardType = "visa" | "mastercard" | "amex"

export type Currency = "INR" | "USD"

export type PaymentStatus =
  "idle" | "processing" | "success" | "failed" | "timeout"

/** A transaction only exists once it has been sent, so it is never idle. */
export type TransactionStatus = Exclude<PaymentStatus, "idle">

export interface PaymentPayload {
  transactionId: string
  cardholderName: string
  cardNumber: string
  expiry: string
  cvv: string
  /** Minor units: paise or cents. */
  amount: number
  currency: Currency
}

/** What the form produces. The transaction ID is added when it is sent. */
export type PaymentDetails = Omit<PaymentPayload, "transactionId">

export type DeclineCode =
  "insufficient_funds" | "card_declined" | "limit_exceeded"

export type FailureCode = DeclineCode | "network" | "interrupted" | "unknown"

/** What the gateway answers with. */
export type GatewayResponse =
  | { status: "success"; reference: string }
  | { status: "failed"; code: DeclineCode; reason: string }
  | { status: "delayed" }

/** What one attempt ended as, after transport errors have been sorted out. */
export type PaymentOutcome =
  | { status: "success"; reference: string }
  | { status: "failed"; code: FailureCode; reason: string }
  | { status: "timeout"; reason: string }

export interface PaymentAttempt {
  startedAt: string
  status: TransactionStatus
  code?: FailureCode
  reason?: string
}

/** The stored record. It never holds the full card number or the CVV. */
export interface Transaction {
  id: string
  amount: number
  currency: Currency
  status: TransactionStatus
  cardType: CardType
  last4: string
  cardholderName: string
  createdAt: string
  updatedAt: string
  reference?: string
  attempts: PaymentAttempt[]
}
