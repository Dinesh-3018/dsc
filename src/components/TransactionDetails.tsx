import { useRef, type RefObject } from "react"

import { RetryButtons } from "@/components/RetryButtons"
import { Rosette } from "@/components/Rosette"
import { StatusBadge } from "@/components/StatusBadge"
import { TransactionFacts } from "@/components/TransactionFacts"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import type { Checkout } from "@/hooks/useCheckout"
import {
  selectSelectedTransaction,
  usePaymentStore,
} from "@/store/paymentStore"
import type { PaymentAttempt, Transaction } from "@/types/payment"
import { MAX_ATTEMPTS } from "@/utils/constants"
import { formatTime } from "@/utils/date"
import { formatMoney } from "@/utils/money"
import { canRetry } from "@/utils/retry"

interface AttemptRowProps {
  attempt: PaymentAttempt
  number: number
}

function AttemptRow({ attempt, number }: AttemptRowProps) {
  return (
    <li className="flex items-start justify-between gap-4 py-2">
      <div>
        <p className="font-medium">
          Attempt {number}
          <span className="ml-2 font-normal text-muted-foreground tabular-nums">
            {formatTime(attempt.startedAt)}
          </span>
        </p>
        {attempt.reason && (
          <p className="mt-0.5 text-muted-foreground">{attempt.reason}</p>
        )}
      </div>
      <StatusBadge status={attempt.status} />
    </li>
  )
}

interface DetailsProps {
  transaction: Transaction
  titleRef: RefObject<HTMLHeadingElement | null>
}

function Details({ transaction, titleRef }: DetailsProps) {
  const { id, amount, currency, status, attempts } = transaction
  return (
    <>
      <DialogHeader className="flex-row items-center gap-4 pr-10">
        <Rosette
          id={id}
          lines={9}
          className="-ml-2 size-20 shrink-0 max-[374px]:hidden"
        />
        <div className="min-w-0">
          <DialogTitle
            ref={titleRef}
            tabIndex={-1}
            className="text-2xl font-semibold tracking-tight tabular-nums outline-none sm:text-3xl"
          >
            {formatMoney(amount, currency)}
          </DialogTitle>
          <DialogDescription className="mt-2.5 flex flex-wrap items-center gap-2">
            <StatusBadge status={status} />
            {attempts.length} of {MAX_ATTEMPTS} attempts used
          </DialogDescription>
        </div>
      </DialogHeader>
      <div>
        <Separator className="mb-3" />
        <TransactionFacts transaction={transaction} />
        <Separator className="my-3" />
        <h3 className="pt-1 font-semibold">Attempts</h3>
        <ol>
          {attempts.map((attempt, i) => (
            <AttemptRow
              key={attempt.startedAt}
              attempt={attempt}
              number={i + 1}
            />
          ))}
        </ol>
      </div>
    </>
  )
}

interface ResumeProps {
  transaction: Transaction
  checkout: Checkout
}

/** Lets a payment that did not go through be picked up from its details. */
function Resume({ transaction, checkout }: ResumeProps) {
  const { hasCardFor, retry, changeCard } = checkout
  const hasCard = hasCardFor(transaction)
  return (
    <DialogFooter className="sticky -bottom-6 -mx-6 -mb-6 flex-col border-t bg-popover px-6 py-4 sm:flex-col">
      <RetryButtons
        onRetry={() => retry(transaction)}
        onChangeCard={hasCard ? () => changeCard(transaction) : undefined}
      />
      {!hasCard && (
        <p className="text-center text-[0.8125rem] text-balance text-muted-foreground">
          Your card is never saved, so you will enter it again.
        </p>
      )}
    </DialogFooter>
  )
}

export function TransactionDetails({ checkout }: { checkout: Checkout }) {
  const transaction = usePaymentStore(selectSelectedTransaction)
  const isOpen = usePaymentStore((state) => state.isDetailsOpen)
  const closeDetails = usePaymentStore((state) => state.closeDetails)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const isRetryable =
    transaction !== undefined &&
    checkout.status !== "processing" &&
    canRetry(transaction)

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeDetails()
      }}
    >
      <DialogContent
        initialFocus={titleRef}
        className="max-h-[calc(100svh-2rem)] grid-cols-[minmax(0,1fr)] gap-5 overflow-y-auto"
      >
        {transaction && (
          <Details transaction={transaction} titleRef={titleRef} />
        )}
        {isRetryable && (
          <Resume transaction={transaction} checkout={checkout} />
        )}
      </DialogContent>
    </Dialog>
  )
}
