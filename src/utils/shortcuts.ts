export type ShortcutKey = "d" | "n" | "r" | "c" | "h" | "?"

export const SHORTCUTS: { keys: string; label: string }[] = [
  { keys: "Enter", label: "Pay, when the form is complete" },
  { keys: "R", label: "Try a failed payment again" },
  { keys: "C", label: "Use another card after a failure" },
  { keys: "N", label: "Start a new payment" },
  { keys: "H", label: "Go to your transactions" },
  { keys: "D", label: "Switch between light and dark" },
  { keys: "?", label: "Show this list" },
  { keys: "Esc", label: "Close a window" },
]

const TYPING =
  "input, textarea, select, [contenteditable], [role=combobox], [role=listbox]"

/** Letters belong to the field while the user is typing or picking an option. */
export function isTyping(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(TYPING) !== null
}
