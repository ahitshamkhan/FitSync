"use client"

import { useId, useState, type KeyboardEvent } from "react"
import { cn } from "@/lib/utils"
import { ChartTooltip, linear, nextIndex, type Tick } from "./chart-utils"

export type LinePoint = {
  /** Short x-axis label, e.g. "Tue 8" or "1 Dec". */
  label: string
  /** null = not logged: the line breaks and a gap marker is drawn. */
  value: number | null
  /** Tooltip / table text, e.g. "Tue 8 Dec · 10,240 steps". */
  tooltip: string
  /** Text drawn above the point when `valueLabels` is on. */
  valueLabel?: string
}

export interface LineChartProps {
  /** Accessible summary of the whole chart. */
  title: string
  /** Name of the main series, used in the legend and table. */
  seriesLabel: string
  points: LinePoint[]
  /** Optional comparison series (e.g. last week), drawn grey and thin. */
  compare?: { label: string; values: (number | null)[] }
  /** Dashed goal / target line with a label at the right end. */
  reference?: { value: number; label: string }
  yTicks: Tick[]
  yMin?: number
  yMax?: number
  /** Show a value label above every point (weight chart). */
  valueLabels?: boolean
  /** Draw the last point bigger and filled (the latest reading). */
  emphasizeLast?: boolean
  /** Index whose x label is highlighted (today). */
  highlightIndex?: number
  /** Show every n-th x label only (long ranges). */
  labelEvery?: number
  /** Text written on a gap for missing days. */
  gapLabel?: string
  showLegend?: boolean
  width?: number
  height?: number
  className?: string
}

const PAD = { left: 48, right: 20, top: 24, bottom: 44 }

export function LineChart({
  title,
  seriesLabel,
  points,
  compare,
  reference,
  yTicks,
  yMin,
  yMax,
  valueLabels = false,
  emphasizeLast = false,
  highlightIndex,
  labelEvery = 1,
  gapLabel = "Not logged",
  showLegend = Boolean(compare || reference),
  width = 760,
  height = 280,
  className,
}: LineChartProps) {
  const gradientId = useId()
  const [active, setActive] = useState<number | null>(null)

  const n = points.length
  const plotRight = width - PAD.right
  const baseline = height - PAD.bottom
  const tickValues = yTicks.map((t) => t.value)
  const lo = yMin ?? Math.min(...tickValues)
  const hi = yMax ?? Math.max(...tickValues)
  const x = linear(0, Math.max(n - 1, 1), PAD.left, plotRight)
  const y = linear(lo, hi, baseline, PAD.top)

  const segments = toSegments(points.map((p) => p.value))
  const compareSegments = compare ? toSegments(compare.values) : []
  // Dots on every point while there is room; long ranges only mark single-day segments.
  const showDots = n <= 14
  const lone = new Set(segments.filter((seg) => seg.length === 1).map((seg) => seg[0]))
  const gaps = toGaps(points.map((p) => p.value))
  const slot = n > 1 ? (plotRight - PAD.left) / (n - 1) : plotRight - PAD.left

  function onKeyDown(e: KeyboardEvent<SVGSVGElement>) {
    const next = nextIndex(e.key, active, n)
    if (next === undefined) {
      if (e.key === "Escape") setActive(null)
      return
    }
    e.preventDefault()
    setActive(next)
  }

  const activePoint = active !== null ? points[active] : null

  return (
    <figure className={cn("flex flex-col gap-3", className)}>
      {showLegend && (
        <ChartLegend seriesLabel={seriesLabel} compareLabel={compare?.label} referenceLabel={reference?.label} />
      )}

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
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: "var(--primary)", stopOpacity: 0.28 }} />
            <stop offset="1" style={{ stopColor: "var(--primary)", stopOpacity: 0 }} />
          </linearGradient>
        </defs>

        {/* grid + y labels */}
        {yTicks.map((t) => (
          <g key={t.value} aria-hidden="true">
            <line x1={PAD.left} x2={plotRight} y1={y(t.value)} y2={y(t.value)} className="stroke-chart-grid" />
            <text x={PAD.left - 10} y={y(t.value) + 4} textAnchor="end" fontSize={11} className="fill-muted-foreground">
              {t.label}
            </text>
          </g>
        ))}

        {/* missing-day markers */}
        {gaps.map((g) => {
          const gx = (x(g.from) + x(g.to)) / 2
          return (
            <g key={g.from} aria-hidden="true">
              <line x1={gx} x2={gx} y1={PAD.top} y2={baseline} strokeDasharray="4 4" className="stroke-border" />
              {showDots && (
                <text x={gx} y={baseline - 12} textAnchor="middle" fontSize={11} className="fill-subtle-foreground">
                  {gapLabel}
                </text>
              )}
            </g>
          )
        })}

        {/* reference / goal line */}
        {reference && (
          <g aria-hidden="true">
            <line
              x1={PAD.left}
              x2={plotRight}
              y1={y(reference.value)}
              y2={y(reference.value)}
              strokeWidth={1.5}
              strokeDasharray="6 6"
              className="stroke-teal"
            />
            <text x={plotRight} y={y(reference.value) - 8} textAnchor="end" fontSize={11} fontWeight={600} className="fill-teal-text">
              {reference.label}
            </text>
          </g>
        )}

        {/* comparison series */}
        {compareSegments.map((seg) => (
          <polyline
            key={`c${seg[0]}`}
            aria-hidden="true"
            points={seg.map((i) => `${x(i)},${y(compare!.values[i] as number)}`).join(" ")}
            fill="none"
            strokeWidth={1.5}
            strokeLinejoin="round"
            strokeLinecap="round"
            className="stroke-disabled-foreground"
          />
        ))}

        {/* main series: area wash + line */}
        {segments.map((seg) => {
          const line = seg.map((i) => `${x(i)},${y(points[i].value as number)}`).join(" ")
          const area =
            seg.length > 1 ? `${x(seg[0])},${baseline} ${line} ${x(seg[seg.length - 1])},${baseline}` : null
          return (
            <g key={`s${seg[0]}`} aria-hidden="true">
              {area && <polygon points={area} fill={`url(#${gradientId})`} />}
              <polyline
                points={line}
                fill="none"
                strokeWidth={2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
                className="stroke-primary"
              />
            </g>
          )
        })}

        {/* points, value labels, x labels */}
        {points.map((p, i) => {
          const last = emphasizeLast && i === n - 1
          const isActive = active === i
          const showX = (n - 1 - i) % labelEvery === 0
          const highlighted = i === highlightIndex || last
          return (
            <g key={i} aria-hidden="true">
              {p.value !== null && (showDots || isActive || last || lone.has(i)) && (
                <circle
                  cx={x(i)}
                  cy={y(p.value)}
                  r={last ? 6 : 4}
                  strokeWidth={2.5}
                  className={cn("stroke-primary", last ? "fill-primary" : "fill-background")}
                />
              )}
              {p.value !== null && valueLabels && p.valueLabel && (
                <text
                  x={x(i)}
                  y={y(p.value) - 12}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={last ? 700 : 500}
                  className={last ? "fill-foreground" : "fill-muted-foreground"}
                >
                  {p.valueLabel}
                </text>
              )}
              {showX && (
                <text
                  x={x(i)}
                  y={baseline + 24}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={highlighted ? 600 : 400}
                  className={highlighted ? "fill-foreground" : "fill-muted-foreground"}
                >
                  {p.label}
                </text>
              )}
            </g>
          )
        })}

        {/* crosshair + tooltip */}
        {activePoint && active !== null && (
          <g aria-hidden="true" pointerEvents="none">
            <line
              x1={x(active)}
              x2={x(active)}
              y1={PAD.top}
              y2={baseline}
              strokeDasharray="3 4"
              className="stroke-border-strong"
            />
            <ChartTooltip
              x={x(active)}
              y={activePoint.value !== null ? y(activePoint.value) : baseline - 20}
              text={activePoint.tooltip}
              minX={0}
              maxX={width}
            />
          </g>
        )}

        {/* hit targets: one full-height column per point */}
        {points.map((_, i) => (
          <rect
            key={`hit${i}`}
            x={x(i) - slot / 2}
            y={PAD.top}
            width={Math.max(slot, 24)}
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
        <thead>
          <tr>
            <th scope="col">Point</th>
            <th scope="col">{seriesLabel}</th>
            {compare && <th scope="col">{compare.label}</th>}
          </tr>
        </thead>
        <tbody>
          {points.map((p, i) => (
            <tr key={i}>
              <th scope="row">{p.label}</th>
              <td>{p.value === null ? gapLabel : p.tooltip}</td>
              {compare && <td>{compare.values[i] ?? gapLabel}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {reference && <p className="sr-only">{reference.label}</p>}
    </figure>
  )
}

/** Line keys for a LineChart; pages can place it in the card header instead. */
export function ChartLegend({
  seriesLabel,
  compareLabel,
  referenceLabel,
}: {
  seriesLabel: string
  compareLabel?: string
  referenceLabel?: string
}) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-meta text-soft-foreground">
      <li className="flex items-center gap-2">
        <span aria-hidden="true" className="h-[3px] w-3.5 rounded-full bg-primary" />
        {seriesLabel}
      </li>
      {compareLabel && (
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-disabled-foreground" />
          {compareLabel}
        </li>
      )}
      {referenceLabel && (
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="w-3.5 border-t-2 border-dashed border-teal" />
          {referenceLabel}
        </li>
      )}
    </ul>
  )
}

/** Groups indexes of consecutive non-null values into line segments. */
function toSegments(values: (number | null)[]) {
  const out: number[][] = []
  let cur: number[] = []
  values.forEach((v, i) => {
    if (v === null) {
      if (cur.length) out.push(cur)
      cur = []
    } else cur.push(i)
  })
  if (cur.length) out.push(cur)
  return out
}

/** Runs of null values, used to draw "Not logged" markers. */
function toGaps(values: (number | null)[]) {
  const out: { from: number; to: number }[] = []
  let start: number | null = null
  values.forEach((v, i) => {
    if (v === null && start === null) start = i
    if (v !== null && start !== null) {
      out.push({ from: start, to: i - 1 })
      start = null
    }
  })
  if (start !== null) out.push({ from: start, to: values.length - 1 })
  return out
}
