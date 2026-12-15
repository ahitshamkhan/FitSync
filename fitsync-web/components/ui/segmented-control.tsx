"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// The designs' pill switcher (.seg-b): "7 days / 30 days", "1M / 3M / 6M / All".
// Built on Radix ToggleGroup (single): arrow keys move between options and
// exactly one option stays selected.

type SegmentedOption<T extends string> = { value: T; label: React.ReactNode; disabled?: boolean }

type SegmentedControlProps<T extends string> = {
  /** Accessible name, e.g. "Chart range". */
  label: string
  options: SegmentedOption<T>[]
  value: T
  onValueChange: (value: T) => void
  size?: "sm" | "md"
  className?: string
}

function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onValueChange,
  size = "md",
  className,
}: SegmentedControlProps<T>) {
  return (
    <ToggleGroupPrimitive.Root
      type="single"
      aria-label={label}
      value={value}
      // Radix sends "" when the selected item is clicked again; keep the selection.
      onValueChange={(v) => v && onValueChange(v as T)}
      className={cn(
        "inline-flex gap-0.5 rounded-full border border-border bg-sunken p-[3px]",
        className
      )}
    >
      {options.map((o) => (
        <ToggleGroupPrimitive.Item
          key={o.value}
          value={o.value}
          disabled={o.disabled}
          className={cn(
            "rounded-full font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground disabled:cursor-not-allowed disabled:text-disabled-foreground",
            "data-[state=on]:bg-selected data-[state=on]:font-semibold data-[state=on]:text-foreground",
            size === "md" ? "h-9 px-4 text-meta" : "h-8 px-3.5 text-xs"
          )}
        >
          {o.label}
        </ToggleGroupPrimitive.Item>
      ))}
    </ToggleGroupPrimitive.Root>
  )
}

export { SegmentedControl }
export type { SegmentedControlProps, SegmentedOption }
