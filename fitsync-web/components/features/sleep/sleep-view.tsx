"use client"

import { useState } from "react"
import { BedDouble, ChevronRight, Info, Lightbulb, Moon, Plus, Star, Sunrise, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { BarChart, Sparkline } from "@/components/charts"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { IconButton } from "@/components/ui/icon-button"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { Stars } from "@/components/ui/stars"
import { toast } from "@/components/ui/toast"
import { useCloseOnHide } from "@/hooks/use-close-on-hide"
import { saveSleepLog } from "@/lib/api/sleep"
import {
  addDays,
  average,
  dateRange,
  formatClock,
  formatDayMonth,
  formatLongDate,
  formatSigned,
  formatWeekday,
  formatWeekdayShort,
} from "@/lib/format"
import {
  RECOMMENDED,
  bedtimeMinutes,
  formatDuration,
  formatDurationShort,
  sleepMinutes,
  toMinutes,
} from "@/lib/sleep"
import type { SleepLog, SleepPageData } from "@/lib/types/sleep"
import { LogSleepDialog } from "./log-sleep-dialog"
import { Bedroom, NightSky } from "./sleep-scenes"

type Nights = Map<string, SleepLog>

const minutesOf = (l: SleepLog) => sleepMinutes(l.bedtime, l.wakeTime)
const isShort = (l: SleepLog) => minutesOf(l) < RECOMMENDED.from * 60

export function SleepView({ data }: { data: SleepPageData }) {
  const { today, firstName, tip } = data
  const lastNight = addDays(today, -1)
  const [logs, setLogs] = useState(data.logs)
  const [dialogNight, setDialogNight] = useState<string | null>(null)
  useCloseOnHide(setDialogNight, null)

  const byNight: Nights = new Map(logs.map((l) => [l.nightDate, l]))
  const isEmpty = logs.length === 0
  const pick = (dates: string[]) => dates.flatMap((d) => byNight.get(d) ?? [])
  const week = pick(dateRange(lastNight, 7))
  const previousWeek = pick(dateRange(addDays(lastNight, -7), 7))

  async function save(log: SleepLog) {
    const saved = await saveSleepLog(log)
    setLogs((all) =>
      [...all.filter((l) => l.nightDate !== saved.nightDate), saved].sort((a, b) => a.nightDate.localeCompare(b.nightDate))
    )
    setDialogNight(null)
    toast("Sleep saved")
  }

  return (
    <>
      <PageHeader
        title="Sleep"
        description={
          isEmpty
            ? "Log your nights and build a steady routine."
            : `${formatLongDate(today)} · Your last 7 nights at a glance.`
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,470fr)_minmax(0,641fr)]">
        <Overview firstName={firstName} week={week} isEmpty={isEmpty} onLog={() => setDialogNight(lastNight)} />
        <StatTiles byNight={byNight} lastNight={lastNight} week={week} previousWeek={previousWeek} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,622fr)_minmax(0,490fr)]">
        <Duration byNight={byNight} lastNight={lastNight} previousWeek={previousWeek} isEmpty={isEmpty} />
        <Schedule byNight={byNight} lastNight={lastNight} isEmpty={isEmpty} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,687fr)_minmax(0,425fr)]">
        <RecentNights byNight={byNight} lastNight={lastNight} isEmpty={isEmpty} onEdit={setDialogNight} />
        <Card asChild padding="none" className="flex flex-col">
          <section aria-label="Sleep tip">
            <Bedroom className="h-[180px] w-full" />
            <div className="px-6 pt-5 pb-6">
              <h2 className="flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-teal uppercase">
                <Lightbulb aria-hidden="true" className="size-4" />
                Sleep tip
              </h2>
              <p className="mt-2.5 font-heading text-[26px] leading-[1.12] font-bold uppercase">{tip}</p>
              <p className="mt-2.5 text-meta text-muted-foreground">A new tip every day.</p>
            </div>
          </section>
        </Card>
      </div>

      <p className="mt-2 flex items-center gap-2 text-meta text-subtle-foreground">
        <Info aria-hidden="true" className="size-4 shrink-0" />
        FitSync gives general fitness guidance, not medical advice.
      </p>

      <LogSleepDialog
        night={dialogNight}
        lastNight={lastNight}
        logs={logs}
        onClose={() => setDialogNight(null)}
        onSave={save}
      />
    </>
  )
}

function Overview({
  firstName,
  week,
  isEmpty,
  onLog,
}: {
  firstName: string
  week: SleepLog[]
  isEmpty: boolean
  onLog: () => void
}) {
  const inRange = week.filter((l) => !isShort(l) && minutesOf(l) <= RECOMMENDED.to * 60).length
  const stats = [
    { label: "Avg sleep", value: week.length ? formatDuration(average(week.map(minutesOf))) : "—", unit: "this week" },
    { label: "Avg quality", value: week.length ? average(week.map((l) => l.quality)).toFixed(1) : "—", unit: "/ 5" },
    { label: "7–9 h nights", value: week.length ? String(inRange) : "—", unit: "/ 7" },
  ]
  return (
    <Card asChild padding="none">
      <section aria-label="Sleep overview">
        <NightSky className="absolute inset-y-0 right-0 h-full w-[60%] mask-l-from-50%" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_100%_100%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_70%)]"
        />
        <div className="relative flex h-full flex-col p-7">
          <p className="text-sm text-soft-foreground">Good night, {firstName}</p>
          <h2 className="mt-1.5 font-heading text-[56px] leading-[0.9] font-bold uppercase">Sleep</h2>
          <p className="mt-3 max-w-[300px] text-lead text-soft-foreground">
            Rest is part of training.{isEmpty && " Log last night to start your trend."}
          </p>
          <dl className="mt-6 grid max-w-[420px] grid-cols-3 gap-1.5 rounded-[18px] border border-white/8 bg-background/60 p-2">
            {stats.map((s) => (
              <div key={s.label} className="rounded-[14px] bg-white/4 px-2.5 py-3 sm:px-3">
                <dt className="text-xs text-sidebar-foreground">{s.label}</dt>
                <dd className="flex flex-wrap items-baseline gap-x-1">
                  <span className="font-heading text-xl leading-tight font-bold whitespace-nowrap sm:text-2xl">{s.value}</span>
                  <span className="text-xs text-sidebar-foreground">{s.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
          <Button size="lg" className="mt-10 self-start xl:mt-auto" onClick={onLog}>
            <Plus aria-hidden="true" />
            Log sleep
          </Button>
        </div>
      </section>
    </Card>
  )
}

function StatTiles({
  byNight,
  lastNight,
  week,
  previousWeek,
}: {
  byNight: Nights
  lastNight: string
  week: SleepLog[]
  previousWeek: SleepLog[]
}) {
  const log = byNight.get(lastNight)
  const nights = dateRange(lastNight, 7).map((d) => byNight.get(d))
  const series = (get: (l: SleepLog) => number) => nights.map((l) => (l ? get(l) : null))

  /** "9 min earlier than avg" / "Same as avg" */
  const versus = (diff: number, less: string, more: string, rest: string) => {
    const d = Math.round(diff)
    return d === 0 ? `Same as ${rest}` : `${Math.abs(d)} min ${d < 0 ? less : more} than ${rest}`
  }
  const diff = (get: (l: SleepLog) => number) => (log ? get(log) - average(week.map(get)) : 0)
  const wake = (l: SleepLog) => toMinutes(l.wakeTime)
  const bed = (l: SleepLog) => bedtimeMinutes(l.bedtime)
  const quality = (l: SleepLog) => l.quality
  const qualityDelta = previousWeek.length
    ? average(week.map(quality)) - average(previousWeek.map(quality))
    : null

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Tile
        icon={Moon}
        label="Last night"
        value={log && formatDuration(minutesOf(log))}
        note={log && versus(diff(minutesOf), "less", "more", "7-night avg")}
        empty={byNight.size === 0}
      >
        <Sparkline tone="teal" barWidth={14} scale="range" height={40} label="Hours slept, last 7 nights" values={series(minutesOf)} />
      </Tile>
      <Tile
        icon={Star}
        label="Quality"
        value={
          log && (
            <span className="flex items-center gap-2.5">
              {log.quality}
              <span className="font-sans text-sm font-normal text-muted-foreground">/ 5</span>
              <Stars value={log.quality} label={`${log.quality} of 5 stars`} />
            </span>
          )
        }
        note={
          log && qualityDelta !== null ? (
            <span className={qualityDelta >= 0 ? "text-teal" : undefined}>{formatSigned(qualityDelta, 1)} vs last week</span>
          ) : (
            log && "First week of logs"
          )
        }
        empty={byNight.size === 0}
      >
        <Sparkline variant="line" tone="teal" height={40} label="Sleep quality, last 7 nights" values={series(quality)} />
      </Tile>
      <Tile
        icon={BedDouble}
        label="Bedtime"
        value={log && formatClock(log.bedtime)}
        note={log && versus(diff(bed), "earlier", "later", "avg")}
        empty={byNight.size === 0}
      >
        <Sparkline tone="teal" barWidth={14} scale="range" height={40} label="Bedtimes, last 7 nights" values={series(bed)} />
      </Tile>
      <Tile
        icon={Sunrise}
        label="Wake time"
        value={log && formatClock(log.wakeTime)}
        note={log && versus(diff(wake), "earlier", "later", "avg")}
        empty={byNight.size === 0}
      >
        <Sparkline tone="teal" barWidth={14} scale="range" height={40} label="Wake times, last 7 nights" values={series(wake)} />
      </Tile>
    </div>
  )
}

function Tile({
  icon: Icon,
  label,
  value,
  note,
  empty,
  children,
}: {
  icon: LucideIcon
  label: string
  value?: React.ReactNode
  note?: React.ReactNode
  empty: boolean
  children: React.ReactNode
}) {
  return (
    <Card asChild className="flex flex-col p-5">
      <section aria-label={label}>
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="flex size-[34px] items-center justify-center rounded-lg bg-teal/12 text-teal">
            <Icon className="size-[18px]" />
          </span>
          <h2 className="text-sm font-semibold text-soft-foreground">{label}</h2>
        </div>
        <div className={cn("mt-3.5 font-heading text-[32px] leading-none font-bold", !value && "text-disabled-foreground")}>
          {value || "—"}
        </div>
        <p className={cn("mt-2 text-meta", value ? "font-semibold text-sidebar-foreground" : "text-subtle-foreground")}>
          {value ? note : empty ? "No data yet" : "Not logged"}
        </p>
        <div className="mt-auto pt-4">
          {empty ? <div aria-hidden="true" className="h-10 border-b border-dashed border-border" /> : children}
        </div>
      </section>
    </Card>
  )
}

function Duration({
  byNight,
  lastNight,
  previousWeek,
  isEmpty,
}: {
  byNight: Nights
  lastNight: string
  previousWeek: SleepLog[]
  isEmpty: boolean
}) {
  const [range, setRange] = useState<"7" | "30">("7")
  const days = Number(range)
  const dates = dateRange(lastNight, days)
  const logged = dates.flatMap((d) => byNight.get(d) ?? [])
  const avg = average(logged.map(minutesOf))
  const previousAvg = average(previousWeek.map(minutesOf))
  const change = days === 7 && previousAvg && avg ? Math.round((avg / previousAvg - 1) * 100) : null
  const tallest = Math.max(9, ...logged.map((l) => minutesOf(l) / 60))

  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Sleep duration">
        <CardHeader className="flex-wrap">
          <div>
            <CardTitle>Sleep duration</CardTitle>
            {!isEmpty && (
              <p className="mt-1 text-meta text-muted-foreground">
                <strong className="text-foreground">{logged.length ? `${formatDuration(avg)} avg` : "No nights logged"}</strong>
                {change !== null && (
                  <>
                    {" · "}
                    <span className={cn("font-semibold", change >= 0 && "text-teal")}>{formatSigned(change)}% vs last week</span>
                  </>
                )}
              </p>
            )}
          </div>
          {!isEmpty && (
            <SegmentedControl
              label="Chart range"
              value={range}
              onValueChange={setRange}
              options={[
                { value: "7", label: "7 days" },
                { value: "30", label: "30 days" },
              ]}
            />
          )}
        </CardHeader>
        {isEmpty ? (
          <EmptyState
            size="compact"
            tone="teal"
            className="flex-1 justify-center"
            icon={<Moon />}
            description="Your nightly hours will show here, with the recommended 7–9 h range marked."
          />
        ) : (
          <>
            <ul className="mt-2 mb-4 flex flex-wrap gap-x-4 gap-y-1 text-meta text-soft-foreground">
              {[
                ["bg-teal", "7 h or more"],
                ["bg-warning", "Short (under 7 h)"],
                ["bg-primary", "Last night"],
              ].map(([color, text]) => (
                <li key={text} className="flex items-center gap-2">
                  <span aria-hidden="true" className={cn("size-2.5 rounded-[3px]", color)} />
                  {text}
                </li>
              ))}
            </ul>
            <BarChart
              className="my-auto"
              title={`Hours slept on each of the last ${days} nights; recommended range 7 to 9 hours`}
              yTicks={[0, 3, 6, 9].map((v) => ({ value: v, label: `${v}h` }))}
              yMax={tallest}
              band={{ ...RECOMMENDED, label: "Recommended 7–9 h" }}
              valueLabels={days === 7}
              bars={dates.map((d, i) => {
                const log = byNight.get(d)
                const fromEnd = days - 1 - i
                const text = log && formatDurationShort(minutesOf(log))
                return {
                  label: days === 7 ? formatWeekdayShort(d) : formatDayMonth(d),
                  hideLabel: days === 30 && fromEnd % 7 !== 0,
                  highlight: d === lastNight,
                  value: log ? minutesOf(log) / 60 : null,
                  valueLabel: log && (isShort(log) && d !== lastNight ? `${text} · short` : text),
                  tone: d === lastNight ? "primary" : log && isShort(log) ? "warning" : "teal",
                  tooltip: `${formatWeekday(d)} · ${text ?? "not logged"}`,
                }
              })}
            />
          </>
        )}
      </section>
    </Card>
  )
}

function Schedule({ byNight, lastNight, isEmpty }: { byNight: Nights; lastNight: string; isEmpty: boolean }) {
  // The track runs from 9 PM (1260) to 9 AM (1980), in minutes from midnight.
  const start = 21 * 60
  const span = 12 * 60
  const clamp = (n: number) => Math.min(100, Math.max(0, n))
  const pct = (min: number) => clamp(((min - start) / span) * 100)
  const dates = dateRange(lastNight, 7)
  const beds = dates.flatMap((d) => {
    const l = byNight.get(d)
    return l ? [bedtimeMinutes(l.bedtime)] : []
  })
  const spread = beds.length > 1 ? Math.max(...beds) - Math.min(...beds) : 0
  const columns = "grid grid-cols-[52px_62px_minmax(0,1fr)_62px] items-center gap-2.5"

  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Sleep schedule">
        <CardTitle>Sleep schedule</CardTitle>
        <CardDescription>Bedtime to wake time, 9 PM – 9 AM</CardDescription>
        {isEmpty ? (
          <EmptyState
            size="compact"
            tone="teal"
            className="flex-1 justify-center"
            icon={<BedDouble />}
            description="Your bedtimes and wake times will line up here so you can see how regular they are."
          />
        ) : (
          <>
            <ul className="mt-4 flex flex-col">
              {dates.map((d) => {
                const log = byNight.get(d)
                const isLast = d === lastNight
                const from = log ? pct(bedtimeMinutes(log.bedtime)) : 0
                const to = log ? pct(bedtimeMinutes(log.bedtime) + minutesOf(log)) : 0
                return (
                  <li key={d} className={cn(columns, "h-10 text-meta")}>
                    <span className={cn("font-semibold", isLast && "text-primary")}>{formatWeekdayShort(d)}</span>
                    {log ? (
                      <>
                        <span className="text-right text-xs text-muted-foreground">{formatClock(log.bedtime)}</span>
                        <span aria-hidden="true" className="relative h-2.5 rounded-full bg-muted">
                          <span
                            className={cn("absolute inset-y-0 rounded-full", isLast ? "bg-primary" : "bg-teal/85")}
                            style={{ left: `${from}%`, width: `${Math.max(to - from, 2)}%` }}
                          />
                        </span>
                        <span className="text-xs text-muted-foreground">
                          <span className="sr-only">to </span>
                          {formatClock(log.wakeTime)}
                        </span>
                      </>
                    ) : (
                      <span className="col-span-3 text-subtle-foreground">Not logged</span>
                    )}
                  </li>
                )
              })}
            </ul>
            <div aria-hidden="true" className={cn(columns, "text-[11px] text-muted-foreground")}>
              <span className="relative col-start-3 h-5">
                {["9 PM", "12 AM", "3 AM", "6 AM", "9 AM"].map((t, i) => (
                  <span key={t} className={cn("absolute -translate-x-1/2 whitespace-nowrap", i % 2 === 1 && "max-sm:hidden")} style={{ left: `${i * 25}%` }}>
                    {t}
                  </span>
                ))}
              </span>
            </div>
            {beds.length > 1 && (
              <p className="mt-4 rounded-xl bg-muted px-3.5 py-3 text-meta text-soft-foreground">
                Your bedtime varied by <strong className="text-foreground">{spread} min</strong> this week.{" "}
                {spread > 30 ? "A steadier bedtime usually means better sleep." : "That is a steady routine, keep it up."}
              </p>
            )}
          </>
        )}
      </section>
    </Card>
  )
}

function RecentNights({
  byNight,
  lastNight,
  isEmpty,
  onEdit,
}: {
  byNight: Nights
  lastNight: string
  isEmpty: boolean
  onEdit: (night: string) => void
}) {
  const [showAll, setShowAll] = useState(false)
  const dates = dateRange(lastNight, showAll ? 30 : 8).reverse()

  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Recent nights">
        <CardHeader className="flex-wrap items-center">
          <CardTitle>Recent nights</CardTitle>
          {!isEmpty && (
            <div className="flex items-center gap-3.5">
              <Button variant="outline" size="sm" onClick={() => onEdit(lastNight)}>
                <Plus aria-hidden="true" />
                Log a night
              </Button>
              <button
                type="button"
                aria-expanded={showAll}
                onClick={() => setShowAll((v) => !v)}
                className="text-sm font-semibold text-primary hover:text-link-hover"
              >
                {showAll ? "Show less" : "View all"}
              </button>
            </div>
          )}
        </CardHeader>
        {isEmpty ? (
          <EmptyState
            size="compact"
            tone="teal"
            className="flex-1 justify-center"
            icon={<Moon />}
            description="No sleep logged yet. Log last night to see your trend."
            action={
              <Button variant="outline" size="sm" onClick={() => onEdit(lastNight)}>
                <Plus aria-hidden="true" />
                Log last night
              </Button>
            }
          />
        ) : (
          <ul className="mt-4 flex flex-col gap-1">
            {dates.map((d) => {
              const log = byNight.get(d)
              const isLast = d === lastNight
              if (!log)
                return (
                  <li key={d} className="flex h-13 items-center gap-3 rounded-xl border border-dashed border-border px-3 text-sm">
                    <span className="flex-1 font-semibold">{formatWeekday(d)}</span>
                    <span className="flex-1 text-subtle-foreground">Not logged</span>
                    <Button variant="link" size="sm" aria-label={`Log ${formatWeekday(d)}`} onClick={() => onEdit(d)}>
                      Log
                    </Button>
                  </li>
                )
              return (
                <li
                  key={d}
                  className={cn(
                    "grid min-h-13 grid-cols-[minmax(0,1fr)_auto_36px] items-center gap-x-3 rounded-xl px-3 py-2 sm:grid-cols-[minmax(0,1.6fr)_90px_100px_96px_36px]",
                    isLast && "bg-primary/7 shadow-[inset_3px_0_0_var(--primary)]"
                  )}
                >
                  <span className="text-sm font-semibold">
                    {isLast && "Last night · "}
                    {formatWeekday(d)}
                  </span>
                  <span className="font-heading text-[17px] font-bold">{formatDurationShort(minutesOf(log))}</span>
                  <Stars className="hidden sm:inline-flex" value={log.quality} label={`Quality ${log.quality} of 5`} />
                  <span className="hidden sm:block">
                    <Badge variant={isShort(log) ? "warning" : "success"}>
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                      {isShort(log) ? "Short" : "Healthy"}
                    </Badge>
                  </span>
                  <IconButton variant="outline" size="sm" label={`Edit ${formatWeekday(d)}`} onClick={() => onEdit(d)}>
                    <ChevronRight />
                  </IconButton>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </Card>
  )
}
