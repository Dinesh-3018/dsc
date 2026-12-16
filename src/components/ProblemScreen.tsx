import type { ComponentProps, ReactNode } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "cn"

import { AttemptMeter } from "@/components/AttemptMeter"
import { RetryButtons } from "@/components/RetryButtons"
import { ShortcutHint } from "@/components/ShortcutHint"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useFocusOnMount } from "@/hooks/useFocusOnMount"
import type { Transaction } from "@/types/payment"
import { CARD_LABELS } from "@/utils/card"
import { describeProblem } from "@/utils/messages"
import { formatMoney } from "@/utils/money"
import { canRetry } from "@/utils/retry"

export interface ProblemActions {
  onRetry: () => void
  onChangeCard: () => void
  onStartNew: () => void
}

interface ProblemScreenProps extends ProblemActions {
  transaction: Transaction
  label: string
  icon: ComponentProps<typeof HugeiconsIcon>["icon"]
  tone: string
  children?: ReactNode
}

/** Shared frame for the failed and timed out screens. */
export function ProblemScreen({
  transaction,
  label,
  icon,
  tone,
  children,
  onRetry,
  onChangeCard,
  onStartNew,
}: ProblemScreenProps) {
  const heading = useFocusOnMount<HTMLHeadingElement>()
  const { title, body } = describeProblem(transaction)
  const isRetryable = canRetry(transaction)

  return (
    <section
      aria-labelledby="status-label status-title"
      className="scroll-my-6"
    >
      <p
        id="status-label"
        className={cn("flex items-center gap-2 text-sm font-medium", tone)}
      >
        <HugeiconsIcon icon={icon} strokeWidth={2} className="size-5" />
        {label}
      </p>
      <h1
        id="status-title"
        ref={heading}
        tabIndex={-1}
        aria-describedby="status-body"
        className="mt-3 text-3xl font-semibold tracking-tight text-balance outline-none"
      >
        {title}
      </h1>
      <p
        id="status-body"
        className="mt-3 text-sm leading-6 text-pretty text-muted-foreground"
      >
        {body}
      </p>

      <Card size="sm" className="mt-8 rounded-3xl shadow-none">
        <CardContent className="flex flex-col gap-4 px-5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-2xl font-semibold tracking-tight tabular-nums">
              {formatMoney(transaction.amount, transaction.currency)}
            </span>
            <span className="text-muted-foreground">
              {CARD_LABELS[transaction.cardType]} ending {transaction.last4}
            </span>
          </div>
          {children}
          <AttemptMeter transaction={transaction} />
          <p className="font-mono text-xs break-all text-muted-foreground">
            {transaction.id}
          </p>
        </CardContent>
      </Card>

      <div className="mt-6">
        {isRetryable ? (
          <RetryButtons onRetry={onRetry} onChangeCard={onChangeCard} />
        ) : (
          <div className="flex flex-col gap-2.5">
            <Button size="lg" className="h-12 text-base" onClick={onStartNew}>
              Start a new payment
              <ShortcutHint keys="N" className="bg-white/20 text-current" />
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="h-12 text-base"
              disabled
            >
              No attempts left
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
