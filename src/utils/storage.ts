import { createJSONStorage, type StateStorage } from "zustand/middleware"

/**
 * localStorage throws when it is full or blocked. That must never stop a
 * payment, so the app then carries on and only the saving is skipped.
 */
export const safeStorage: StateStorage = {
  getItem: (key) => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value)
    } catch {
      // Nothing to do: the value still lives in memory until a refresh.
    }
  },
  removeItem: (key) => {
    try {
      localStorage.removeItem(key)
    } catch {
      // Same as above.
    }
  },
}

export const createSafeStorage = <T>() =>
  createJSONStorage<T>(() => safeStorage)
