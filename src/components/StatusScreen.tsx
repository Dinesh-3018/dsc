import { FailedScreen } from "@/components/FailedScreen"
import type { ProblemActions } from "@/components/ProblemScreen"
import { ProcessingScreen } from "@/components/ProcessingScreen"
import { SuccessScreen } from "@/components/SuccessScreen"
import { TimeoutScreen } from "@/components/TimeoutScreen"
import type { Transaction } from "@/types/payment"

interface StatusScreenProps extends ProblemActions {
  transaction: Transaction
}

/** Picks the screen for wherever the payment is in its lifecycle. */
export function StatusScreen({ transaction, ...actions }: StatusScreenProps) {
  switch (transaction.status) {
    case "processing":
      return <ProcessingScreen transaction={transaction} />
    case "success":
      return (
        <SuccessScreen
          transaction={transaction}
          onStartNew={actions.onStartNew}
        />
      )
    case "failed":
      return <FailedScreen transaction={transaction} {...actions} />
    case "timeout":
      return <TimeoutScreen transaction={transaction} {...actions} />
  }
}
