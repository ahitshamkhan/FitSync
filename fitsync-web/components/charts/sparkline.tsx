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
  className,
}: SparklineProps) {
  const present = values.filter((v): v is number => v !== null)
  const max = Math.max(...present, 1)

  if (variant === "line") {
    const width = 96
    const x = linear(0, Math.max(values.length - 1, 1), 3, width - 3)
    const y = linear(Math.min(...present), max, height - 3, 3)
    const pts = values
      .map((v, i) => (v === null ? null : `${x(i)},${y(v)}`))
      .filter(Boolean)
      .join(" ")
    const last = values.length - 1
    const lastValue = values[last]
    return (
      <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} width={width} height={height} className={cn("overflow-visible", className)}>
        <polyline points={pts} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-primary" />
        {highlightLast && lastValue != null && (
          <circle cx={x(last)} cy={y(lastValue)} r={3} strokeWidth={2} className="fill-primary stroke-card" />
        )}
      </svg>
    )
  }

  const barW = 6
  const gap = 4
  const width = values.length * barW + (values.length - 1) * gap
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} width={width} height={height} className={className}>
      {values.map((v, i) => {
        const h = v === null ? 4 : Math.max((v / max) * height, 4)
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
              v === null ? "fill-border" : highlightLast && isLast ? "fill-primary" : "fill-border-strong",
            )}
          />
        )
      })}
    </svg>
  )
}
