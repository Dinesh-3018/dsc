import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { HistoryFilter as Filter } from "@/hooks/useHistoryPages"
import { STATUS_LABELS } from "@/utils/messages"

const OPTIONS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "success", label: STATUS_LABELS.success },
  { value: "failed", label: STATUS_LABELS.failed },
  { value: "timeout", label: STATUS_LABELS.timeout },
]

interface HistoryFilterProps {
  value: Filter
  onChange: (filter: Filter) => void
}

export function HistoryFilter({ value, onChange }: HistoryFilterProps) {
  return (
    <Select
      items={OPTIONS}
      value={value}
      onValueChange={(next) => next && onChange(next)}
    >
      <SelectTrigger aria-label="Filter by status" className="min-w-28">
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" alignItemWithTrigger={false}>
        <SelectGroup>
          {OPTIONS.map(({ value: option, label }) => (
            <SelectItem key={option} value={option}>
              {label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
