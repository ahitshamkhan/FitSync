"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import { CountBadge } from "@/components/ui/badge"

// Section tabs drawn as links in the designs (Progress, Workouts, My coach,
// Community). Each tab is its own route; this marks the current one with
// aria-current="page" and the orange underline.

type SectionTab = {
  href: string
  label: string
  /** Unread count shown as a red badge (e.g. Messages). */
  count?: number
  countLabel?: string
}

type SectionTabsProps = {
  /** Accessible name of the nav, e.g. "Progress sections". */
  label: string
  tabs: SectionTab[]
  className?: string
}

function SectionTabs({ label, tabs, className }: SectionTabsProps) {
  const pathname = usePathname()

  return (
    <nav aria-label={label} className={cn("flex gap-7 overflow-x-auto border-b border-border", className)}>
      {tabs.map((tab) => {
        const active = pathname === tab.href
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "-mb-px inline-flex h-11 shrink-0 items-center gap-2 border-b-2 px-1 text-lead font-semibold whitespace-nowrap no-underline transition-colors duration-150",
              active
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
            {tab.count ? <CountBadge count={tab.count} label={tab.countLabel} /> : null}
          </Link>
        )
      })}
    </nav>
  )
}

export { SectionTabs }
export type { SectionTab, SectionTabsProps }
