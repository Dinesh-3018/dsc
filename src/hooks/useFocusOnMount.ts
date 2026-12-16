import { useEffect, useRef } from "react"

import { focusInView } from "@/utils/focus"

/**
 * Moves focus to a heading when its screen replaces another one, so keyboard
 * and screen reader users land on the new content and not at the page top.
 */
export function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => focusInView(ref.current), [])
  return ref
}
