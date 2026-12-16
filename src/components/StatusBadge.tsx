import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import type { TransactionStatus } from "@/types/payment"
import { STATUS_LABELS } from "@/utils/messages"

const COLORS: Record<TransactionStatus, string> = {
  processing:
    "bg-primary/10 text-primary dark:bg-primary/30 dark:text-foreground",
  success: "bg-success/10 text-success",
  failed: "bg-destructive/10 text-destructive",
  timeout: "bg-warning/10 text-warning",
}

export function StatusBadge({ status }: { status: TransactionStatus }) {
  return (
    <Badge variant="secondary" className={cn(COLORS[status])}>
      {status === "processing" && <Spinner role="presentation" aria-label="" />}
      {STATUS_LABELS[status]}
    </Badge>
  )
}
