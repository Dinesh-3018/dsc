export interface Page<T> {
  items: T[]
  page: number
  pageCount: number
  /** Position of the first and last item shown, counted from 1. */
  from: number
  to: number
  count: number
}

/** Cuts one page out of a list. A page past the end becomes the last one. */
export function paginate<T>(list: T[], page: number, size: number): Page<T> {
  const pageCount = Math.max(1, Math.ceil(list.length / size))
  const current = Math.min(Math.max(page, 0), pageCount - 1)
  const start = current * size
  const items = list.slice(start, start + size)
  return {
    items,
    page: current,
    pageCount,
    from: items.length === 0 ? 0 : start + 1,
    to: start + items.length,
    count: list.length,
  }
}
