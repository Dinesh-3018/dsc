import { useState } from "react"

import { usePaymentStore } from "@/store/paymentStore"
import type { TransactionStatus } from "@/types/payment"
import { paginate } from "@/utils/paginate"

export type HistoryFilter = TransactionStatus | "all"

const PAGE_SIZE = 5

interface View {
  filter: HistoryFilter
  page: number
  /** The newest entry when this view was chosen. */
  newestId?: string
}

/** Splits the history into short pages, with an optional status filter. */
export function useHistoryPages() {
  const transactions = usePaymentStore((state) => state.transactions)
  const newestId = transactions[0]?.id
  const [view, setView] = useState<View>({ filter: "all", page: 0 })

  // A new payment goes to the top, so go back there to show it.
  const isCurrent = view.newestId === newestId
  const filter = isCurrent ? view.filter : "all"
  const requestedPage = isCurrent ? view.page : 0

  const matching =
    filter === "all"
      ? transactions
      : transactions.filter(({ status }) => status === filter)

  return {
    ...paginate(matching, requestedPage, PAGE_SIZE),
    filter,
    total: transactions.length,
    isLong: transactions.length > PAGE_SIZE,
    setFilter: (next: HistoryFilter) =>
      setView({ filter: next, page: 0, newestId }),
    setPage: (page: number) => setView({ filter, page, newestId }),
  }
}
