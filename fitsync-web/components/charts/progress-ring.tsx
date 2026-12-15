import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type RingTone = "primary" | "teal" | "warning"

export type Ring = {
  value: number
  max: number
  tone?: RingTone
}

const STROKE: Record<RingTone, string> = {
  primary: "stroke-primary",
  teal: "stroke-teal",
  warning: "stroke-warning",
}

export interface ProgressRingProps {
  /** Outermost ring first. */
  rings: Ring[]
  /** Accessible description of every value, e.g. "Steps 68% of goal, water 50%". */
  label: string
  size?: number
  stroke?: number
  /** Content centred inside the rings (percentage + caption). */
  children?: ReactNode
  className?: string
}

/**
 * Concentric progress rings (Dashboard "Today" card). Server component:
 * no interaction, so no client JavaScript.
 */
export function ProgressRing({ rings, label, size = 170, stroke = 14, children, className }: ProgressRingProps) {
  const c = size / 2
  const gap = 6
  return (
    <div className={cn("relative inline-grid place-items-center", className)} style={{ width: size, height: size }}>
      <svg role="img" aria-label={label} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" width={size} height={size}>
        {rings.map((ring, i) => {
          const r = c - stroke / 2 - gap - i * (stroke + gap)
          const len = 2 * Math.PI * r
          const pct = Math.max(0, Math.min(ring.value / (ring.max || 1), 1))
          return (
            <g key={i}>
              <circle cx={c} cy={c} r={r} fill="none" strokeWidth={stroke} className="stroke-accent-strong" />
              {pct > 0 && (
                <circle
                  cx={c}
                  cy={c}
                  r={r}
                  fill="none"
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={`${len * pct} ${len}`}
                  className={STROKE[ring.tone ?? "primary"]}
                />
              )}
            </g>
          )
        })}
      </svg>
      {children && (
        <div className="absolute inset-0 grid place-content-center text-center" aria-hidden="true">
          {children}
        </div>
      )}
    </div>
  )
}
