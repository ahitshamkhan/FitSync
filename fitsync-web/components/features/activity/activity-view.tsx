"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Activity,
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronRight,
  Dumbbell,
  Flame,
  Footprints,
  Info,
  Pencil,
  Plus,
  Route,
  Timer,
  Trophy,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { ChartLegend, LineChart, ProgressRing, Sparkline } from "@/components/charts"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { IconButton } from "@/components/ui/icon-button"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { toast } from "@/components/ui/toast"
import { useCloseOnHide } from "@/hooks/use-close-on-hide"
import { saveActivityLog } from "@/lib/api/activity"
import { addDays, dateRange, formatNumber, formatSigned, formatWeekday, formatWeekdayShort } from "@/lib/format"
import type { ActivityLog, ActivityPageData, WorkoutSummary } from "@/lib/types/activity"
import { LogActivityDialog } from "./log-activity-dialog"

/** Rough estimate for a 78 kg member; the API will use the logged weight. */
const KCAL_PER_STEP = 0.0455

type Range = "7" | "30"

export function ActivityView({ data }: { data: ActivityPageData }) {
  const { today, stepGoal } = data
  const [logs, setLogs] = useState(data.logs)
  const [range, setRange] = useState<Range>("7")
  const [dialogDate, setDialogDate] = useState<string | null>(null)
  useCloseOnHide(setDialogDate, null)

  const byDate = new Map(logs.map((l) => [l.date, l]))
  const isEmpty = logs.length === 0
  const days = Number(range)

  async function save(log: ActivityLog) {
    const saved = await saveActivityLog(log)
    setLogs((all) => [...all.filter((l) => l.date !== saved.date), saved].sort((a, b) => a.date.localeCompare(b.date)))
    setDialogDate(null)
    toast("Activity saved")
  }

  return (
    <>
      <PageHeader
        title="Activity"
        description="Track your daily movement and keep the momentum going."
        actions={
          <>
            <SegmentedControl<Range>
              label="Date range"
              value={range}
              onValueChange={setRange}
              options={[
                { value: "7", label: "7 days" },
                { value: "30", label: "30 days", disabled: isEmpty },
              ]}
            />
            <Button size="lg" onClick={() => setDialogDate(today)}>
              <Plus aria-hidden="true" />
              Log activity
            </Button>
          </>
        }
      />

      <StatTiles byDate={byDate} today={today} />

      {isEmpty ? (
        <Card asChild>
          <section aria-label="No activity yet">
            <EmptyState
              icon={<Activity />}
              title="No activity logged yet"
              description="Log today's steps to start your trend."
              action={
                <Button size="lg" onClick={() => setDialogDate(today)}>
                  Log activity
                </Button>
              }
            />
          </section>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
          <StepsTrend byDate={byDate} today={today} days={days} stepGoal={stepGoal} />
          <TodaysGoal byDate={byDate} today={today} days={days} stepGoal={stepGoal} />
        </div>
      )}

      <div
        className={cn(
          "grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]",
          "xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]"
        )}
      >
        {isEmpty ? (
          <Card asChild>
            <section aria-label="Recent days">
              <CardTitle>Recent days</CardTitle>
              <EmptyState
                size="compact"
                icon={<CalendarDays />}
                description="Days you log will show up here."
                action={
                  <Button variant="outline" size="sm" onClick={() => setDialogDate(today)}>
                    <Plus aria-hidden="true" />
                    Log today
                  </Button>
                }
              />
            </section>
          </Card>
        ) : (
          <RecentDays byDate={byDate} today={today} stepGoal={stepGoal} onEdit={setDialogDate} />
        )}
        <RecentWorkouts workouts={data.recentWorkouts} />
      </div>

      <LogActivityDialog
        date={dialogDate}
        today={today}
        logs={logs}
        onClose={() => setDialogDate(null)}
        onSave={save}
      />
    </>
  )
}

type Logs = Map<string, ActivityLog>

function StatTiles({ byDate, today }: { byDate: Logs; today: string }) {
  const week = dateRange(today, 7).map((d) => byDate.get(d))
  const now = byDate.get(today)
  const yesterday = byDate.get(addDays(today, -1))

  const tiles = [
    { label: "Steps", icon: Footprints, unit: "today", get: (l: ActivityLog) => l.steps, decimals: 0, suffix: " vs yesterday" },
    { label: "Active minutes", icon: Timer, unit: "min", get: (l: ActivityLog) => l.activeMinutes, decimals: 0, suffix: " min vs yesterday" },
    { label: "Distance", icon: Route, unit: "km", get: (l: ActivityLog) => l.distanceKm, decimals: 1, suffix: " km" },
    { label: "Calories burned", icon: Flame, unit: "kcal", get: (l: ActivityLog) => Math.round(l.steps * KCAL_PER_STEP), decimals: 0, note: "estimated from steps" },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map(({ label, icon: Icon, unit, get, decimals, suffix, note }) => {
        const delta = now && yesterday ? get(now) - get(yesterday) : null
        return (
          <Card key={label} asChild className="px-6 py-5">
            <section aria-label={label}>
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-lg bg-muted text-primary">
                  <Icon className="size-[18px]" />
                </span>
                <h2 className="text-sm font-medium text-soft-foreground">{label}</h2>
              </div>
              <div className="mt-3.5 flex items-end justify-between gap-3">
                <div>
                  <p className="flex items-baseline gap-1.5">
                    <span className="font-heading text-4xl leading-none font-bold">
                      {now ? formatNumber(get(now), decimals) : "—"}
                    </span>
                    {now && <span className="text-sm text-muted-foreground">{unit}</span>}
                  </p>
                  <p className="mt-2 text-meta">
                    {!now ? (
                      <span className="text-subtle-foreground">{byDate.size ? "Not logged today" : "No data yet"}</span>
                    ) : note || delta === null ? (
                      <span className="text-muted-foreground">{note ?? "No log yesterday"}</span>
                    ) : (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 font-semibold",
                          delta >= 0 ? "text-teal" : "text-muted-foreground"
                        )}
                      >
                        {delta >= 0 ? (
                          <ArrowUp aria-hidden="true" className="size-3.5 shrink-0" />
                        ) : (
                          <ArrowDown aria-hidden="true" className="size-3.5 shrink-0" />
                        )}
                        {formatSigned(delta, decimals)}
                        {suffix}
                      </span>
                    )}
                  </p>
                </div>
                {byDate.size > 0 && (
                  <Sparkline
                    className="shrink-0"
                    label={`${label} over the last 7 days`}
                    values={week.map((l) => (l ? get(l) : null))}
                  />
                )}
              </div>
            </section>
          </Card>
        )
      })}
    </div>
  )
}

type TrendProps = { byDate: Logs; today: string; days: number; stepGoal: number }

function StepsTrend({ byDate, today, days, stepGoal }: TrendProps) {
  const dates = dateRange(today, days)
  const previous = dateRange(addDays(today, -days), days)
  const reached = dates.filter((d) => (byDate.get(d)?.steps ?? 0) >= stepGoal).length
  const labels = days === 7 ? ["This week", "Last week"] : ["These 30 days", "Previous 30 days"]
  const values = [...dates, ...previous].map((d) => byDate.get(d)?.steps ?? 0)
  const top = Math.max(12_000, stepGoal, ...values)
  const step = Math.ceil(top / 3 / 1000) * 1000

  return (
    <Card asChild>
      <section aria-label="Steps trend">
        <CardHeader className="flex-wrap items-center">
          <CardTitle>Steps trend</CardTitle>
          <ChartLegend seriesLabel={labels[0]} compareLabel={labels[1]} referenceLabel="Goal" />
        </CardHeader>
        <LineChart
          className="mt-4"
          title={`Steps per day over the last ${days} days compared with the ${days} days before; goal ${formatNumber(stepGoal)}`}
          seriesLabel={labels[0]}
          showLegend={false}
          compare={{ label: labels[1], values: previous.map((d) => byDate.get(d)?.steps ?? null) }}
          reference={{ value: stepGoal, label: `Goal ${formatNumber(stepGoal)}` }}
          yTicks={[0, 1, 2, 3].map((i) => ({ value: i * step, label: `${(i * step) / 1000}k` }))}
          highlightIndex={days - 1}
          labelEvery={days === 7 ? 1 : 5}
          points={dates.map((d) => {
            const log = byDate.get(d)
            return {
              label: formatWeekdayShort(d),
              value: log?.steps ?? null,
              tooltip: `${formatWeekday(d)} · ${log ? `${formatNumber(log.steps)} steps` : "not logged"}`,
            }
          })}
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted px-4 py-3 text-sm">
          <span className="flex items-center gap-2.5 text-soft-foreground">
            <Info aria-hidden="true" className="size-[18px] shrink-0 text-teal" />
            You reached your step goal on {reached} of the last {days} days.
          </span>
          <Link href="/settings?tab=targets" className="font-semibold text-primary hover:text-link-hover">
            Change goal
          </Link>
        </div>
      </section>
    </Card>
  )
}

function TodaysGoal({ byDate, today, days, stepGoal }: TrendProps) {
  const steps = byDate.get(today)?.steps ?? 0
  const pct = Math.round((steps / stepGoal) * 100)
  const left = stepGoal - steps
  const reached = dateRange(today, days).filter((d) => (byDate.get(d)?.steps ?? 0) >= stepGoal).length

  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Today's goal">
        <CardTitle>Today&apos;s goal</CardTitle>
        <div className="flex flex-1 flex-col items-center justify-center py-4">
          <ProgressRing size={204} stroke={18} rings={[{ value: steps, max: stepGoal }]} label={`${pct}% of today's step goal`}>
            <span className="font-heading text-5xl leading-none font-bold">{pct}%</span>
          </ProgressRing>
          <p className="mt-4 font-heading text-2xl font-bold">
            {formatNumber(steps)}{" "}
            <span className="font-sans text-lead font-normal text-muted-foreground">/ {formatNumber(stepGoal)} steps</span>
          </p>
          <p className="mt-1.5 text-lead text-soft-foreground">
            {left > 0 ? (
              <>
                <strong className="text-primary">{formatNumber(left)}</strong> steps to go
              </>
            ) : (
              <strong className="text-teal">Goal reached. Nice work!</strong>
            )}
          </p>
        </div>
        <p className="flex items-center gap-2.5 border-t border-border pt-4 text-sm text-soft-foreground">
          <Trophy aria-hidden="true" className="size-[18px] text-warning" />
          Goal reached {reached} {reached === 1 ? "time" : "times"} in the last {days} days
        </p>
      </section>
    </Card>
  )
}

function RecentDays({
  byDate,
  today,
  stepGoal,
  onEdit,
}: {
  byDate: Logs
  today: string
  stepGoal: number
  onEdit: (date: string) => void
}) {
  const dates = dateRange(today, 7).reverse()
  const cell = "px-3 py-2"
  return (
    <Card asChild>
      <section aria-label="Recent days">
        <CardHeader className="items-center">
          <CardTitle>Recent days</CardTitle>
          <span className="text-meta text-muted-foreground">Last 7 days</span>
        </CardHeader>
        <div className="relative -mx-2 mt-3 overflow-x-auto px-2">
          <table className="w-full min-w-[520px] text-left text-sm">
            <caption className="sr-only">Activity for the last 7 days</caption>
            <thead className="text-xs text-muted-foreground">
              <tr>
                {["Date", "Steps", "Active", "Distance", "Step goal"].map((h) => (
                  <th key={h} scope="col" className={cn(cell, "font-medium")}>
                    {h}
                  </th>
                ))}
                <th scope="col" className={cell}>
                  <span className="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {dates.map((date) => {
                const log = byDate.get(date)
                const isToday = date === today
                const label = `${isToday ? "Today · " : ""}${formatWeekday(date)}`
                return (
                  <tr
                    key={date}
                    className={cn(
                      "h-[53px] border-b border-border/60 last:border-0",
                      isToday && "bg-primary/7 *:first:rounded-l-xl *:last:rounded-r-xl"
                    )}
                  >
                    <th scope="row" className={cn(cell, "font-semibold whitespace-nowrap")}>
                      {label}
                    </th>
                    {log ? (
                      <>
                        <td className={cn(cell, "font-heading text-[17px] font-bold")}>{formatNumber(log.steps)}</td>
                        <td className={cn(cell, "text-soft-foreground")}>{log.activeMinutes} min</td>
                        <td className={cn(cell, "text-soft-foreground")}>{log.distanceKm.toFixed(1)} km</td>
                        <td className={cell}>
                          {log.steps >= stepGoal ? (
                            <span className="inline-flex items-center gap-1.5 text-meta font-semibold text-teal">
                              <Check aria-hidden="true" className="size-4" />
                              Goal
                            </span>
                          ) : (
                            <>
                              <span aria-hidden="true" className="text-disabled-foreground">
                                —
                              </span>
                              <span className="sr-only">Goal not reached</span>
                            </>
                          )}
                        </td>
                        <td className={cn(cell, "text-right")}>
                          <IconButton variant="outline" size="sm" label={`Edit ${formatWeekday(date)}`} onClick={() => onEdit(date)}>
                            <Pencil />
                          </IconButton>
                        </td>
                      </>
                    ) : (
                      <>
                        <td colSpan={4} className={cn(cell, "text-subtle-foreground")}>
                          Not logged
                        </td>
                        <td className={cn(cell, "text-right")}>
                          <Button variant="outline" size="sm" aria-label={`Log ${formatWeekday(date)}`} onClick={() => onEdit(date)}>
                            Log
                          </Button>
                        </td>
                      </>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </Card>
  )
}

function RecentWorkouts({ workouts }: { workouts: WorkoutSummary[] }) {
  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Recent workouts">
        <CardHeader className="items-center">
          <CardTitle>Recent workouts</CardTitle>
          {workouts.length > 0 && (
            <Link href="/workouts" className="text-sm font-semibold text-primary hover:text-link-hover">
              View all
            </Link>
          )}
        </CardHeader>
        {workouts.length === 0 ? (
          <EmptyState
            size="compact"
            icon={<Dumbbell />}
            description="No completed workouts yet."
            action={
              <Button asChild variant="outline" size="sm">
                <Link href="/workouts/programs">Browse workouts</Link>
              </Button>
            }
          />
        ) : (
          <ul className="mt-3.5 flex flex-col gap-1">
            {workouts.map((w) => (
              <li key={w.id}>
                <Link href="/workouts" className="flex items-center gap-3.5 rounded-2xl p-2.5 transition-colors hover:bg-muted">
                  <Image src={w.image} alt="" width={48} height={48} className="size-12 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-lead font-semibold">{w.name}</span>
                    <span className="block text-meta text-muted-foreground">
                      {formatWeekday(w.date)} · {w.minutes} min
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-meta font-semibold text-soft-foreground">
                    View
                    <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Card>
  )
}
