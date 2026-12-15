"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowDown, ArrowUp, Footprints, Info, Lock, Percent, Plus, Scale, Target, Timer, TrendingUp } from "lucide-react"

import { cn } from "@/lib/utils"
import { LineChart } from "@/components/charts"
import { BarbellIcon } from "@/components/icons/barbell-icon"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { SectionTabs } from "@/components/ui/section-tabs"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { toast } from "@/components/ui/toast"
import { addDays, formatDayMonth, formatWeekday } from "@/lib/format"
import type { BodyMeasurement, Goal, PersonalBest, ProgressPageData, ProgressPhoto } from "@/lib/types/progress"
import { GoalCard } from "./goal-card"

const TABS = [
  { href: "/progress", label: "Overview" },
  { href: "/progress/body", label: "Body metrics" },
  { href: "/progress/goals", label: "Goals" },
  { href: "/progress/photos", label: "Photos" },
]

const cardLink = "text-sm font-semibold text-primary hover:text-link-hover"

/** First and latest logged value of one measurement; null when it was never logged. */
function firstAndLatest(measurements: BodyMeasurement[], key: Exclude<keyof BodyMeasurement, "id" | "date">) {
  const logged = measurements.flatMap((m) => {
    const value = m[key]
    return value === null ? [] : [{ date: m.date, value }]
  })
  if (logged.length === 0) return null
  const first = logged[0]
  const latest = logged[logged.length - 1]
  return { first, latest, change: Math.round((latest.value - first.value) * 10) / 10 }
}

export function ProgressView({ data }: { data: ProgressPageData }) {
  const { today, heightCm, measurements, goals, photos, personalBests } = data
  const weight = firstAndLatest(measurements, "weightKg")
  const weightGoal = goals.find((g) => g.type === "TargetWeight" && g.status === "Active")

  return (
    <>
      <PageHeader
        title="Progress"
        description="See how far you've come."
        actions={
          <>
            <Button variant="outline" size="lg" onClick={() => toast("Adding goals is coming soon", "info")}>
              <Target aria-hidden="true" />
              New goal
            </Button>
            <Button size="lg" onClick={() => toast("Adding measurements is coming soon", "info")}>
              <Plus aria-hidden="true" />
              Add measurement
            </Button>
          </>
        }
      />
      <SectionTabs label="Progress sections" tabs={TABS} className="my-4" />

      {weight ? (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <StatCard icon={<Scale />} label="Current weight" value={weight.latest.value.toFixed(1)} unit="kg">
              <Change value={weight.change} unit=" kg" since={weight.first.date} />
            </StatCard>
            <BmiCard weightKg={weight.latest.value} heightCm={heightCm} />
            <BodyFatCard measurements={measurements} />
          </div>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
            <WeightTrend measurements={measurements} goalKg={weightGoal?.targetValue} />
            <Measurements measurements={measurements} />
          </div>
        </>
      ) : (
        <Card>
          <EmptyState
            icon={<TrendingUp />}
            title="No measurements yet"
            description="Add your first measurement to start your trend."
          />
        </Card>
      )}

      <Goals goals={goals} today={today} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Photos photos={photos} />
        <PersonalBests items={personalBests} />
      </div>

      <p className="mt-2 flex items-center gap-2 text-meta text-subtle-foreground">
        <Info aria-hidden="true" className="size-4 shrink-0" />
        FitSync gives general fitness guidance, not medical advice.
      </p>
    </>
  )
}

/** "↓ 3.6 kg since 1 Sep". Going down is teal, going up is neutral. */
function Change({ value, unit, since }: { value: number; unit: string; since?: string }) {
  if (value === 0) return <span className="text-meta text-muted-foreground">No change</span>
  const Icon = value < 0 ? ArrowDown : ArrowUp
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-meta font-semibold whitespace-nowrap",
        value < 0 ? "text-teal" : "text-sidebar-foreground"
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      <span>
        <span className="sr-only">{value < 0 ? "Down " : "Up "}</span>
        {Math.abs(value)}
        {unit}
        {since && ` since ${formatDayMonth(since)}`}
      </span>
    </span>
  )
}

function StatCard({
  icon,
  label,
  value,
  unit,
  children,
}: {
  icon: React.ReactNode
  label: string
  value: string
  unit: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <Card asChild className="flex flex-col">
      <section aria-label={label}>
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-lg bg-muted text-primary [&_svg]:size-[18px]"
          >
            {icon}
          </span>
          <h2 className="text-sm font-medium text-soft-foreground">{label}</h2>
        </div>
        <div className="mt-4 flex items-end gap-1.5">
          <span className="font-heading text-[40px] leading-none font-bold">{value}</span>
          <span className="text-lead text-muted-foreground">{unit}</span>
        </div>
        <div className="mt-2 flex flex-1 flex-col items-start">{children}</div>
      </section>
    </Card>
  )
}

function BodyFatCard({ measurements }: { measurements: BodyMeasurement[] }) {
  const fat = firstAndLatest(measurements, "bodyFatPct")
  return (
    <StatCard icon={<Percent />} label="Body fat" value={fat ? String(fat.latest.value) : "—"} unit={fat && "%"}>
      {fat ? (
        <Change value={fat.change} unit="%" since={fat.first.date} />
      ) : (
        <span className="text-meta text-muted-foreground">Not logged yet</span>
      )}
    </StatCard>
  )
}

// The bar runs from BMI 15 to 40; `to` is where each band ends.
const BMI_FROM = 15
const BMI_TO = 40
const BMI_BANDS = [
  { label: "Under", name: "Underweight", to: 18.5, bar: "bg-disabled-foreground", badge: "neutral" },
  { label: "Normal", name: "Normal", to: 25, bar: "bg-teal", badge: "success" },
  { label: "Over", name: "Overweight", to: 30, bar: "bg-warning", badge: "warning" },
  { label: "Obese", name: "Obese", to: BMI_TO, bar: "bg-destructive", badge: "danger" },
] as const

function BmiCard({ weightKg, heightCm }: { weightKg: number; heightCm: number }) {
  const bmi = weightKg / (heightCm / 100) ** 2
  const band = BMI_BANDS.find((b) => bmi < b.to) ?? BMI_BANDS[BMI_BANDS.length - 1]
  const marker = Math.min(100, Math.max(0, ((bmi - BMI_FROM) / (BMI_TO - BMI_FROM)) * 100))
  const width = (i: number) => BMI_BANDS[i].to - (i === 0 ? BMI_FROM : BMI_BANDS[i - 1].to)

  return (
    <StatCard
      icon={<Target />}
      label="BMI"
      value={bmi.toFixed(1)}
      unit={
        <Badge variant={band.badge}>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
          {band.name}
        </Badge>
      }
    >
      <p className="text-meta text-muted-foreground">From your height ({heightCm} cm) and weight</p>
      <div aria-hidden="true" className="mt-auto w-full pt-4">
        <div className="relative">
          <div className="flex gap-[3px] overflow-hidden rounded-full">
            {BMI_BANDS.map((b, i) => (
              <span key={b.label} className={cn("h-2 opacity-85", b.bar)} style={{ flex: `${width(i)} 1 0` }} />
            ))}
          </div>
          <span
            className="absolute -top-[5px] h-[18px] w-1 -translate-x-1/2 rounded-[2px] bg-foreground ring-2 ring-secondary"
            style={{ left: `${marker}%` }}
          />
        </div>
        <div className="mt-2 flex gap-[3px] text-[11px]">
          {BMI_BANDS.map((b, i) => (
            <span
              key={b.label}
              className={b === band ? "font-bold text-foreground" : "font-medium text-subtle-foreground"}
              style={{ flex: `${width(i)} 1 0` }}
            >
              {b.label}
            </span>
          ))}
        </div>
      </div>
    </StatCard>
  )
}

/** Days to look back, or everything. */
type Range = "30" | "91" | "183" | "all"
const RANGES: { value: Range; label: string }[] = [
  { value: "30", label: "1M" },
  { value: "91", label: "3M" },
  { value: "183", label: "6M" },
  { value: "all", label: "All" },
]

function WeightTrend({ measurements, goalKg }: { measurements: BodyMeasurement[]; goalKg?: number }) {
  const [range, setRange] = useState<Range>("91")
  const latest = measurements[measurements.length - 1]
  const from = range === "all" ? measurements[0].date : addDays(latest.date, -Number(range))
  const shown = measurements.filter((m) => m.date >= from)

  // A gridline every 3 kg (5 kg for wide ranges), starting at the lowest value or the goal.
  const values = [...shown.map((m) => m.weightKg), ...(goalKg ? [goalKg] : [])]
  const low = Math.floor(Math.min(...values))
  const high = Math.ceil(Math.max(...values))
  const step = high - low > 12 ? 5 : 3
  const ticks = Array.from({ length: Math.floor((high - low) / step) + 1 }, (_, i) => low + i * step)
  const toGo = goalKg ? Math.round(Math.abs(latest.weightKg - goalKg) * 10) / 10 : null

  return (
    <Card asChild>
      <section aria-label="Weight trend">
        <CardHeader className="flex-wrap">
          <div>
            <CardTitle>Weight trend</CardTitle>
            <CardDescription>
              {toGo === null ? "Your logged weight" : toGo === 0 ? "You reached your goal" : `${toGo} kg to go to your goal`}
            </CardDescription>
          </div>
          <SegmentedControl label="Range" size="sm" value={range} onValueChange={setRange} options={RANGES} />
        </CardHeader>
        <LineChart
          className="mt-4"
          title={`Weight from ${formatDayMonth(shown[0].date)} to ${formatDayMonth(latest.date)}${goalKg ? `, goal ${goalKg} kg` : ""}`}
          seriesLabel="Weight"
          width={700}
          height={290}
          showLegend={false}
          valueLabels
          emphasizeLast
          yMin={low - 1}
          yMax={high + 1}
          yTicks={ticks.map((v) => ({ value: v, label: String(v) }))}
          reference={goalKg ? { value: goalKg, label: `Goal ${goalKg} kg` } : undefined}
          points={shown.map((m) => ({
            label: formatDayMonth(m.date),
            value: m.weightKg,
            valueLabel: m.weightKg.toFixed(1),
            tooltip: `${formatWeekday(m.date)} · ${m.weightKg.toFixed(1)} kg`,
          }))}
        />
      </section>
    </Card>
  )
}

const AREAS = [
  { key: "waistCm", label: "Waist" },
  { key: "chestCm", label: "Chest" },
  { key: "hipsCm", label: "Hips" },
  { key: "armsCm", label: "Arms" },
  { key: "thighsCm", label: "Thighs" },
] as const

function Measurements({ measurements }: { measurements: BodyMeasurement[] }) {
  return (
    <Card asChild>
      <section aria-label="Measurements">
        <CardHeader className="items-center">
          <CardTitle>Measurements</CardTitle>
          <Link href="/progress/body" className={cardLink}>
            History
          </Link>
        </CardHeader>
        <CardDescription>
          Latest ({formatDayMonth(measurements[measurements.length - 1].date)}) and change since{" "}
          {formatDayMonth(measurements[0].date)}
        </CardDescription>
        <table className="mt-3 w-full text-left text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="pb-2 font-normal">
                Area
              </th>
              <th scope="col" className="w-20 pb-2 font-normal">
                Latest
              </th>
              <th scope="col" className="w-[90px] pb-2 text-right font-normal">
                Change
              </th>
            </tr>
          </thead>
          <tbody>
            {AREAS.map(({ key, label }) => {
              const m = firstAndLatest(measurements, key)
              return (
                <tr key={key} className="h-12 border-t border-border">
                  <th scope="row" className="font-semibold">
                    {label}
                  </th>
                  <td>
                    {m ? (
                      <>
                        <span className="font-heading text-lg font-bold">{m.latest.value}</span>{" "}
                        <span className="text-xs text-muted-foreground">cm</span>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="text-right">{m && <Change value={m.change} unit=" cm" />}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
    </Card>
  )
}

function Goals({ goals, today }: { goals: Goal[]; today: string }) {
  const active = goals.filter((g) => g.status === "Active")
  const achieved = goals.filter((g) => g.status === "Achieved")
  const missed = goals.filter((g) => g.status === "NotAchieved")
  // The overview shows every active goal and one finished goal of each kind; "All goals" has the rest.
  const shown = [...active, ...achieved.slice(0, 1), ...missed.slice(0, 1)]

  return (
    <Card asChild>
      <section aria-label="Goals">
        <CardHeader className="flex-wrap items-center">
          <CardTitle>Goals</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            {active.length > 0 && <Badge variant="primary">{active.length} active</Badge>}
            {achieved.length > 0 && <Badge variant="success">{achieved.length} achieved</Badge>}
            {missed.length > 0 && <Badge>{missed.length} not achieved</Badge>}
            <Link href="/progress/goals" className={cn(cardLink, "ml-2")}>
              All goals
            </Link>
          </div>
        </CardHeader>
        {shown.length === 0 ? (
          <EmptyState size="compact" tone="primary" icon={<Target />} description="No goals yet. Set one to stay on track." />
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {shown.map((g) => (
              <li key={g.id}>
                <GoalCard goal={g} today={today} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </Card>
  )
}

function Photos({ photos }: { photos: ProgressPhoto[] }) {
  // The first and the latest photo side by side.
  const shown = photos.length > 2 ? [photos[0], photos[photos.length - 1]] : photos
  return (
    <Card asChild>
      <section aria-label="Latest photos">
        <CardHeader className="items-center">
          <CardTitle>Latest photos</CardTitle>
          <Link href="/progress/photos" className={cardLink}>
            View all photos
          </Link>
        </CardHeader>
        {shown.length === 0 ? (
          <EmptyState size="compact" description="No photos yet." />
        ) : (
          <ul className="mt-3.5 grid grid-cols-2 gap-3">
            {shown.map((p) => (
              <li
                key={p.id}
                className="relative flex h-[220px] items-end justify-center overflow-hidden rounded-2xl bg-radial-[at_50%_20%] from-teal/20 to-sunken to-75%"
              >
                {p.fileUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- private photo URLs from the API
                  <img src={p.fileUrl} alt={`${p.pose} photo, ${formatDayMonth(p.date)}`} className="size-full object-cover" />
                ) : (
                  <Silhouette />
                )}
                <span className="absolute bottom-2.5 left-2.5 flex gap-1.5">
                  <Badge variant="overlay">{formatDayMonth(p.date)}</Badge>
                  <Badge variant="overlay" className="font-medium text-soft-foreground">
                    {p.pose}
                  </Badge>
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 flex items-center gap-2 text-meta text-muted-foreground">
          <Lock aria-hidden="true" className="size-3.5 shrink-0" />
          Only you and your coach can see these photos.
        </p>
      </section>
    </Card>
  )
}

/** Stands in for a photo in the mock data. */
function Silhouette() {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 200" className="h-[200px] fill-soft-foreground/15">
      <circle cx="60" cy="20" r="17" />
      <path d="M38 44h44q10 0 13 12l13 58q1 8-5 9t-8-6L84 76l-3 42 5 82H66l-6-62-6 62H34l5-82-3-42-11 41q-2 7-8 6t-5-9l13-58q3-12 13-12Z" />
    </svg>
  )
}

const BEST_ICON = { lift: BarbellIcon, time: Timer, steps: Footprints }

function PersonalBests({ items }: { items: PersonalBest[] }) {
  return (
    <Card asChild>
      <section aria-label="Personal bests">
        <CardHeader className="items-center">
          <CardTitle>Personal bests</CardTitle>
          <span className="text-meta text-muted-foreground">From your logs</span>
        </CardHeader>
        {items.length === 0 ? (
          <EmptyState size="compact" description="Finish a workout to see your bests here." />
        ) : (
          <ul className="mt-2.5 divide-y divide-border">
            {items.map((b) => {
              const Icon = BEST_ICON[b.kind]
              return (
                <li key={b.id} className="flex items-center gap-3.5 px-1 py-3">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-warning/12 text-warning"
                  >
                    <Icon size={18} />
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-semibold">{b.name}</span>
                  <span className="text-right">
                    <span className="block font-heading text-[19px] leading-tight font-bold">{b.value}</span>
                    <span className="block text-xs text-muted-foreground">{b.detail}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </Card>
  )
}
