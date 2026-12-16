import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Kbd } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { useSettingsStore } from "@/store/settingsStore"
import { SHORTCUTS } from "@/utils/shortcuts"

export function ShortcutHelp() {
  const {
    shortcutsEnabled,
    isShortcutHelpOpen,
    setShortcutsEnabled,
    setShortcutHelpOpen,
  } = useSettingsStore()

  return (
    <Dialog open={isShortcutHelpOpen} onOpenChange={setShortcutHelpOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Keyboard shortcuts"
            className="pointer-coarse:hidden"
          />
        }
      >
        <Kbd className="text-foreground">?</Kbd>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100svh-2rem)] gap-4 overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold tracking-tight">
            Keyboard shortcuts
          </DialogTitle>
          <DialogDescription>
            Letters work when you are not typing in a field.
          </DialogDescription>
        </DialogHeader>
        <dl>
          {SHORTCUTS.map(({ keys, label }) => (
            <div
              key={keys}
              className="flex items-center justify-between gap-6 py-1.5"
            >
              <dt>{label}</dt>
              <dd>
                <Kbd className="text-foreground">{keys}</Kbd>
              </dd>
            </div>
          ))}
        </dl>
        <Separator />
        <div className="flex items-center justify-between gap-6">
          <Label htmlFor="shortcuts-enabled">Use letter shortcuts</Label>
          <Switch
            id="shortcuts-enabled"
            checked={shortcutsEnabled}
            onCheckedChange={setShortcutsEnabled}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
