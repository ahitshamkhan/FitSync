"use client"

import * as React from "react"
import { Star } from "lucide-react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// 1–5 choice, used two ways in the designs:
// - "star":  Give feedback (big stars; all stars up to the choice light up)
// - "scale": Coach check-in energy / sleep quality (numbered tiles, chosen one teal)
// It is a radio group: one value, arrow keys move between options.

type RatingScaleProps = {
  /** Accessible name, e.g. "Rating" or "Energy this week". */
  label: string
  value: number | null
  onValueChange: (value: number) => void
  variant?: "star" | "scale"
  /** Spoken name per value, e.g. ["Very poor", …, "Excellent"]. */
  valueLabels?: [string, string, string, string, string]
  invalid?: boolean
  id?: string
  describedBy?: string
  className?: string
}

const DEFAULT_LABELS: [string, string, string, string, string] = ["1", "2", "3", "4", "5"]

function RatingScale({
  label,
  value,
  onValueChange,
  variant = "scale",
  valueLabels = DEFAULT_LABELS,
  invalid = false,
  id,
  describedBy,
  className,
}: RatingScaleProps) {
  return (
    <RadioGroupPrimitive.Root
      id={id}
      aria-label={label}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      orientation="horizontal"
      loop
      value={value ? String(value) : ""}
      onValueChange={(v) => onValueChange(Number(v))}
      className={cn("flex", variant === "star" ? "gap-1" : "grid grid-cols-5 gap-2", className)}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const lit = value !== null && n <= value
        const selected = value === n
        return (
          <RadioGroupPrimitive.Item
            key={n}
            value={String(n)}
            aria-label={valueLabels[n - 1]}
            className={cn(
              "flex items-center justify-center transition-[transform,background-color,border-color] duration-150",
              variant === "star"
                ? "size-14 rounded-2xl hover:scale-110 sm:size-[72px]"
                : cn(
                    "h-[52px] rounded-xl border font-heading text-xl font-bold",
                    selected
                      ? "border-teal bg-teal/20 text-foreground"
                      : "border-transparent bg-teal/12 text-soft-foreground hover:border-teal/50",
                    invalid && !value && "border-destructive"
                  )
            )}
          >
            {variant === "star" ? (
              <Star
                aria-hidden="true"
                className={cn(
                  "size-10 sm:size-12",
                  lit ? "fill-primary text-primary" : "fill-transparent text-border-strong"
                )}
                strokeWidth={1.5}
              />
            ) : (
              <span aria-hidden="true">{n}</span>
            )}
          </RadioGroupPrimitive.Item>
        )
      })}
    </RadioGroupPrimitive.Root>
  )
}

export { RatingScale }
export type { RatingScaleProps }
