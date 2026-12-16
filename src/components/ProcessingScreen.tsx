import { AttemptMeter } from "@/components/AttemptMeter"
import { Progress } from "@/components/ui/progress"
import { useElapsed } from "@/hooks/useElapsed"
import { useFocusOnMount } from "@/hooks/useFocusOnMount"
import type { Transaction } from "@/types/payment"
import { REQUEST_TIMEOUT_MS, SLOW_NOTICE_MS } from "@/utils/constants"
import { formatMoney } from "@/utils/money"

export function ProcessingScreen({
  transaction,
}: {
  transaction: Transaction
}) {
  const heading = useFocusOnMount<HTMLHeadingElement>()
  const elapsed = useElapsed()
  const isSlow = elapsed > SLOW_NOTICE_MS
  const percent = Math.min(100, (elapsed / REQUEST_TIMEOUT_MS) * 100)

  return (
    <section aria-labelledby="status-title" className="scroll-my-6">
      <p className="text-sm font-medium text-primary dark:text-muted-foreground">
        Processing payment
      </p>
      <h1
        id="status-title"
        ref={heading}
        tabIndex={-1}
        className="mt-3 text-4xl font-semibold tracking-tight tabular-nums outline-none sm:text-5xl"
      >
        {formatMoney(transaction.amount, transaction.currency)}
      </h1>
      <p
        role="status"
        className="mt-4 min-h-12 text-sm leading-6 text-muted-foreground"
      >
        {isSlow
          ? "This is taking longer than usual. We will stop waiting after 6 seconds, so you will not be stuck here."
          : "Waiting for your bank to confirm. Please keep this page open."}
      </p>
      <Progress
        value={percent}
        aria-label="Time waited"
        className="mt-8 [&_[data-slot=progress-track]]:h-1.5"
      />
      <div className="mt-8">
        <AttemptMeter transaction={transaction} />
      </div>
    </section>
  )
}
