/**
 * Small helpers shared by the hand-made SVG charts.
 * All colours come from design tokens through Tailwind classes
 * (stroke-primary, fill-muted-foreground…), never from hex values.
 */

export type Tick = { value: number; label: string }

/** Linear scale: maps a value in [d0, d1] onto [r0, r1]. */
export function linear(d0: number, d1: number, r0: number, r1: number) {
  const span = d1 - d0 || 1
  return (v: number) => r0 + ((v - d0) / span) * (r1 - r0)
}

/** Rough text width for 11–12px Inter, used to size tooltip boxes. */
export function textWidth(text: string, fontSize = 12) {
  return text.length * fontSize * 0.56
}

/**
 * Light tooltip pill drawn inside the SVG, matching the designs
 * (light box, dark 12px semibold text, radius 10). Clamped to the plot.
 */
export function ChartTooltip({
  x,
  y,
  text,
  minX,
  maxX,
}: {
  x: number
  y: number
  text: string
  minX: number
  maxX: number
}) {
  const w = textWidth(text) + 24
  const h = 28
  const left = Math.min(Math.max(x - w / 2, minX), maxX - w)
  const top = Math.max(y - h - 12, 2)
  return (
    <g aria-hidden="true" pointerEvents="none">
      <rect x={left} y={top} width={w} height={h} rx={10} className="fill-foreground" />
      <text
        x={left + w / 2}
        y={top + h / 2 + 4}
        textAnchor="middle"
        fontSize={12}
        fontWeight={600}
        className="fill-background"
      >
        {text}
      </text>
    </g>
  )
}

/** Arrow-key handling shared by the interactive charts. */
export function nextIndex(key: string, current: number | null, count: number) {
  if (count === 0) return null
  const at = current ?? -1
  switch (key) {
    case "ArrowRight":
    case "ArrowUp":
      return Math.min(at + 1, count - 1)
    case "ArrowLeft":
    case "ArrowDown":
      return Math.max(at === -1 ? count - 1 : at - 1, 0)
    case "Home":
      return 0
    case "End":
      return count - 1
    default:
      return undefined
  }
}
