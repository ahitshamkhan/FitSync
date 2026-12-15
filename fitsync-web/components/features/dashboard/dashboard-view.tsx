"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Apple,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CircleAlert,
  Clock,
  MessageSquareWarning,
  Moon,
  Play,
  Plus,
  Star,
  Wrench,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { ProgressRing } from "@/components/charts"
import { WaterCard } from "@/components/features/nutrition/water-card"
import { PageHeader } from "@/components/layout/page-header"
import { StatusPill } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { Select } from "@/components/ui/select"
import { useTodayNutrition } from "@/hooks/use-today-nutrition"
import {
  addDays,
  average,
  dateRange,
  daysBetween,
  formatDate,
  formatLongDate,
  formatNumber,
  formatWeekday,
} from "@/lib/format"
import { totals } from "@/lib/nutrition"
import { formatDuration, formatDurationShort, sleepMinutes } from "@/lib/sleep"
import type { DashboardData } from "@/lib/types/dashboard"

export function DashboardView({ data }: { data: DashboardData }) {
  const { entries, glasses } = useTodayNutrition(data)
  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`${formatLongDate(data.today)} · ${
          data.isNewMember ? "Let’s set up your first week." : "Here’s your day at a glance."
        }`}
      />
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <TodaysPlan data={data} />
        <ActivityCard data={data} />
        <CaloriesCard data={{ ...data, entries }} />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.31fr)]">
        <WaterCard glasses={glasses} goal={data.targets.waterGlasses} />
        <SleepCard data={data} />
        <UpcomingWorkouts data={data} />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.42fr)]">
        <MembershipCard membership={data.membership} />
        <FeedbackCard />
        <Motivation />
      </div>
    </>
  )
}

function TodaysPlan({ data }: { data: DashboardData }) {
  const stats = [
    { label: "Workout streak", value: data.streakDays, unit: "days" },
    { label: "This week", value: data.week.done, unit: `/ ${data.week.planned}` },
    {
      label: "Weekly check-in",
      value: data.checkIn.status === "due" ? "Due" : "Sent",
      unit: data.checkIn.day,
      className: data.checkIn.status === "due" ? "text-warning" : "text-teal",
    },
  ]
  return (
    <Card asChild padding="none" className="min-h-[380px] md:col-span-2 xl:col-span-1">
      <section aria-label="Today's plan">
        <div className="absolute inset-y-0 right-0 w-full opacity-40 sm:w-[58%] sm:opacity-100">
          <Image
            src="/images/dumbbell-row.jpg"
            alt=""
            fill
            preload
            sizes="(min-width: 1280px) 320px, 100vw"
            className="object-cover object-[70%_25%]"
          />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-card from-40% via-card/70 via-55% to-transparent to-80%" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_100%_0%,color-mix(in_srgb,var(--primary)_35%,transparent),transparent_70%),radial-gradient(ellipse_55%_60%_at_100%_100%,color-mix(in_srgb,var(--teal)_30%,transparent),transparent_70%)]"
        />
        <div className="relative flex h-full flex-col items-start p-7">
          <p className="text-sm text-soft-foreground">{data.greeting}</p>
          <h2 className="mt-1.5 font-heading text-4xl leading-none font-bold uppercase sm:text-5xl">Today&apos;s plan</h2>
          <p className="mt-2.5 max-w-[460px] text-lead text-soft-foreground">
            {data.plan
              ? `${data.plan.name} · ${data.plan.minutes} min · assigned by ${data.plan.coachName}`
              : `No workout assigned yet. ${data.coachName ? `${data.coachName} will add your first plan soon.` : "Pick a program to get started."}`}
          </p>
          <dl className="mt-5 grid w-full max-w-[440px] grid-cols-3 gap-1.5 rounded-[18px] border border-foreground/8 bg-background/55 p-2">
            {stats.map((s) => (
              <div key={s.label} className="rounded-[14px] bg-foreground/4 px-3 py-3 sm:px-3.5">
                <dt className="text-xs text-sidebar-foreground">{s.label}</dt>
                <dd className="mt-1 flex flex-wrap items-baseline gap-x-1">
                  <span className={cn("font-heading text-[28px] leading-none font-bold", s.className)}>{s.value}</span>
                  <span className="text-meta text-sidebar-foreground">{s.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
          <Button size="lg" className="mt-6" asChild>
            {data.plan ? (
              <Link href="/workouts">
                <Play aria-hidden="true" />
                Start workout
              </Link>
            ) : (
              <Link href="/workouts/programs">
                <BookOpen aria-hidden="true" />
                Browse workouts
              </Link>
            )}
          </Button>
        </div>
      </section>
    </Card>
  )
}

type Period = "now" | "week"

/** The small rounded dropdown in the corner of the cards. */
function PeriodSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: Period
  onChange: (value: Period) => void
  options: [string, string]
}) {
  return (
    <Select
      aria-label={label}
      className="h-[34px] w-auto shrink-0 rounded-full bg-transparent pr-3 pl-3.5 text-meta font-semibold"
      value={value}
      onValueChange={(v) => onChange(v as Period)}
      options={[
        { value: "now", label: options[0] },
        { value: "week", label: options[1] },
      ]}
    />
  )
}

type StatProps = { dot: string; label: string; value: string; unit?: string }

function Stat({ dot, label, value, unit }: StatProps) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", dot)} />
        {label}
      </dt>
      <dd className="mt-1">
        <span className="block font-heading text-[22px] leading-tight font-bold">{value}</span>
        {unit && <span className="text-xs text-muted-foreground">{unit}</span>}
      </dd>
    </div>
  )
}

function ActivityCard({ data }: { data: DashboardData }) {
  const [period, setPeriod] = useState<Period>("now")
  const { targets } = data
  const logs = period === "now" ? data.activity.filter((l) => l.date === data.today) : data.activity
  const steps = Math.round(average(logs.map((l) => l.steps)))
  const minutes = Math.round(average(logs.map((l) => l.activeMinutes)))
  const km = average(logs.map((l) => l.distanceKm))
  const pct = Math.round((steps / targets.steps) * 100)
  const rings = [
    { value: steps, max: targets.steps, tone: "primary" as const },
    { value: minutes, max: targets.activeMinutes, tone: "teal" as const },
  ]
  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Activity">
        <CardHeader className="items-center">
          <CardTitle>Activity</CardTitle>
          <PeriodSelect label="Activity period" value={period} onChange={setPeriod} options={["Today", "7-day avg"]} />
        </CardHeader>
        {logs.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3.5 pt-4 text-center">
            <ProgressRing rings={rings} label="No activity logged">
              <span className="font-heading text-2xl font-bold text-disabled-foreground">0</span>
            </ProgressRing>
            <p className="text-sm text-soft-foreground">
              {period === "now" ? "No activity logged today." : "No activity logged this week."}
            </p>
            <Button variant="outline" size="sm" asChild>
              <Link href="/activity">
                <Plus aria-hidden="true" />
                Log activity
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-1 items-center justify-center py-4">
              <ProgressRing
                rings={rings}
                label={`${pct}% of the step goal, ${minutes} of ${targets.activeMinutes} active minutes`}
              >
                <span className="text-center">
                  <span className="block font-heading text-[26px] leading-tight font-bold">{pct}%</span>
                  <span className="block text-label font-normal tracking-normal text-muted-foreground">of step goal</span>
                </span>
              </ProgressRing>
            </div>
            <dl className="grid grid-cols-3 gap-2">
              <Stat dot="bg-primary" label="Steps" value={formatNumber(steps)} unit={`/ ${formatNumber(targets.steps)}`} />
              <Stat dot="bg-teal" label="Active" value={String(minutes)} unit={`/ ${targets.activeMinutes} min`} />
              <Stat dot="bg-disabled-foreground" label="Distance" value={km.toFixed(1)} unit="km" />
            </dl>
          </>
        )}
      </section>
    </Card>
  )
}

function CaloriesCard({ data }: { data: DashboardData }) {
  const [period, setPeriod] = useState<Period>("now")
  const target = data.targets.calories
  const sum = totals(data.entries)
  const days = [...data.previousCalories.map((d) => d.calories), data.entries.length ? sum.calories : null].filter(
    (kcal) => kcal !== null
  )
  const eaten = period === "now" ? sum.calories : Math.round(average(days))
  const left = target - eaten
  const isEmpty = period === "now" ? data.entries.length === 0 : days.length === 0
  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Calories">
        <CardHeader className="items-center">
          <CardTitle>Calories</CardTitle>
          <PeriodSelect label="Calories period" value={period} onChange={setPeriod} options={["Today", "7-day avg"]} />
        </CardHeader>
        {isEmpty ? (
          <EmptyState
            size="compact"
            className="my-auto"
            icon={<Apple />}
            description={period === "now" ? "No meals logged today. Add food to start." : "No meals logged this week."}
            action={
              <Button variant="outline" size="sm" asChild>
                <Link href="/nutrition">
                  <Plus aria-hidden="true" />
                  Add food
                </Link>
              </Button>
            }
          />
        ) : (
          <>
            <div className="flex flex-1 items-center justify-center py-4">
              <ProgressRing
                stroke={16}
                size={160}
                rings={[{ value: eaten, max: target, tone: left < 0 ? "warning" : "primary" }]}
                label={`${formatNumber(eaten)} of ${formatNumber(target)} kcal`}
              >
                <span className="text-center text-xs text-muted-foreground">
                  <span className="block font-heading text-[30px] leading-tight font-bold text-foreground">
                    {formatNumber(eaten)}
                  </span>
                  <span className="block">/ {formatNumber(target)} kcal</span>
                  <span className={cn("block font-semibold", left < 0 ? "text-warning" : "text-teal")}>
                    {formatNumber(Math.abs(left))} {left < 0 ? "over" : "left"}
                  </span>
                </span>
              </ProgressRing>
            </div>
            {period === "now" ? (
              <dl className="grid min-h-[70px] grid-cols-3 gap-2">
                <Stat dot="bg-primary" label="Protein" value={`${sum.proteinG} g`} />
                <Stat dot="bg-teal" label="Carbs" value={`${sum.carbsG} g`} />
                <Stat dot="bg-warning" label="Fat" value={`${sum.fatG} g`} />
              </dl>
            ) : (
              <p className="min-h-[70px] text-center text-meta text-muted-foreground">
                Average of {days.length} logged {days.length === 1 ? "day" : "days"}
              </p>
            )}
          </>
        )}
      </section>
    </Card>
  )
}

function SleepCard({ data }: { data: DashboardData }) {
  const [period, setPeriod] = useState<Period>("now")
  const lastNight = addDays(data.today, -1)
  const nights = dateRange(period === "now" ? lastNight : addDays(lastNight, -7), 7).map((date) => {
    const log = data.sleep.find((l) => l.nightDate === date)
    return {
      wakeDay: addDays(date, 1), // the design labels a night by the morning after it
      minutes: log ? sleepMinutes(log.bedtime, log.wakeTime) : null,
      quality: log?.quality,
    }
  })
  const logged = nights.filter((n) => n.minutes !== null)
  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Sleep">
        <CardHeader className="items-center">
          <CardTitle>Sleep</CardTitle>
          <PeriodSelect label="Sleep period" value={period} onChange={setPeriod} options={["This week", "Last week"]} />
        </CardHeader>
        {logged.length === 0 ? (
          <EmptyState
            size="compact"
            className="my-auto"
            icon={<Moon />}
            description={period === "now" ? "No sleep logged this week. Log last night to start." : "No sleep logged last week."}
            action={
              <Button variant="outline" size="sm" asChild>
                <Link href="/sleep">
                  <Plus aria-hidden="true" />
                  Log sleep
                </Link>
              </Button>
            }
          />
        ) : (
          <>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
              <p>
                <span className="block font-heading text-[40px] leading-none font-bold">
                  {formatDuration(average(logged.map((n) => n.minutes ?? 0)))}
                </span>
                <span className="mt-1 block text-meta text-muted-foreground">average per night</span>
              </p>
              <span className="flex items-center gap-1.5 text-meta text-soft-foreground">
                <Star aria-hidden="true" className="size-4 text-warning" />
                Quality {Math.round(average(logged.map((n) => n.quality ?? 0)))}/5
              </span>
            </div>
            <ul aria-label="Sleep per night" className="mt-auto flex h-[190px] items-end gap-2 pt-8">
              {nights.map((n, i) => {
                const last = i === nights.length - 1 && period === "now"
                const text = n.minutes === null ? "Not logged" : formatDurationShort(n.minutes)
                return (
                  <li key={n.wakeDay} className="group relative flex flex-1 flex-col items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute bottom-full z-10 mb-1.5 rounded-lg bg-foreground px-2 py-1 text-xs font-bold whitespace-nowrap text-background",
                        !last && "hidden group-hover:block"
                      )}
                    >
                      {text}
                    </span>
                    <span
                      className={cn(
                        "w-full max-w-7 rounded-full",
                        last ? "bg-primary" : "bg-selected group-hover:bg-border-hover",
                        n.minutes === null && "border border-dashed border-border-strong bg-transparent"
                      )}
                      style={{ height: n.minutes === null ? 28 : Math.round(n.minutes / 4.5) }}
                    />
                    <span
                      aria-hidden="true"
                      className={cn("text-xs", last ? "font-bold text-foreground" : "font-medium text-muted-foreground")}
                    >
                      {formatWeekday(n.wakeDay)[0]}
                    </span>
                    <span className="sr-only">
                      {formatWeekday(n.wakeDay)}: {text}
                    </span>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </section>
    </Card>
  )
}

function UpcomingWorkouts({ data }: { data: DashboardData }) {
  return (
    <Card asChild className="flex flex-col md:col-span-2 xl:col-span-1">
      <section aria-label="Upcoming workouts">
        <CardHeader className="items-center">
          <CardTitle>Upcoming workouts</CardTitle>
          <Link href="/workouts" className="text-sm font-semibold text-primary hover:text-link-hover">
            View all
          </Link>
        </CardHeader>
        {data.upcoming.length === 0 ? (
          <EmptyState
            size="compact"
            className="my-auto"
            icon={<CalendarDays />}
            description="No workouts scheduled yet."
            action={
              <Button variant="outline" size="sm" asChild>
                <Link href="/workouts/programs">
                  <Plus aria-hidden="true" />
                  Browse workouts
                </Link>
              </Button>
            }
          />
        ) : (
          <ul className="mt-3.5 flex flex-col gap-1">
            {data.upcoming.map((w) => {
              const days = daysBetween(data.today, w.date)
              return (
                <li key={w.id}>
                  <Link
                    href="/workouts"
                    className={cn(
                      "flex items-center gap-3.5 rounded-2xl border p-2.5 transition-colors",
                      days === 0 ? "border-primary/35 bg-primary/8 hover:bg-primary/12" : "border-transparent hover:bg-muted"
                    )}
                  >
                    <Image src={w.image} alt="" width={52} height={52} className="size-[52px] rounded-xl object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-lead font-semibold">{w.name}</span>
                      <span className="flex items-center gap-1.5 text-meta text-muted-foreground">
                        <Clock aria-hidden="true" className="size-3.5" />
                        {w.minutes} min
                      </span>
                    </span>
                    {days === 0 ? (
                      <StatusPill status="today" dot />
                    ) : (
                      <span className="text-meta whitespace-nowrap text-sidebar-foreground">
                        {days === 1 ? "Tomorrow" : formatWeekday(w.date)}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </Card>
  )
}

const cardLink = "inline-flex items-center gap-1.5 font-semibold text-primary hover:text-link-hover"

function MembershipCard({ membership: m }: { membership: DashboardData["membership"] }) {
  const overdue = m.status === "overdue"
  return (
    <Card asChild className={cn("flex min-h-[260px] flex-col items-start", overdue && "border-destructive")}>
      <section aria-label="Membership">
        <CardHeader className="w-full flex-wrap items-center gap-2">
          <CardTitle>Membership</CardTitle>
          <StatusPill status={m.status} dot>
            {m.month} · {m.status === "paid" ? "Paid" : overdue ? "Overdue" : "Due"}
          </StatusPill>
        </CardHeader>
        <p className="mt-4 flex flex-wrap items-baseline gap-x-2.5">
          <span className="font-heading text-[32px] leading-none font-bold">{m.plan}</span>
          <span className="text-lead text-soft-foreground">Rs {formatNumber(m.feePkr)} / month</span>
        </p>
        {m.status === "paid" ? (
          <p className="mt-4 text-sm text-muted-foreground">Next fee due {formatDate(m.nextDue)}</p>
        ) : (
          <p
            className={cn(
              "mt-4 flex gap-2.5 rounded-xl px-3.5 py-3 text-sm",
              overdue ? "bg-destructive/12 text-destructive-text" : "bg-warning/12 text-warning"
            )}
          >
            <CircleAlert aria-hidden="true" className="mt-0.5 size-[18px] shrink-0" />
            {m.month} fee {overdue ? "overdue" : "due"}. Please pay at the front desk.
          </p>
        )}
        <Link href="/membership" className={cn(cardLink, "mt-auto pt-5 text-sm")}>
          View history
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>
    </Card>
  )
}

function FeedbackCard() {
  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Feedback">
        <CardTitle>Something wrong in the gym?</CardTitle>
        <p className="mt-2.5 text-sm leading-normal text-muted-foreground">Report a broken machine or share feedback.</p>
        <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
          <Button variant="outline" asChild>
            <Link href="/support/complaint/new">
              <Wrench aria-hidden="true" />
              Make a complaint
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/support/feedback/new">
              <MessageSquareWarning aria-hidden="true" />
              Give feedback
            </Link>
          </Button>
        </div>
      </section>
    </Card>
  )
}

function Motivation() {
  return (
    <Card asChild padding="none" className="flex min-h-[260px] flex-col items-start p-6 md:col-span-2 xl:col-span-1">
      <section aria-label="Motivation">
        <span
          aria-hidden="true"
          className="absolute -right-3 -bottom-7 font-heading text-[150px] leading-none font-extrabold text-transparent select-none [-webkit-text-stroke:1px_var(--border)]"
        >
          MOVE
        </span>
        <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase">Keep moving</p>
        <p className="relative mt-3 font-heading text-[40px] leading-none font-bold uppercase">
          Small steps.
          <br />
          <span className="text-muted-foreground">Every day.</span>
        </p>
        <Link href="/nutrition" className={cn(cardLink, "relative mt-auto pt-6 text-lead")}>
          Log today&apos;s food
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>
    </Card>
  )
}
