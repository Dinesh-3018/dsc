import { OfflineNotice } from "@/components/OfflineNotice"
import { ShortcutHint } from "@/components/ShortcutHint"
import { Button } from "@/components/ui/button"
import { useOnlineStatus } from "@/hooks/useOnlineStatus"

interface RetryButtonsProps {
  onRetry: () => void
  /** Left out when trying again already means entering a card. */
  onChangeCard?: () => void
}

export function RetryButtons({ onRetry, onChangeCard }: RetryButtonsProps) {
  const isOnline = useOnlineStatus()
  return (
    <div className="flex flex-col gap-2.5">
      {!isOnline && <OfflineNotice />}
      <Button
        size="lg"
        className="h-12 text-base"
        disabled={!isOnline}
        onClick={onRetry}
      >
        Try again
        <ShortcutHint keys="R" className="bg-white/20 text-current" />
      </Button>
      {onChangeCard && (
        <Button
          size="lg"
          variant="outline"
          className="h-12 text-base"
          onClick={onChangeCard}
        >
          Use another card
          <ShortcutHint keys="C" />
        </Button>
      )}
    </div>
  )
}
