import type { Transaction } from "@/types/payment"
import { MAX_ATTEMPTS } from "@/utils/constants"

/** A payment that did not go through and has attempts left. */
export function canRetry({ status, attempts }: Transaction): boolean {
  const hasProblem = status === "failed" || status === "timeout"
  return hasProblem && attempts.length < MAX_ATTEMPTS
}
