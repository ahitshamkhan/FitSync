"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  BookOpen,
  CalendarDays,
  Flame,
  Layers,
  Play,
  Repeat,
  Shuffle,
  StickyNote,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { DifficultyBars } from "@/components/features/exercises/difficulty-bars"
import { Badge, StatusPill } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { FilterChip, FilterChipGroup } from "@/components/ui/filter-chip"
import { ProgressBar } from "@/components/ui/progress-bar"
import { toast } from "@/components/ui/toast"
import { useCloseOnHide } from "@/hooks/use-close-on-hide"
import { enrollInProgram } from "@/lib/api/workouts"
import { formatWeekday } from "@/lib/format"
import type { EnrolledProgram, Program, ProgramsData, ScheduleWeek } from "@/lib/types/workouts"
import { weekCaption } from "./workout-plan-view"
import { WorkoutsHeader } from "./workouts-header"

const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"] as const

export function ProgramsView({ data }: { data: ProgramsData }) {
  const [current, setCurrent] = useState(data.current)
  // The mock only has the schedule of the program the page was loaded with.
  const schedule = current?.id === data.current?.id ? data.thisWeek : null
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("All")
  const [switchTo, setSwitchTo] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  useCloseOnHide(setSwitchTo, null)

  const target = data.programs.find((p) => p.id === switchTo)
  const shown = data.programs.filter((p) => level === "All" || p.difficulty === level)

  async function enroll(program: Program) {
    setSaving(true)
    setCurrent(await enrollInProgram(program))
    setSaving(false)
    setSwitchTo(null)
    toast(`You're enrolled in ${program.name}`)
  }

  return (
    <>
      <WorkoutsHeader />
      <Tiles current={current} available={data.programs.length} />
      {current && <CurrentProgram program={current} />}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-2xl font-bold uppercase">All programs</h2>
        <FilterChipGroup label="Filter by level">
          {LEVELS.map((l) => (
            <FilterChip key={l} pressed={level === l} onClick={() => setLevel(l)}>
              {l}
            </FilterChip>
          ))}
        </FilterChipGroup>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((p) => (
          <li key={p.id}>
            <ProgramCard
              program={p}
              enrolled={current?.id === p.id}
              disabled={saving}
              onStart={() => (current ? setSwitchTo(p.id) : enroll(p))}
            />
          </li>
        ))}
      </ul>

      <div className={cn("grid grid-cols-1 gap-4", schedule && "xl:grid-cols-2")}>
        {schedule && <WeekOverview week={schedule} programWeeks={current?.weeks} />}
        <Included />
      </div>

      <footer className="mt-4 flex flex-wrap justify-between gap-2 border-t border-border pt-5 text-meta text-muted-foreground">
        <span>© 2026 FitSync · v1.0.0</span>
        <span>
          Need help choosing?{" "}
          <Link href="/my-coach" className="font-semibold text-primary hover:text-link-hover">
            Ask your coach
          </Link>
        </span>
      </footer>

      <ConfirmDialog
        open={target !== undefined}
        onOpenChange={(open) => !open && setSwitchTo(null)}
        title={`Switch to ${target?.name ?? "this program"}?`}
        description={`Upcoming workouts from ${current?.name ?? "your program"} will be removed. Completed sessions are kept.`}
        confirmLabel="Switch program"
        tone="default"
        loading={saving}
        onConfirm={() => target && enroll(target)}
      />
    </>
  )
}

function Tiles({ current, available }: { current: EnrolledProgram | null; available: number }) {
  const total = current ? current.weeks * current.sessionsPerWeek : 0
  const pct = current ? Math.round((current.sessionsDone / total) * 100) : 0
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Tile
        icon={TrendingUp}
        label="Program progress"
        value={current ? pct : "—"}
        unit={current ? "%" : undefined}
        note={current ? `${current.sessionsDone} of ${total} sessions done` : "No program yet"}
      >
        {current && (
          <span aria-hidden="true" className="flex h-[38px] flex-wrap items-end gap-1 overflow-hidden">
            {Array.from({ length: current.weeks }, (_, i) => {
              const share = current.weekCompletion[i]
              if (i + 1 === current.currentWeek) {
                return <span key={i} className="h-full w-1.5 rounded-[3px] border-[1.5px] border-dashed border-primary" />
              }
              return (
                <span
                  key={i}
                  className={cn("w-1.5 rounded-[3px]", share ? "bg-primary" : "bg-accent-strong")}
                  style={{ height: `${(share || 1) * 100}%` }}
                />
              )
            })}
          </span>
        )}
      </Tile>
      <Tile
        icon={CalendarDays}
        label="Current week"
        value={current?.currentWeek ?? "—"}
        unit={current ? `/ ${current.weeks}` : undefined}
        note={current ? `of ${current.name}` : "Pick a program to begin"}
      />
      <Tile
        icon={Repeat}
        label="Sessions a week"
        value={current?.sessionsPerWeek ?? "—"}
        note={current ? "as planned" : "Set by your program"}
      />
      <Tile icon={Layers} label="Programs available" value={available} note="ready to start" />
    </div>
  )
}

type TileProps = {
  icon: LucideIcon
  label: string
  value: React.ReactNode
  unit?: string
  note: string
  children?: React.ReactNode
}

function Tile({ icon: Icon, label, value, unit, note, children }: TileProps) {
  return (
    <Card asChild className="flex items-center gap-4 px-[22px] py-5">
      <section aria-label={label}>
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/8 text-primary"
        >
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-meta font-semibold text-soft-foreground">{label}</h2>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="font-heading text-[34px] leading-none font-bold">{value}</span>
            {unit && <span className="text-lead text-muted-foreground">{unit}</span>}
          </p>
          <p className="mt-1 text-meta text-muted-foreground">{note}</p>
        </div>
        {children}
      </section>
    </Card>
  )
}

function CurrentProgram({ program }: { program: EnrolledProgram }) {
  const pct = Math.round((program.sessionsDone / (program.weeks * program.sessionsPerWeek)) * 100)
  return (
    <Card asChild padding="none" className="flex flex-col md:flex-row">
      <section aria-label="Currently running">
        <div className="relative h-44 md:h-auto md:w-[32%] md:max-w-[360px]">
          <Image
            src={program.image}
            alt=""
            fill
            sizes="(min-width: 768px) 360px, 100vw"
            className="object-cover object-[center_40%]"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-transparent from-55% to-secondary max-md:hidden" />
        </div>
        <div className="relative flex flex-1 flex-wrap items-center gap-6 bg-[radial-gradient(ellipse_60%_90%_at_100%_0%,color-mix(in_srgb,var(--primary)_12%,transparent),transparent_70%),radial-gradient(ellipse_50%_80%_at_100%_100%,color-mix(in_srgb,var(--teal)_10%,transparent),transparent_70%)] p-6 sm:p-8">
          <div className="min-w-0 flex-1 basis-64">
            <p className="text-xs font-bold tracking-[0.1em] text-primary uppercase">Currently running</p>
            <h2 className="mt-2.5 font-heading text-4xl leading-none font-bold uppercase">{program.name}</h2>
            <p className="mt-2 text-lead text-soft-foreground">
              {program.weeks} weeks · {program.sessionsPerWeek} sessions a week · You&apos;re in week {program.currentWeek}
            </p>
            <div className="mt-5 flex items-center gap-4">
              <ProgressBar label="Program progress" value={pct} valueText={`${pct}%`} />
              <span className="font-heading text-[22px] font-bold">{pct}%</span>
            </div>
          </div>
          <Button size="lg" asChild>
            <Link href="/workouts">
              <Play aria-hidden="true" />
              Continue
            </Link>
          </Button>
        </div>
      </section>
    </Card>
  )
}

type ProgramCardProps = { program: Program; enrolled: boolean; disabled: boolean; onStart: () => void }

function ProgramCard({ program: p, enrolled, disabled, onStart }: ProgramCardProps) {
  const facts = [
    { icon: CalendarDays, text: `${p.weeks} weeks` },
    { icon: Repeat, text: `${p.sessionsPerWeek} a week` },
    { icon: Target, text: p.focus },
  ]
  return (
    <Card asChild padding="none" className="flex h-full flex-col">
      <article>
        <div className="relative h-[190px] bg-radial-[ellipse_at_50%_30%] from-border to-card-end to-70%">
          <Image
            src={p.image}
            alt=""
            fill
            sizes="(min-width: 1280px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-[center_30%]"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-transparent from-45% to-card-end" />
          <Badge variant="overlay" className="absolute top-3.5 left-3.5 h-7 gap-2 border border-foreground/12 px-3">
            <DifficultyBars level={p.difficulty} className="h-3.5" />
            {p.difficulty}
          </Badge>
        </div>
        <div className="flex flex-1 flex-col px-[22px] pt-[18px] pb-[22px]">
          <h3 className="font-heading text-2xl leading-tight font-bold uppercase">{p.name}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
          <ul className="mt-3.5 mb-4 flex flex-wrap gap-x-[18px] gap-y-1.5 text-meta text-soft-foreground">
            {facts.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-1.5">
                <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex justify-end">
            {enrolled ? (
              <StatusPill status="active" dot className="my-[9px]">
                Your program
              </StatusPill>
            ) : (
              <Button variant="outline" disabled={disabled} aria-label={`Start program ${p.name}`} onClick={onStart}>
                Start program
              </Button>
            )}
          </div>
        </div>
      </article>
    </Card>
  )
}

function WeekOverview({ week, programWeeks }: { week: ScheduleWeek; programWeeks?: number }) {
  // Caption order differs from My plan here: "Week 3 of 8 · 14 – 20 Dec".
  const caption = weekCaption(week, programWeeks).split(" · ").reverse().join(" · ")
  return (
    <Card asChild>
      <section aria-label="This week">
        <CardHeader className="items-center">
          <CardTitle>This week</CardTitle>
          <span className="text-meta text-muted-foreground">{caption}</span>
        </CardHeader>
        <ul className="mt-4 flex flex-col gap-2">
          {week.days.map((d) => {
            const isToday = d.status === "today"
            return (
              <li
                key={d.date}
                className={cn(
                  "flex min-h-[52px] items-center gap-3.5 rounded-[14px] px-[18px] py-2 text-lead",
                  isToday && "bg-primary/14 shadow-[inset_3px_0_0_var(--primary)]",
                  !isToday && d.workout && "bg-muted",
                  !d.workout && "border border-dashed border-border text-subtle-foreground"
                )}
              >
                <span
                  className={cn(
                    "w-11 shrink-0 text-meta font-bold tracking-wide uppercase",
                    isToday ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {formatWeekday(d.date).slice(0, 3)}
                </span>
                <span className={cn("min-w-0 flex-1", d.workout && "font-semibold")}>{d.workout?.name ?? "Rest"}</span>
                <span className="text-right text-meta text-muted-foreground">
                  {d.workout ? `${d.workout.exercises} exercises · ${d.workout.minutes} min` : "Recovery day"}
                </span>
                {isToday && <StatusPill status="today" dot className="max-sm:hidden" />}
              </li>
            )
          })}
        </ul>
      </section>
    </Card>
  )
}

const INCLUDED: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: CalendarDays, title: "Your week, planned", text: "Workouts land on your schedule as soon as you enroll." },
  {
    icon: TrendingUp,
    title: "Progress you can see",
    text: "Duration, volume and calories saved after every session.",
  },
  { icon: StickyNote, title: "Coach notes", text: "Your coach can add tips to any workout in your plan." },
  { icon: BookOpen, title: "Exercise how-tos", text: "Every movement links to steps and the muscles it works." },
  { icon: Shuffle, title: "Switch any time", text: "Change program whenever you like. Finished sessions stay." },
  { icon: Flame, title: "Calorie estimates", text: "Each session estimates calories burned from your weight." },
]

function Included() {
  return (
    <Card asChild>
      <section aria-label="What every program includes">
        <CardTitle>What every program includes</CardTitle>
        <ul className="mt-5 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
          {INCLUDED.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-3.5">
              <span
                aria-hidden="true"
                className="flex size-[50px] shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/8 text-primary"
              >
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block text-lead font-semibold">{title}</span>
                <span className="mt-0.5 block text-sm leading-normal text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </Card>
  )
}
