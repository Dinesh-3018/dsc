import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@/components/ui/button"

interface HistoryPagerProps {
  page: number
  pageCount: number
  from: number
  to: number
  count: number
  onChange: (page: number) => void
}

export function HistoryPager({
  page,
  pageCount,
  from,
  to,
  count,
  onChange,
}: HistoryPagerProps) {
  return (
    <nav
      aria-label="Transaction pages"
      className="mt-2 flex items-center justify-between"
    >
      <p role="status" className="text-sm text-muted-foreground tabular-nums">
        {from} to {to} of {count}
      </p>
      <div className="-mr-1 flex gap-1">
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Newer transactions"
          focusableWhenDisabled
          className="data-disabled:pointer-events-none data-disabled:opacity-35"
          disabled={page === 0}
          onClick={() => onChange(page - 1)}
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
        </Button>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Older transactions"
          focusableWhenDisabled
          className="data-disabled:pointer-events-none data-disabled:opacity-35"
          disabled={page === pageCount - 1}
          onClick={() => onChange(page + 1)}
        >
          <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} />
        </Button>
      </div>
    </nav>
  )
}
