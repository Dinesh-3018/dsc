import { useCallback } from "react"
import { flushSync } from "react-dom"

import { useTheme } from "@/components/ThemeProvider"
import { revealFrom } from "@/utils/themeReveal"

export const THEME_TOGGLE_ID = "theme-toggle"

/** Switches the theme with a circle growing out of the toggle button. */
export function useThemeToggle() {
  const { setTheme } = useTheme()

  return useCallback(() => {
    const isDark = document.documentElement.classList.contains("dark")
    revealFrom(document.getElementById(THEME_TOGGLE_ID), () =>
      flushSync(() => setTheme(isDark ? "light" : "dark"))
    )
  }, [setTheme])
}
