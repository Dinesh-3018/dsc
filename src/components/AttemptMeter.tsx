import { cn } from "cn"

import type { Transaction, TransactionStatus } from "@/types/payment"
import { MAX_ATTEMPTS } from "@/utils/constants"

const COLORS: Record<TransactionStatus, string> = {
  processing: "bg-primary animate-pulse",
  success: "bg-success",
  failed: "bg-destructive",
  timeout: "bg-warning",
}

export function AttemptMeter({ transaction }: { transaction: Transaction }) {
  const { attempts } = transaction
  return (
    <div className="flex items-center gap-4">
      <p className="text-sm font-medium tabular-nums">
        Attempt {attempts.length} of {MAX_ATTEMPTS}
      </p>
      <div className="flex flex-1 gap-1.5" aria-hidden="true">
        {Array.from({ length: MAX_ATTEMPTS }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              attempts[i]
                ? COLORS[attempts[i].status]
                : "bg-muted-foreground/20"
            )}
          />
        ))}
      </div>
    </div>
  )
}
