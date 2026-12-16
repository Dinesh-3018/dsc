import type { Checkout } from "@/hooks/useCheckout"
import { useOnlineStatus } from "@/hooks/useOnlineStatus"
import { useShortcuts, type Bindings } from "@/hooks/useShortcuts"
import { useThemeToggle } from "@/hooks/useThemeToggle"
import {
  selectSelectedTransaction,
  usePaymentStore,
} from "@/store/paymentStore"
import { useSettingsStore } from "@/store/settingsStore"
import { focusInView } from "@/utils/focus"
import { canRetry } from "@/utils/retry"

function focusHistory() {
  focusInView(
    document.querySelector<HTMLElement>("[data-history-row]") ??
      document.getElementById("history-title")
  )
}

/** Connects the keys to the same actions as the buttons on screen. */
export function useCheckoutShortcuts(checkout: Checkout) {
  const { status, transaction } = checkout
  const toggleTheme = useThemeToggle()
  const isOnline = useOnlineStatus()
  const isHelpOpen = useSettingsStore((state) => state.isShortcutHelpOpen)
  const openHelp = useSettingsStore((state) => state.setShortcutHelpOpen)
  const isDetailsOpen = usePaymentStore((state) => state.isDetailsOpen)
  const selected = usePaymentStore(selectSelectedTransaction)

  // The payment that R and C act on is the one the user is looking at.
  const onScreen = status === "idle" ? undefined : transaction
  const target = isDetailsOpen ? selected : onScreen

  const bindings: Bindings = { d: toggleTheme }
  if (!isHelpOpen && target && status !== "processing" && canRetry(target)) {
    if (isOnline) bindings.r = () => checkout.retry(target)
    bindings.c = () => checkout.changeCard(target)
  }
  if (!isHelpOpen && !isDetailsOpen) {
    bindings.h = focusHistory
    bindings["?"] = () => openHelp(true)
    if (status !== "processing") {
      // With an untouched form there is nothing to reset, so just go to it.
      bindings.n = transaction
        ? checkout.startNew
        : () => focusInView(document.getElementById("amount"))
    }
  }

  useShortcuts(bindings)
}
