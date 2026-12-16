import { create } from "zustand"
import { persist } from "zustand/middleware"

import { createSafeStorage } from "@/utils/storage"

interface SettingsState {
  shortcutsEnabled: boolean
  isShortcutHelpOpen: boolean
  setShortcutsEnabled: (enabled: boolean) => void
  setShortcutHelpOpen: (open: boolean) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      shortcutsEnabled: true,
      isShortcutHelpOpen: false,
      setShortcutsEnabled: (shortcutsEnabled) => set({ shortcutsEnabled }),
      setShortcutHelpOpen: (isShortcutHelpOpen) => set({ isShortcutHelpOpen }),
    }),
    {
      name: "settings",
      storage: createSafeStorage(),
      partialize: ({ shortcutsEnabled }) => ({ shortcutsEnabled }),
    }
  )
)
