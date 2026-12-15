import { Star } from "lucide-react"

import { cn } from "@/lib/utils"

/** Read-only 1–5 rating. For choosing a rating use RatingScale. */
export function Stars({
  value,
  label,
  size = 14,
  tone = "teal",
  className,
}: {
  value: number
  /** Accessible text, e.g. "Quality 4 of 5". */
  label: string
  size?: number
  tone?: "teal" | "primary"
  className?: string
}) {
  return (
    <span role="img" aria-label={label} className={cn("inline-flex gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          size={size}
          strokeWidth={1.5}
          className={
            n <= value
              ? tone === "teal"
                ? "fill-teal text-teal"
                : "fill-primary text-primary"
              : "text-border-strong"
          }
        />
      ))}
    </span>
  )
}
