import { CancelCircleIcon, WifiOff01Icon } from "@hugeicons/core-free-icons"

import { ProblemScreen, type ProblemActions } from "@/components/ProblemScreen"
import type { Transaction } from "@/types/payment"

export function FailedScreen(
  props: ProblemActions & { transaction: Transaction }
) {
  const { attempts } = props.transaction
  const isNetworkError = attempts[attempts.length - 1].code === "network"

  return (
    <ProblemScreen
      {...props}
      label="Payment failed"
      icon={isNetworkError ? WifiOff01Icon : CancelCircleIcon}
      tone="text-destructive"
    />
  )
}
