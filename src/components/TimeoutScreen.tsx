import { Clock01Icon } from "@hugeicons/core-free-icons"

import { ProblemScreen, type ProblemActions } from "@/components/ProblemScreen"
import type { Transaction } from "@/types/payment"

export function TimeoutScreen(
  props: ProblemActions & { transaction: Transaction }
) {
  return (
    <ProblemScreen
      {...props}
      label="Payment timed out"
      icon={Clock01Icon}
      tone="text-warning"
    >
      <p className="text-sm text-muted-foreground">
        The request was cancelled, and this payment is marked as unconfirmed.
      </p>
    </ProblemScreen>
  )
}
