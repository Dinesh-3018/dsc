import { WifiOff01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function OfflineNotice() {
  return (
    <Alert>
      <HugeiconsIcon icon={WifiOff01Icon} strokeWidth={2} />
      <AlertTitle>You are offline</AlertTitle>
      <AlertDescription>
        Nothing has been sent. You can pay as soon as you are back online.
      </AlertDescription>
    </Alert>
  )
}
