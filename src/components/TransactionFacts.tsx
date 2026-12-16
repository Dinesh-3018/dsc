import type { ReactNode } from "react"
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@/components/ui/button"
import { useCopy } from "@/hooks/useCopy"
import type { Transaction } from "@/types/payment"
import { CARD_LABELS } from "@/utils/card"
import { formatFullDate } from "@/utils/date"

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-2">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-medium break-words">{children}</dd>
    </div>
  )
}

function TransactionId({ id }: { id: string }) {
  const { copied, copy } = useCopy(id)
  return (
    <div className="py-2">
      <dt className="text-muted-foreground">Transaction ID</dt>
      <dd className="mt-1 flex items-center justify-between gap-2">
        <span className="font-mono text-xs leading-5 break-all">{id}</span>
        <Button
          variant="ghost"
          size="icon-sm"
          className="-mr-2"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy transaction ID"}
        >
          <HugeiconsIcon
            icon={copied ? Tick02Icon : Copy01Icon}
            strokeWidth={2}
          />
        </Button>
      </dd>
    </div>
  )
}

/** The facts shared by the receipt and the history details. */
export function TransactionFacts({
  transaction,
}: {
  transaction: Transaction
}) {
  const { cardType, last4, cardholderName, updatedAt, reference, id } =
    transaction
  return (
    <dl className="text-sm">
      <Fact label="Card">
        {CARD_LABELS[cardType]} ending {last4}
      </Fact>
      <Fact label="Name">{cardholderName}</Fact>
      <Fact label="Date">{formatFullDate(updatedAt)}</Fact>
      {reference && (
        <Fact label="Bank reference">
          <span className="font-mono text-xs">{reference}</span>
        </Fact>
      )}
      <TransactionId id={id} />
    </dl>
  )
}
