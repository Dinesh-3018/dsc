import { cn } from "cn"

import { Kbd } from "@/components/ui/kbd"
import { useSettingsStore } from "@/store/settingsStore"

interface ShortcutHintProps {
  keys: string
  className?: string
}

/** The key printed on a button. Hidden on touch screens, where it is no use. */
export function ShortcutHint({ keys, className }: ShortcutHintProps) {
  const enabled = useSettingsStore((state) => state.shortcutsEnabled)
  if (!enabled) return null
  return (
    <Kbd
      aria-hidden="true"
      className={cn("ml-1.5 pointer-coarse:hidden", className)}
    >
      {keys}
    </Kbd>
  )
}
