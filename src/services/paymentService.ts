import { NetworkError, processPayment } from "@/services/mockGateway"
import type { PaymentOutcome, PaymentPayload } from "@/types/payment"
import { REQUEST_TIMEOUT_MS } from "@/utils/constants"

const TIMED_OUT: PaymentOutcome = {
  status: "timeout",
  reason: "No reply within 6 seconds",
}

/**
 * Sends one attempt and always resolves. Whatever goes wrong on the way is
 * turned into an outcome with a readable reason, so raw errors stay here.
 */
export async function requestPayment(
  payload: PaymentPayload
): Promise<PaymentOutcome> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await processPayment(payload, controller.signal)
    return response.status === "delayed" ? TIMED_OUT : response
  } catch (error) {
    if (controller.signal.aborted) return TIMED_OUT
    if (error instanceof NetworkError) {
      return { status: "failed", code: "network", reason: "Connection lost" }
    }
    return {
      status: "failed",
      code: "unknown",
      reason: "Something went wrong",
    }
  } finally {
    clearTimeout(timer)
  }
}
