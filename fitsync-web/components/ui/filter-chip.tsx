"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

// Filter buttons above lists (Community "All / Active / Upcoming", Programs
// levels, Support "All / Complaints / Feedback"). Pressed = white pill.
// Wrap a set in <FilterChipGroup label="Filter challenges">.

type FilterChipProps = Omit<React.ComponentProps<"button">, "aria-pressed"> & {
  pressed: boolean
  count?: number
}

function FilterChip({ pressed, count, className, children, type = "button", ...props }: FilterChipProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cn(
        "inline-flex h-[38px] shrink-0 items-center gap-2 rounded-full border px-4 text-sm whitespace-nowrap transition-colors duration-150",
        pressed
          ? "border-foreground bg-foreground font-semibold text-background"
          : "border-border-strong bg-transparent font-medium text-soft-foreground hover:border-border-hover hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
      {count !== undefined && (
        <span className={cn("text-xs", pressed ? "text-background/70" : "text-muted-foreground")}>{count}</span>
      )}
    </button>
  )
}

function FilterChipGroup({ label, className, ...props }: React.ComponentProps<"div"> & { label: string }) {
  return <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)} {...props} />
}

export { FilterChip, FilterChipGroup }
export type { FilterChipProps }
