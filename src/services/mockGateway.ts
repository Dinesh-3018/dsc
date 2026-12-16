import type {
  DeclineCode,
  GatewayResponse,
  PaymentPayload,
} from "@/types/payment"

const RESPONSE_MS = 2000
const DELAYED_RESPONSE_MS = 8000

const SUCCESS_RATE = 0.6
const FAILURE_RATE = 0.25

const DECLINES: { code: DeclineCode; reason: string }[] = [
  { code: "insufficient_funds", reason: "Insufficient funds" },
  { code: "card_declined", reason: "Card declined by the bank" },
  { code: "limit_exceeded", reason: "Card limit exceeded" },
]

/** The request never got an answer. Different from the bank saying no. */
export class NetworkError extends Error {
  constructor() {
    super("The payment service could not be reached")
    this.name = "NetworkError"
  }
}

/** Payments already taken, so that a repeated ID is never charged twice. */
const paid = new Map<string, GatewayResponse>()

function pickResponse(): GatewayResponse {
  const roll = Math.random()
  if (roll < SUCCESS_RATE) {
    const reference = crypto.randomUUID().slice(0, 8).toUpperCase()
    return { status: "success", reference: `BNK${reference}` }
  }
  if (roll < SUCCESS_RATE + FAILURE_RATE) {
    const decline = DECLINES[Math.floor(Math.random() * DECLINES.length)]
    return { status: "failed", ...decline }
  }
  return { status: "delayed" }
}

/**
 * Stands in for a real payment API. Resolves with the outcome, rejects with
 * an AbortError when cancelled and with a NetworkError when the connection
 * is lost.
 */
export function processPayment(
  payload: PaymentPayload,
  signal: AbortSignal
): Promise<GatewayResponse> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason)
    if (!navigator.onLine) return reject(new NetworkError())

    const response = paid.get(payload.transactionId) ?? pickResponse()
    const delay =
      response.status === "delayed" ? DELAYED_RESPONSE_MS : RESPONSE_MS

    const timer = setTimeout(() => {
      cleanUp()
      if (response.status === "success") {
        paid.set(payload.transactionId, response)
      }
      resolve(response)
    }, delay)

    function onAbort() {
      cleanUp()
      reject(signal.reason)
    }

    function onOffline() {
      cleanUp()
      reject(new NetworkError())
    }

    function cleanUp() {
      clearTimeout(timer)
      signal.removeEventListener("abort", onAbort)
      window.removeEventListener("offline", onOffline)
    }

    signal.addEventListener("abort", onAbort)
    window.addEventListener("offline", onOffline)
  })
}
