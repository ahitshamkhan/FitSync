import { CalendarDays, CircleCheck, PartyPopper } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { ProgressBar } from "@/components/ui/progress-bar"
import { daysBetween, formatDayMonth, formatNumber } from "@/lib/format"
import type { Goal } from "@/lib/types/progress"

const STATUS = {
  Active: { label: "Active", variant: "primary" },
  Achieved: { label: "Achieved", variant: "success" },
  NotAchieved: { label: "Not achieved", variant: "danger" },
} as const

function describe(goal: Goal): { title: string; detail: string } {
  const by = goal.targetDate ? ` by ${formatDayMonth(goal.targetDate)}` : ""
  switch (goal.type) {
    case "TargetWeight":
      return {
        title: `Reach ${goal.targetValue} kg${by}`,
        detail:
          goal.status === "NotAchieved" && goal.targetDate
            ? `Target weight · ended ${formatDayMonth(goal.targetDate)}`
            : `Target weight · started at ${(goal.startValue ?? goal.currentValue).toFixed(1)} kg`,
      }
    case "WeeklyWorkouts":
      return { title: `${goal.targetValue} workouts a week`, detail: "Weekly workouts · ongoing" }
    case "DailySteps":
      return { title: `${formatNumber(goal.targetValue)} steps a day`, detail: "Daily steps · for 7 days in a row" }
    case "SleepHours":
      return { title: `Sleep ${goal.targetValue} hours`, detail: "Sleep hours · 7-night average" }
  }
}

export function GoalCard({ goal, today }: { goal: Goal; today: string }) {
  const { title, detail } = describe(goal)
  const status = STATUS[goal.status]
  const ended = goal.status === "NotAchieved"

  return (
    <Card asChild className="flex h-full flex-col gap-3 p-5">
      <article>
        <div className="flex items-start gap-2.5">
          {goal.status === "Achieved" && (
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-teal/15 text-teal">
              <CircleCheck className="size-5" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h3 className={cn("text-base leading-snug font-semibold", ended && "text-soft-foreground")}>{title}</h3>
            <p className="mt-1 text-meta text-muted-foreground">{detail}</p>
          </div>
          <Badge variant={status.variant}>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
            {status.label}
          </Badge>
        </div>
        {goal.status === "Active" && <ActiveProgress goal={goal} today={today} />}
        {goal.achievedAt && (
          <p className="flex items-center gap-2 text-sm font-semibold text-teal">
            <PartyPopper aria-hidden="true" className="size-4" />
            Achieved on {formatDayMonth(goal.achievedAt)}
          </p>
        )}
        {ended && goal.targetDate && (
          <p className="text-meta text-muted-foreground">
            Ended {formatDayMonth(goal.targetDate)}
            {goal.type === "TargetWeight" && ` at ${goal.currentValue} kg`}.
          </p>
        )}
      </article>
    </Card>
  )
}

function ActiveProgress({ goal, today }: { goal: Goal; today: string }) {
  if (goal.type === "WeeklyWorkouts") {
    const isMonday = new Date(today).getUTCDay() === 1
    return (
      <>
        <div>
          <p className="mb-1.5 flex justify-between text-meta text-soft-foreground">
            This week
            <strong className="text-foreground">
              {goal.currentValue} / {goal.targetValue}
            </strong>
          </p>
          <div aria-hidden="true" className="flex gap-1.5">
            {Array.from({ length: goal.targetValue }, (_, i) => (
              <span key={i} className={cn("h-2 flex-1 rounded-full", i < goal.currentValue ? "bg-primary" : "bg-accent-strong")} />
            ))}
          </div>
        </div>
        {goal.previousValue !== null && (
          <p className="text-meta text-muted-foreground">
            Last week: {goal.previousValue} / {goal.targetValue}
            {isMonday && " · week started today"}
          </p>
        )}
      </>
    )
  }

  // From the start value to the target; works for losing and for gaining.
  const start = goal.startValue ?? 0
  const total = Math.abs(goal.targetValue - start)
  const direction = goal.targetValue < start ? -1 : 1
  const done = Math.round(Math.min(total, Math.max(0, (goal.currentValue - start) * direction)) * 10) / 10
  const text =
    goal.type === "TargetWeight"
      ? `${done} of ${total} kg ${direction < 0 ? "lost" : "gained"}`
      : `${formatNumber(done)} of ${formatNumber(total)}`
  const daysLeft = goal.targetDate ? daysBetween(today, goal.targetDate) : null

  return (
    <>
      <div>
        <p className="mb-1.5 flex justify-between text-meta text-soft-foreground">
          {text}
          <strong className="text-foreground">{total ? Math.round((done / total) * 100) : 100}%</strong>
        </p>
        <ProgressBar size="sm" value={done} max={total || 1} label={text} />
      </div>
      {daysLeft !== null && (
        <p className="flex items-center gap-1.5 text-meta text-muted-foreground">
          <CalendarDays aria-hidden="true" className="size-3.5" />
          {daysLeft} {daysLeft === 1 ? "day" : "days"} left
        </p>
      )}
    </>
  )
}
