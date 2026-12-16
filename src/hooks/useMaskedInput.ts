import { useLayoutEffect, useReducer, useRef, type ChangeEvent } from "react"

interface MaskedInputOptions {
  /** The formatted text currently shown. */
  display: string
  /** Matches the characters the user owns, as opposed to separators. */
  keep: RegExp
  onText: (text: string, deleting: boolean) => void
}

/**
 * Lets an input format itself while typing without the caret jumping to the
 * end, and makes Backspace and Delete step over separators.
 */
export function useMaskedInput({ display, keep, onText }: MaskedInputOptions) {
  const ref = useRef<HTMLInputElement>(null)
  const caret = useRef<number | null>(null)
  const [, refresh] = useReducer((count: number) => count + 1, 0)

  const isKept = (char: string) => keep.test(char)
  const strip = (text: string) => [...text].filter(isKept).join("")

  useLayoutEffect(() => {
    const input = ref.current
    if (!input || caret.current === null) return
    const target = caret.current
    caret.current = null
    if (document.activeElement !== input) return

    let position = 0
    let seen = 0
    while (position < input.value.length && seen < target) {
      if (isKept(input.value[position])) seen++
      position++
    }
    input.setSelectionRange(position, position)
  })

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const { value, selectionStart } = event.target
    const { inputType = "" } = event.nativeEvent as InputEvent
    const deleting = inputType.startsWith("delete")
    let text = value
    let position = selectionStart ?? value.length

    const onlySeparatorRemoved =
      deleting && value !== display && strip(value) === strip(display)
    if (onlySeparatorRemoved) {
      const forward = inputType === "deleteContentForward"
      const index = forward ? position : position - 1
      text = value.slice(0, index) + value.slice(index + 1)
      if (!forward) position = index
    }

    caret.current =
      position >= text.length
        ? Number.MAX_SAFE_INTEGER
        : strip(text.slice(0, position)).length
    onText(text, deleting)
    refresh()
  }

  return { ref, value: display, onChange }
}
