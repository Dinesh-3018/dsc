import { useEffect, useRef } from "react"

import { useSettingsStore } from "@/store/settingsStore"
import { isTyping, type ShortcutKey } from "@/utils/shortcuts"

export type Bindings = Partial<Record<ShortcutKey, () => void>>

/** Runs single key shortcuts, unless the user is typing or turned them off. */
export function useShortcuts(bindings: Bindings) {
  const enabled = useSettingsStore((state) => state.shortcutsEnabled)
  const latest = useRef(bindings)

  useEffect(() => {
    latest.current = bindings
  })

  useEffect(() => {
    if (!enabled) return

    function onKeyDown(event: KeyboardEvent) {
      const hasModifier = event.metaKey || event.ctrlKey || event.altKey
      if (event.defaultPrevented || event.repeat || hasModifier) return
      if (isTyping(event.target)) return

      const run = latest.current[event.key.toLowerCase() as ShortcutKey]
      if (!run) return
      event.preventDefault()
      run()
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [enabled])
}
