import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@/components/ui/button"
import { THEME_TOGGLE_ID, useThemeToggle } from "@/hooks/useThemeToggle"

const ICON_CLASS = "animate-in duration-700 fade-in spin-in-90 zoom-in-50"

export function ThemeToggle() {
  const toggleTheme = useThemeToggle()
  return (
    <Button
      id={THEME_TOGGLE_ID}
      variant="ghost"
      size="icon-lg"
      aria-label="Switch between light and dark"
      onClick={toggleTheme}
    >
      <HugeiconsIcon
        icon={Moon02Icon}
        strokeWidth={2}
        className={`${ICON_CLASS} dark:hidden`}
      />
      <HugeiconsIcon
        icon={Sun03Icon}
        strokeWidth={2}
        className={`${ICON_CLASS} hidden dark:block`}
      />
    </Button>
  )
}
