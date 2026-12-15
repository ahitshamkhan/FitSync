"use client"

import { useState, type KeyboardEvent } from "react"
import { cn } from "@/lib/utils"
import { ChartTooltip, linear, nextIndex, type Tick } from "./chart-utils"

export type BarTone = "teal" | "warning" | "primary" | "muted"

export type BarDatum = {
  /** x-axis label, e.g. "Mon 7". */
  label: string
  /** null = not logged; a dash is drawn instead of a bar. */
  value: number | null
  /** Tooltip / table text, e.g. "Mon 7 Dec · 7h 05m". */
  tooltip: string
  /** Label drawn above the bar when `valueLabels` is on, e.g. "6h 30m · short". */
  valueLabel?: string
  tone?: BarTone
  /** Hide this bar's x label (long ranges show a few labels only). */
  hideLabel?: boolean
  /** Bold x label (last night, today). */
  highlight?: boolean
}

export interface BarChartProps {
  title: string
  bars: BarDatum[]
  yTicks: Tick[]
  yMax?: number
  /** Shaded recommended range, e.g. 7–9 h of sleep. */
  band?: { from: number; to: number; label: string }
  valueLabels?: boolean
  width?: number
  height?: number
  className?: string
}

const PAD = { left: 44, right: 12, top: 28, bottom: 38 }

const TONE: Record<BarTone, string> = {
  teal: "fill-teal opacity-80",
  warning: "fill-warning",
  primary: "fill-primary",
  muted: "fill-border-strong",
}

const LABEL_TONE: Record<BarTone, string> = {
  teal: "fill-soft-foreground",
  warning: "fill-warning",
  primary: "fill-primary",
  muted: "fill-muted-foreground",
}

export function BarChart({
  title,
  bars,
  yTicks,
  yMax,
  band,
  valueLabels = false,
  width = 640,
  height = 260,
  className,
}: BarChartProps) {
  const [active, setActive] = useState<number | null>(null)

  const n = bars.length
  const plotRight = width - PAD.right
  const baseline = height - PAD.bottom
  const hi = yMax ?? Math.max(...yTicks.map((t) => t.value))
  const y = linear(0, hi, baseline, PAD.top)
  const slot = (plotRight - PAD.left) / Math.max(n, 1)
  const barW = Math.min(34, slot * 0.6)
  const radius = Math.min(8, barW / 2)
  const cx = (i: number) => PAD.left + slot * i + slot / 2

  function onKeyDown(e: KeyboardEvent<SVGSVGElement>) {
    const next = nextIndex(e.key, active, n)
    if (next === undefined) {
      if (e.key === "Escape") setActive(null)
      return
    }
    e.preventDefault()
    setActive(next)
  }

  const activeBar = active !== null ? bars[active] : null

  return (
    <figure className={cn("flex flex-col", className)}>
      <svg
        role="img"
        aria-label={title}
        viewBox={`0 0 ${width} ${height}`}
        className="block h-auto w-full overflow-visible rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
      >
        {band && (
          <g aria-hidden="true">
            <rect
              x={PAD.left}
              y={y(band.to)}
              width={plotRight - PAD.left}
              height={y(band.from) - y(band.to)}
              className="fill-teal/10"
            />
            {[band.from, band.to].map((v) => (
              <line
                key={v}
                x1={PAD.left}
                x2={plotRight}
                y1={y(v)}
                y2={y(v)}
                strokeDasharray="4 4"
                className="stroke-teal/50"
              />
            ))}
            <text x={plotRight} y={y(band.to) - 8} textAnchor="end" fontSize={11} fontWeight={600} className="fill-teal-text">
              {band.label}
            </text>
          </g>
        )}

        {yTicks.map((t) => (
          <text
            key={t.value}
            aria-hidden="true"
            x={PAD.left - 10}
            y={y(t.value) + 4}
            textAnchor="end"
            fontSize={11}
            className="fill-muted-foreground"
          >
            {t.label}
          </text>
        ))}
        <line aria-hidden="true" x1={PAD.left} x2={plotRight} y1={baseline} y2={baseline} className="stroke-border" />

        {bars.map((b, i) => {
          const tone = b.tone ?? "teal"
          const top = b.value !== null ? y(b.value) : baseline
          return (
            <g key={i} aria-hidden="true">
              {b.value === null ? (
                <text x={cx(i)} y={baseline - 8} textAnchor="middle" fontSize={10} className="fill-subtle-foreground">
                  —
                </text>
              ) : (
                <path
                  d={roundedTop(cx(i) - barW / 2, top, barW, baseline - top, radius)}
                  className={cn(TONE[tone], "transition-opacity", active !== null && active !== i && "opacity-50")}
                />
              )}
              {valueLabels && b.value !== null && b.valueLabel && (
                <text
                  x={cx(i)}
                  y={top - 8}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={600}
                  className={LABEL_TONE[tone]}
                >
                  {b.valueLabel}
                </text>
              )}
              {!b.hideLabel && (
                <text x={cx(i)} y={baseline + 22} textAnchor="middle" fontSize={11} fontWeight={b.highlight ? 600 : 400} className={b.highlight ? "fill-foreground" : "fill-muted-foreground"}>
                  {b.label}
                </text>
              )}
            </g>
          )
        })}

        {activeBar && active !== null && (
          <ChartTooltip
            x={cx(active)}
            y={activeBar.value !== null ? y(activeBar.value) : baseline - 16}
            text={activeBar.tooltip}
            minX={0}
            maxX={width}
          />
        )}

        {bars.map((_, i) => (
          <rect
            key={`hit${i}`}
            x={PAD.left + slot * i}
            y={PAD.top}
            width={slot}
            height={baseline - PAD.top}
            fill="transparent"
            onPointerEnter={() => setActive(i)}
            onPointerDown={() => setActive(i)}
          />
        ))}
      </svg>

      {/* The wrapper is hidden, not the table: a table ignores the 1px sr-only width. */}
      <div className="sr-only">
      <table>
        <caption>{title}</caption>
        <tbody>
          {bars.map((b, i) => (
            <tr key={i}>
              <th scope="row">{b.label}</th>
              <td>{b.value === null ? "Not logged" : b.tooltip}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  )
}

/** Bar path with rounded top corners and a square baseline. */
function roundedTop(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, h, w / 2)
  return [
    `M${x},${y + h}`,
    `V${y + rr}`,
    `Q${x},${y} ${x + rr},${y}`,
    `H${x + w - rr}`,
    `Q${x + w},${y} ${x + w},${y + rr}`,
    `V${y + h}`,
    "Z",
  ].join(" ")
}
