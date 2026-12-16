import { HistoryFilter } from "@/components/HistoryFilter"
import { HistoryPager } from "@/components/HistoryPager"
import { HistoryRow } from "@/components/HistoryRow"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { ItemGroup } from "@/components/ui/item"
import { useHistoryPages } from "@/hooks/useHistoryPages"
import { usePaymentStore } from "@/store/paymentStore"

export function TransactionHistory() {
  const history = useHistoryPages()
  const openDetails = usePaymentStore((state) => state.openDetails)

  return (
    <section aria-labelledby="history-title">
      <div className="flex min-h-9 items-center justify-between gap-4">
        <h2
          id="history-title"
          tabIndex={-1}
          className="flex items-baseline gap-2 text-lg font-semibold tracking-tight outline-none"
        >
          Transactions
          {history.total > 0 && (
            <span className="text-sm font-normal text-muted-foreground tabular-nums">
              {history.total}
            </span>
          )}
        </h2>
        {history.isLong && (
          <HistoryFilter value={history.filter} onChange={history.setFilter} />
        )}
      </div>

      {history.total === 0 && (
        <Empty className="mt-3 items-start border border-border p-6 text-left">
          <EmptyHeader className="items-start">
            <EmptyTitle className="text-base">No payments yet</EmptyTitle>
            <EmptyDescription>
              Every payment you make is listed here, including the ones that
              fail. The list stays after you refresh.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {history.total > 0 && history.count === 0 && (
        <p className="py-6 text-sm text-muted-foreground">
          No transactions with this status.
        </p>
      )}

      {history.count > 0 && (
        <ItemGroup className="mt-3 -ml-3.5 w-[calc(100%+1.75rem)] gap-0.5 has-data-[size=sm]:gap-0.5">
          {history.items.map((transaction) => (
            <HistoryRow
              key={transaction.id}
              transaction={transaction}
              onSelect={openDetails}
            />
          ))}
        </ItemGroup>
      )}

      {history.pageCount > 1 && (
        <HistoryPager
          page={history.page}
          pageCount={history.pageCount}
          from={history.from}
          to={history.to}
          count={history.count}
          onChange={history.setPage}
        />
      )}
    </section>
  )
}
