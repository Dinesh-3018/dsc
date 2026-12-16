import { ShortcutHelp } from "@/components/ShortcutHelp"
import { ThemeToggle } from "@/components/ThemeToggle"

export function AppHeader() {
  return (
    <div className="flex h-10 items-center">
      <p className="truncate font-semibold tracking-tight">
        Dscribe{" "}
        <span className="font-normal text-muted-foreground">
          Payment Platform
        </span>
      </p>
      <div className="-mr-2.5 ml-auto flex shrink-0">
        <ShortcutHelp />
        <ThemeToggle />
      </div>
    </div>
  )
}
