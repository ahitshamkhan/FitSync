import { useId } from "react"

// The two drawings from the Sleep design, coloured with tokens. Decorative.

/** Night sky with a crescent moon, behind the overview card. */
export function NightSky({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className={className}>
      <defs>
        <radialGradient id={id} cx="0.68" cy="0.3" r="0.5">
          <stop offset="0" style={{ stopColor: "var(--teal)", stopOpacity: 0.4 }} />
          <stop offset="1" style={{ stopColor: "var(--teal)", stopOpacity: 0 }} />
        </radialGradient>
        <mask id={`${id}m`}>
          <circle cx="272" cy="118" r="44" fill="white" />
          <circle cx="292" cy="104" r="40" fill="black" />
        </mask>
      </defs>
      <rect width="400" height="400" className="fill-background" />
      <rect width="400" height="400" fill={`url(#${id})`} />
      <circle cx="272" cy="118" r="44" mask={`url(#${id}m)`} className="fill-foreground" />
      <circle cx="292" cy="104" r="40" className="fill-sidebar opacity-60" />
      <g className="fill-foreground">
        {[
          [120, 60, 1.6],
          [200, 40, 1.2],
          [350, 60, 1.5],
          [330, 200, 1.1],
          [180, 150, 1.3],
          [380, 150, 1],
          [240, 210, 1.4],
        ].map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} opacity="0.6" />
        ))}
      </g>
      <path d="M0 330C80 300 150 320 220 300S340 280 400 300V400H0z" className="fill-sidebar opacity-70" />
      <path d="M0 360C100 340 180 360 260 345S360 335 400 345V400H0z" className="fill-sidebar" />
    </svg>
  )
}

/** Bedroom with a lamp and a window, on the sleep tip card. */
export function Bedroom({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg aria-hidden="true" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className={className}>
      <defs>
        <radialGradient id={id} cx="0.22" cy="0.55" r="0.45">
          <stop offset="0" style={{ stopColor: "var(--primary)", stopOpacity: 0.3 }} />
          <stop offset="1" style={{ stopColor: "var(--primary)", stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "color-mix(in oklab, var(--teal) 14%, var(--card-end))" }} />
          <stop offset="1" style={{ stopColor: "var(--card-end)" }} />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#${id}r)`} />
      <rect width="320" height="180" fill={`url(#${id})`} />
      <rect x="196" y="26" width="86" height="70" rx="6" className="fill-sidebar stroke-border-strong" />
      <path d="M239 26v70M196 61h86" className="stroke-border-strong" />
      <circle cx="262" cy="46" r="10" className="fill-foreground opacity-85" />
      <circle cx="267" cy="42" r="9" className="fill-sidebar" />
      <rect x="60" y="112" width="210" height="34" rx="10" className="fill-border" />
      <rect x="60" y="100" width="70" height="20" rx="8" className="fill-border-strong" />
      <rect x="120" y="106" width="150" height="16" rx="8" className="fill-teal opacity-35" />
      <rect x="56" y="88" width="10" height="70" rx="3" className="fill-border-strong" />
      <rect x="58" y="146" width="214" height="8" rx="3" className="fill-muted" />
      <rect x="28" y="120" width="22" height="30" rx="4" className="fill-border" />
      <path d="M32 120l7-18 7 18z" className="fill-link-hover opacity-80" />
    </svg>
  )
}
