import { cn } from "@/lib/utils"
import { linear } from "./chart-utils"

export interface SparklineProps {
  /** null = not logged (drawn as a short stub). */
  values: (number | null)[]
  /** Accessible summary, e.g. "Steps over the last 7 days, today 6,840". */
  label: string
  variant?: "bars" | "line"
  /** Colour the last value orange (today). */
  highlightLast?: boolean
  height?: number
  /** Bar width in px; the gap grows with it. */
  barWidth?: number
  /** "zero": heights start at 0. "range": stretched between the lowest and highest value (clock times). */
  scale?: "zero" | "range"
  tone?: "neutral" | "teal"
  className?: string
}

/**
 * Tiny trend graphic for stat tiles. Bars: 6px wide, radius 3, gap 4
 * (Activity tiles). Line: 2px stroke with an end dot.
 */
export function Sparkline({
  values,
  label,
  variant = "bars",
  highlightLast = true,
  height = 36,
  barWidth = 6,
  scale = "zero",
  tone = "neutral",
  className,
}: SparklineProps) {
  const present = values.filter((v): v is number => v !== null)
  const max = Math.max(...present, 1)

  if (variant === "line") {
    const width = 150
    const x = linear(0, Math.max(values.length - 1, 1), 5, width - 5)
    const y = linear(Math.min(...present), max, height - 5, 5)
    const pts = values
      .map((v, i) => (v === null ? null : `${x(i)},${y(v)}`))
      .filter(Boolean)
      .join(" ")
    const last = values.length - 1
    const lastValue = values[last]
    return (
      <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} width={width} height={height} className={cn("overflow-visible", className)}>
        <polyline points={pts} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className={tone === "teal" ? "stroke-teal" : "stroke-primary"} />
        {highlightLast && lastValue != null && (
          <circle cx={x(last)} cy={y(lastValue)} r={4} strokeWidth={2.5} className="fill-background stroke-primary" />
        )}
      </svg>
    )
  }

  const barW = barWidth
  const gap = barWidth > 8 ? 5 : 4
  const low = scale === "range" ? Math.min(...present) : 0
  const width = values.length * barW + (values.length - 1) * gap
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} width={width} height={height} className={className}>
      {values.map((v, i) => {
        const h = v === null ? 4 : Math.max(((v - low) / (max - low || 1)) * (height - (low ? 8 : 0)) + (low ? 8 : 0), 4)
        const isLast = i === values.length - 1
        return (
          <rect
            key={i}
            x={i * (barW + gap)}
            y={height - h}
            width={barW}
            height={h}
            rx={3}
            className={cn(
              v === null ? "fill-border" : highlightLast && isLast ? "fill-primary" : tone === "teal" ? "fill-teal opacity-55" : "fill-border-strong",
            )}
          />
        )
      })}
    </svg>
  )
}
