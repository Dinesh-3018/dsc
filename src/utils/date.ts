const SHORT = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
})

const FULL = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "medium",
})

const TIME = new Intl.DateTimeFormat(undefined, { timeStyle: "medium" })

export const formatShortDate = (iso: string) => SHORT.format(new Date(iso))
export const formatFullDate = (iso: string) => FULL.format(new Date(iso))
export const formatTime = (iso: string) => TIME.format(new Date(iso))
