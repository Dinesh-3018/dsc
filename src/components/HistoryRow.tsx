import { cn } from "cn"

import { Rosette } from "@/components/Rosette"
import { StatusBadge } from "@/components/StatusBadge"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import type { Transaction, TransactionStatus } from "@/types/payment"
import { formatShortDate } from "@/utils/date"
import { formatMoney } from "@/utils/money"

const ROSETTE_COLORS: Record<TransactionStatus, string> = {
  processing: "text-primary dark:text-foreground",
  success: "text-success",
  failed: "text-destructive",
  timeout: "text-warning",
}

interface HistoryRowProps {
  transaction: Transaction
  onSelect: (id: string) => void
}

export function HistoryRow({ transaction, onSelect }: HistoryRowProps) {
  const { id, amount, currency, status, updatedAt } = transaction
  return (
    <div role="listitem">
      <Item
        size="sm"
        render={
          <button type="button" data-history-row onClick={() => onSelect(id)} />
        }
        className="flex-nowrap text-left hover:bg-foreground/5"
      >
        <ItemMedia>
          <Rosette id={id} className={cn("size-11", ROSETTE_COLORS[status])} />
        </ItemMedia>
        <ItemContent className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <ItemTitle className="text-base tabular-nums">
              {formatMoney(amount, currency)}
            </ItemTitle>
            <StatusBadge status={status} />
          </div>
          <ItemDescription className="flex items-baseline justify-between gap-3 text-xs">
            <span className="truncate font-mono text-[0.6875rem]">{id}</span>
            <time dateTime={updatedAt} className="shrink-0 tabular-nums">
              {formatShortDate(updatedAt)}
            </time>
          </ItemDescription>
        </ItemContent>
      </Item>
    </div>
  )
}
