"use client"

import { ChevronDown, Globe, Moon } from "lucide-react"

import { IconButton } from "@/components/ui/icon-button"
import { toast } from "@/components/ui/toast"

/** Language and theme buttons on the auth pages. Only English + dark exist for now. */
export function AuthHeaderActions() {
  return (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        aria-label="Language: English"
        onClick={() => toast("More languages are coming soon", "info")}
        className="flex h-11 items-center gap-2 rounded-xl border border-border bg-secondary px-3.5 text-sm font-semibold text-foreground transition-colors hover:border-border-strong hover:bg-accent"
      >
        <Globe aria-hidden="true" size={18} />
        EN
        <ChevronDown aria-hidden="true" size={16} className="text-muted-foreground" />
      </button>
      <IconButton label="Switch to light theme" onClick={() => toast("Light theme is not available yet", "info")}>
        <Moon aria-hidden="true" />
      </IconButton>
    </div>
  )
}
