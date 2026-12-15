import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Goal and challenge progress: 10px track (#26262B) with a coloured fill.
// Native role="progressbar" semantics; pass `label` so screen readers know what it measures.

const fillVariants = cva("h-full rounded-full transition-[width] duration-500", {
  variants: {
    tone: {
      primary: "bg-primary",
      teal: "bg-teal",
      warning: "bg-warning",
      destructive: "bg-destructive",
    },
  },
  defaultVariants: { tone: "primary" },
})

type ProgressBarProps = Omit<React.ComponentProps<"div">, "children"> &
  VariantProps<typeof fillVariants> & {
    /** 0–max. Values outside the range are clamped. */
    value: number
    max?: number
    label: string
    /** Human text for screen readers, e.g. "8,430 of 10,000 steps". */
    valueText?: string
    size?: "sm" | "md"
  }

function ProgressBar({
  value,
  max = 100,
  label,
  valueText,
  tone,
  size = "md",
  className,
  ...props
}: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(max, Math.max(0, value))}
      aria-valuetext={valueText}
      className={cn(
        "w-full overflow-hidden rounded-full bg-accent-strong",
        size === "md" ? "h-2.5" : "h-2",
        className
      )}
      {...props}
    >
      <div className={fillVariants({ tone })} style={{ width: `${pct}%` }} />
    </div>
  )
}

export { ProgressBar }
export type { ProgressBarProps }
