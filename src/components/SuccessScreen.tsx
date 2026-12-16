import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Rosette } from "@/components/Rosette"
import { ShortcutHint } from "@/components/ShortcutHint"
import { TransactionFacts } from "@/components/TransactionFacts"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useConfetti } from "@/hooks/useConfetti"
import { useFocusOnMount } from "@/hooks/useFocusOnMount"
import type { Transaction } from "@/types/payment"
import { formatMoney } from "@/utils/money"

interface SuccessScreenProps {
  transaction: Transaction
  onStartNew: () => void
}

export function SuccessScreen({ transaction, onStartNew }: SuccessScreenProps) {
  const heading = useFocusOnMount<HTMLHeadingElement>()
  const slot = useConfetti<HTMLDivElement>()

  return (
    <section aria-labelledby="status-title" className="scroll-my-6">
      <h1
        id="status-title"
        ref={heading}
        tabIndex={-1}
        className="flex items-center gap-2.5 text-3xl font-semibold tracking-tight outline-none"
      >
        <HugeiconsIcon
          icon={CheckmarkCircle02Icon}
          strokeWidth={2}
          className="size-8 text-success"
        />
        Payment successful
      </h1>

      <div className="relative mt-8">
        <div
          ref={slot}
          className="relative z-10 h-2.5 rounded-full bg-foreground/85 dark:bg-muted"
        />
        <div className="-mt-1 overflow-hidden px-4 pb-8">
          <div className="animate-print drop-shadow-[0_3px_5px_rgb(0_0_0/0.16)]">
            <Card className="gap-0 rounded-none pt-8 pb-9 shadow-none ring-0 torn-edge">
              <CardContent>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Amount paid</p>
                    <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">
                      {formatMoney(transaction.amount, transaction.currency)}
                    </p>
                  </div>
                  <Rosette
                    id={transaction.id}
                    lines={9}
                    className="-mr-2 size-20 shrink-0 text-success"
                  />
                </div>
                <Separator className="my-5" />
                <TransactionFacts transaction={transaction} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Button size="lg" className="h-12 w-full text-base" onClick={onStartNew}>
        Make another payment
        <ShortcutHint keys="N" className="bg-white/20 text-current" />
      </Button>
    </section>
  )
}
