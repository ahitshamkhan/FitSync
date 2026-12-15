"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Dumbbell,
  Flame,
  Layers,
  Play,
  Send,
  Timer,
  UserRound,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { ProgressRing } from "@/components/charts"
import { Avatar } from "@/components/ui/avatar"
import { Badge, StatusPill } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { Select } from "@/components/ui/select"
import { useAddedExercises } from "@/hooks/use-added-exercises"
import { startSession } from "@/lib/api/workouts"
import { formatDayMonth, formatNumber, formatSigned, formatWeekday } from "@/lib/format"
import { formatDuration } from "@/lib/sleep"
import type {
  CoachNotes,
  CompletedSession,
  DayStatus,
  EnrolledProgram,
  ScheduleWeek,
  SessionProgress,
  TodayExercise,
  TodayWorkout,
  VolumePeriod,
  WorkoutPlanData,
} from "@/lib/types/workouts"
import { WorkoutsHeader } from "./workouts-header"

export function WorkoutPlanView({ data }: { data: WorkoutPlanData }) {
  const { today, program } = data
  const added = useAddedExercises()
  const [progress, setProgress] = useState(today?.progress ?? null)
  const [starting, setStarting] = useState(false)

  if (!today) {
    return (
      <>
        <WorkoutsHeader />
        <Card asChild>
          <section aria-label="No plan yet">
            <EmptyState
              icon={<Layers />}
              title="No plan yet"
              description="Pick a program and we'll fill your week."
              action={
                <Button size="lg" asChild>
                  <Link href="/workouts/programs">
                    <Layers aria-hidden="true" />
                    Choose a program
                  </Link>
                </Button>
              }
            />
          </section>
        </Card>
        <FromYourCoach data={data.coachNotes} />
      </>
    )
  }

  const exercises: TodayExercise[] = [
    ...today.exercises,
    ...added.map((e) => ({
      id: e.id,
      name: e.name,
      muscle: e.primaryMuscle,
      prescription: "3 x 10-12",
      image: e.image,
    })),
  ]

  async function start() {
    setStarting(true)
    await startSession(today!.id)
    setProgress(today!.exercises.map(() => "todo"))
    setStarting(false)
  }

  return (
    <>
      <WorkoutsHeader
        actions={
          progress ? (
            <Button size="lg" asChild>
              <Link href={`/workouts/session/${today.id}`}>
                <Play aria-hidden="true" />
                Continue workout
              </Link>
            </Button>
          ) : (
            <Button size="lg" onClick={start} loading={starting}>
              {!starting && <Play aria-hidden="true" />}
              Start workout
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2.2fr)_minmax(0,2.5fr)]">
        <TodayHero data={data} today={today} program={program} />
        <TodaysExercises workout={today} exercises={exercises} progress={progress} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)_minmax(0,1.16fr)]">
        {data.thisWeek && data.lastWeek && (
          <WeeklySchedule thisWeek={data.thisWeek} lastWeek={data.lastWeek} programWeeks={program?.weeks} />
        )}
        {data.volume.length > 0 && <TrainingVolume periods={data.volume} />}
        <RecentSessions sessions={data.recentSessions} />
      </div>

      <FromYourCoach data={data.coachNotes} />
    </>
  )
}

function TodayHero({
  data,
  today,
  program,
}: {
  data: WorkoutPlanData
  today: TodayWorkout
  program: EnrolledProgram | null
}) {
  const { workouts, minutes, streakDays } = data.monthStats
  const stats = [
    { label: "Workouts this month", value: workouts },
    { label: "Training time", value: formatDuration(minutes), unit: "this month" },
    { label: "Streak", value: streakDays, unit: streakDays === 1 ? "day" : "days" },
  ]
  return (
    <Card asChild padding="none" className="min-h-[440px]">
      <section aria-label="Today's workout">
        <div className="absolute inset-y-0 right-0 w-full opacity-50 sm:w-[55%] sm:opacity-100">
          <Image
            src="/images/dumbbell-row.jpg"
            alt=""
            fill
            preload
            sizes="(min-width: 1280px) 300px, 100vw"
            className="object-cover object-[70%_25%]"
          />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-card via-card/80 via-45% to-transparent to-78%" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_100%_0%,color-mix(in_srgb,var(--primary)_35%,transparent),transparent_70%),radial-gradient(ellipse_55%_60%_at_100%_100%,color-mix(in_srgb,var(--teal)_30%,transparent),transparent_70%)]"
        />
        <div className="relative flex h-full min-h-[440px] flex-col p-7">
          <p className="text-sm text-soft-foreground">Let&apos;s train, {data.firstName}</p>
          <h2 className="mt-1.5 max-w-[360px] font-heading text-4xl leading-[0.96] font-bold uppercase sm:text-[44px]">
            Today: <span className="text-primary">{today.focus}</span>
            {today.name.slice(today.focus.length)}
          </h2>
          {program && (
            <p className="mt-3 flex items-center gap-2 text-sm text-soft-foreground">
              <Layers aria-hidden="true" className="size-4 shrink-0" />
              Program: {program.name} · Week {program.currentWeek} of {program.weeks}
            </p>
          )}
          <dl className="mt-auto grid max-w-[460px] grid-cols-3 gap-1.5 rounded-[18px] border border-foreground/8 bg-background/55 p-2">
            {stats.map((s) => (
              <div key={s.label} className="rounded-[14px] bg-foreground/4 px-3 py-3 sm:px-3.5">
                <dt className="text-xs text-sidebar-foreground">{s.label}</dt>
                <dd className="mt-1 flex flex-wrap items-baseline gap-x-1">
                  <span className="font-heading text-[22px] leading-tight font-bold sm:text-[26px]">{s.value}</span>
                  {s.unit && <span className="text-xs text-sidebar-foreground">{s.unit}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </Card>
  )
}

function TodaysExercises({
  workout,
  exercises,
  progress,
}: {
  workout: TodayWorkout
  exercises: TodayExercise[]
  progress: SessionProgress[] | null
}) {
  const done = progress?.filter((p) => p === "done").length ?? 0
  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Today's exercises">
        <CardHeader className="items-center">
          <CardTitle>Today&apos;s exercises</CardTitle>
          {progress ? (
            <StatusPill status="due" dot>
              In progress · {done} of {exercises.length}
            </StatusPill>
          ) : (
            <span className="text-meta text-muted-foreground">{exercises.length} exercises</span>
          )}
        </CardHeader>
        <ol className="mt-3 mb-3 flex flex-col gap-0.5">
          {exercises.map((e, i) => (
            <li key={e.id}>
              <Link
                href={`/exercises/${e.id}`}
                className="flex items-center gap-3.5 rounded-[14px] px-2.5 py-2 transition-colors hover:bg-muted"
              >
                <span aria-hidden="true" className="w-[22px] text-center text-meta text-subtle-foreground">
                  {i + 1}
                </span>
                <Image
                  src={e.image}
                  alt=""
                  width={44}
                  height={44}
                  className="size-11 shrink-0 rounded-xl bg-muted object-cover object-top"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lead leading-tight font-semibold">{e.name}</span>
                  <span className="text-xs font-semibold text-link-hover">{e.muscle}</span>
                </span>
                <span className="font-heading text-[17px] font-bold whitespace-nowrap">{e.prescription}</span>
                {progress && <ExerciseProgress value={progress[i] ?? "todo"} />}
                <ChevronRight aria-hidden="true" className="hidden size-4 shrink-0 text-disabled-foreground sm:block" />
              </Link>
            </li>
          ))}
        </ol>
        <p className="mt-auto flex flex-wrap gap-x-6 gap-y-2 rounded-[14px] bg-muted px-4 py-3 text-sm text-soft-foreground">
          <span className="flex items-center gap-2">
            <Timer aria-hidden="true" className="size-4 text-muted-foreground" />
            Est. duration <strong className="text-foreground">{workout.minutes} min</strong>
          </span>
          <span className="flex items-center gap-2">
            <Flame aria-hidden="true" className="size-4 text-muted-foreground" />
            Est. calories <strong className="text-foreground">{formatNumber(workout.calories)} kcal</strong>
          </span>
        </p>
      </section>
    </Card>
  )
}

function ExerciseProgress({ value }: { value: SessionProgress }) {
  if (value === "done") {
    return (
      <span
        role="img"
        aria-label="Done"
        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-teal text-primary-foreground"
      >
        <Check aria-hidden="true" className="size-4" strokeWidth={2.5} />
      </span>
    )
  }
  return (
    <ProgressRing
      className="shrink-0"
      size={28}
      stroke={3}
      rings={[{ value: value === "partial" ? 50 : 0, max: 100, tone: "primary" }]}
      label={value === "partial" ? "In progress" : "Not started"}
    />
  )
}

/** Today / Upcoming / Done / Missed. Rest days have no pill. */
export function DayStatusPill({ status }: { status: DayStatus }) {
  if (status === "rest") return null
  if (status === "upcoming") return <Badge variant="outline">Upcoming</Badge>
  return <StatusPill status={status} dot />
}

function WeeklySchedule({
  thisWeek,
  lastWeek,
  programWeeks,
}: {
  thisWeek: ScheduleWeek
  lastWeek: ScheduleWeek
  programWeeks?: number
}) {
  const [week, setWeek] = useState<"last" | "this">("this")
  const shown = week === "this" ? thisWeek : lastWeek
  return (
    <Card asChild>
      <section aria-label="Weekly schedule">
        <CardHeader>
          <div>
            <CardTitle>{week === "this" ? "This week" : "Last week"}</CardTitle>
            <p className="mt-1 text-meta text-muted-foreground">{weekCaption(shown, programWeeks)}</p>
          </div>
          <SegmentedControl<"last" | "this">
            label="Week"
            size="sm"
            className="shrink-0"
            value={week}
            onValueChange={setWeek}
            options={[
              { value: "last", label: "Last week" },
              { value: "this", label: "This week" },
            ]}
          />
        </CardHeader>
        <ul className="mt-3 flex flex-col gap-0.5">
          {shown.days.map((d) => {
            const [weekday, ...date] = formatWeekday(d.date).split(" ")
            const isToday = d.status === "today"
            return (
              <li
                key={d.date}
                aria-current={isToday ? "date" : undefined}
                className={cn(
                  "flex h-12 items-center gap-3.5 rounded-xl px-3",
                  isToday && "bg-primary/7 shadow-[inset_3px_0_0_var(--primary)]"
                )}
              >
                <span className="w-14 shrink-0 leading-tight">
                  <span className={cn("block text-meta font-semibold", isToday ? "text-primary" : "text-soft-foreground")}>
                    {weekday}
                  </span>
                  <span className="text-xs text-subtle-foreground">{date.join(" ")}</span>
                </span>
                <span
                  className={cn("min-w-0 flex-1 text-sm", d.workout ? "font-semibold" : "text-subtle-foreground")}
                >
                  {d.workout?.name ?? "Rest day"}
                </span>
                <DayStatusPill status={d.status} />
              </li>
            )
          })}
        </ul>
      </section>
    </Card>
  )
}

/** "14 – 20 Dec · Week 3 of 8" */
export function weekCaption(week: ScheduleWeek, programWeeks?: number) {
  const first = week.days[0].date
  const last = week.days[week.days.length - 1].date
  const sameMonth = first.slice(0, 7) === last.slice(0, 7)
  const from = sameMonth ? String(Number(first.slice(8))) : formatDayMonth(first)
  return `${from} – ${formatDayMonth(last)}${programWeeks ? ` · Week ${week.week} of ${programWeeks}` : ""}`
}

function TrainingVolume({ periods }: { periods: VolumePeriod[] }) {
  const [id, setId] = useState(periods[0].id)
  const period = periods.find((p) => p.id === id) ?? periods[0]
  const top = Math.max(1, ...period.bars.map((b) => b.kg ?? 0))
  const up = period.changePct >= 0
  const Arrow = up ? ArrowUp : ArrowDown
  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Training volume">
        <CardHeader className="items-center">
          <CardTitle>Training volume</CardTitle>
          <Select
            aria-label="Volume period"
            className="h-[34px] w-auto shrink-0 rounded-full bg-transparent pr-3 pl-3.5 text-meta whitespace-nowrap"
            value={id}
            onValueChange={(v) => setId(v as VolumePeriod["id"])}
            options={periods.map((p) => ({ value: p.id, label: p.label }))}
          />
        </CardHeader>
        <p className="mt-4">
          <span className="font-heading text-[44px] leading-none font-bold">{formatNumber(period.totalKg)}</span>{" "}
          <span className="text-base text-muted-foreground">kg</span>
        </p>
        <p
          className={cn(
            "mt-1.5 flex items-center gap-1 text-meta font-semibold",
            up ? "text-teal" : "text-muted-foreground"
          )}
        >
          <Arrow aria-hidden="true" className="size-3.5" />
          {formatSigned(period.changePct)}% vs {period.versus}
        </p>
        <ul
          aria-label={period.id === "7d" ? "Volume per day" : "Volume per week"}
          className="mt-auto flex h-[210px] items-end gap-2 pt-6"
        >
          {period.bars.map((b) => (
            <li key={b.label} className="group relative flex min-w-0 flex-1 flex-col items-center gap-2">
              {b.kg === null ? (
                <span className="h-[18px] w-full max-w-[30px] rounded-lg border-[1.5px] border-dashed border-primary" />
              ) : (
                <span
                  className={cn(
                    "w-full max-w-[30px] rounded-lg transition-colors",
                    b.kg ? "bg-border-strong group-hover:bg-border-hover" : "bg-chart-grid"
                  )}
                  style={{ height: b.kg ? Math.round((b.kg / top) * 130) : 6 }}
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "text-xs whitespace-nowrap",
                  b.kg === null ? "font-bold text-primary" : "text-muted-foreground"
                )}
              >
                {b.label}
              </span>
              <span className="sr-only">
                {b.label}: {volumeText(b.kg)}
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-full z-10 mb-1.5 hidden rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-foreground shadow-pop group-hover:block"
              >
                {volumeText(b.kg)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </Card>
  )
}

function volumeText(kg: number | null) {
  if (kg === null) return "Not trained yet today"
  return kg === 0 ? "Rest" : `${formatNumber(kg)} kg`
}

function RecentSessions({ sessions }: { sessions: CompletedSession[] }) {
  const [all, setAll] = useState(false)
  const shown = all ? sessions : sessions.slice(0, 3)
  return (
    <Card asChild>
      <section aria-label="Recent sessions">
        <CardHeader className="items-center">
          <CardTitle>Recent sessions</CardTitle>
          {sessions.length > 3 && (
            <Button variant="link" size="sm" aria-expanded={all} className="h-auto" onClick={() => setAll(!all)}>
              {all ? "Show less" : "View all"}
            </Button>
          )}
        </CardHeader>
        {sessions.length === 0 ? (
          <EmptyState size="compact" icon={<Dumbbell />} description="No completed workouts yet." />
        ) : (
          <ul className={cn("mt-3 flex flex-col gap-1", all && "max-h-[340px] overflow-y-auto")}>
            {shown.map((s) => (
              <li key={s.id} className="flex items-center gap-3.5 rounded-2xl p-2.5">
                <Image src={s.image} alt="" width={52} height={52} className="size-[52px] rounded-xl object-cover" />
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block truncate text-lead font-semibold">{s.name}</span>
                  <span className="block text-meta text-muted-foreground">{formatWeekday(s.date)}</span>
                  <span className="block text-meta text-soft-foreground">
                    {s.minutes} min · {s.calories} kcal
                  </span>
                </span>
                <span
                  role="img"
                  aria-label="Completed"
                  className="flex size-[26px] shrink-0 items-center justify-center rounded-full bg-teal/15 text-teal"
                >
                  <Check aria-hidden="true" className="size-3.5" />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Card>
  )
}

function FromYourCoach({ data }: { data: CoachNotes | null }) {
  if (!data) {
    return (
      <Card asChild>
        <section aria-label="From your coach">
          <CardTitle>From your coach</CardTitle>
          <div className="mt-3.5 flex items-center gap-4 rounded-2xl bg-sunken p-4">
            <span
              aria-hidden="true"
              className="flex size-11 items-center justify-center rounded-full bg-muted text-subtle-foreground"
            >
              <UserRound className="size-5" />
            </span>
            <p className="text-sm text-muted-foreground">You don&apos;t have a coach yet.</p>
          </div>
        </section>
      </Card>
    )
  }
  return (
    <Card asChild>
      <section aria-label="From your coach">
        <CardHeader className="flex-wrap items-center">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
            <CardTitle>From your coach</CardTitle>
            <span className="flex items-center gap-2.5 rounded-full bg-muted py-1 pr-3 pl-1 text-sm font-semibold">
              <Avatar name={data.coach.name} src={data.coach.photoUrl} size="xs" />
              {data.coach.name}
            </span>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/my-coach/messages">
              <Send aria-hidden="true" />
              Message
            </Link>
          </Button>
        </CardHeader>
        <ul className="mt-3.5">
          {data.notes.map((n) => (
            <li key={n.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/60 px-1 py-3.5">
              <span className="min-w-0 flex-1 basis-52">
                <span className="block text-lead font-semibold">{n.workout}</span>
                <span className="block text-meta text-muted-foreground">“{n.note}”</span>
              </span>
              <span className="w-[90px] text-meta text-soft-foreground">{formatWeekday(n.date)}</span>
              <span className="flex w-24 justify-end">
                <DayStatusPill status={n.status} />
              </span>
            </li>
          ))}
        </ul>
      </section>
    </Card>
  )
}
