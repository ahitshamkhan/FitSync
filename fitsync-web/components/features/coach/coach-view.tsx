"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Droplet,
  Egg,
  Flame,
  Footprints,
  Info,
  Layers,
  MessageCircle,
  Moon,
  Scale,
  UserCheck,
  type LucideProps,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { BarbellIcon } from "@/components/icons/barbell-icon"
import { PageHeader } from "@/components/layout/page-header"
import { Avatar } from "@/components/ui/avatar"
import { Badge, StatusPill } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { SectionTabs } from "@/components/ui/section-tabs"
import { toast } from "@/components/ui/toast"
import { submitCheckIn } from "@/lib/api/my-coach"
import { addDays, formatDayMonth, formatNumber, formatSigned, formatTime, formatWeekday } from "@/lib/format"
import { formatDuration } from "@/lib/sleep"
import type { CheckIn, CheckInInput, Coach, CoachPageData, Message, WeekSummary } from "@/lib/types/coach"
import { CheckInForm } from "./check-in-form"

/** "7 – 13 Dec" or "30 Nov – 6 Dec" for the week starting on a Monday. */
function weekLabel(weekStart: string) {
  const end = addDays(weekStart, 6)
  const sameMonth = weekStart.slice(0, 7) === end.slice(0, 7)
  return `${sameMonth ? Number(weekStart.slice(8)) : formatDayMonth(weekStart)} – ${formatDayMonth(end)}`
}

export function CoachView({ data }: { data: CoachPageData }) {
  const { coach, weekStart, summary, messages, memberId } = data
  const [checkIns, setCheckIns] = useState(data.checkIns)
  const current = checkIns.find((c) => c.weekStart === weekStart)
  const unread = messages.filter((m) => m.receiverId === memberId && m.readAt === null).length

  async function submit(input: CheckInInput) {
    const saved = await submitCheckIn(input)
    setCheckIns((all) => [saved, ...all])
    toast("Check-in sent to your coach")
  }

  return (
    <>
      <PageHeader title="My coach" description="Check in every week and stay on track together." />
      <SectionTabs
        label="Coach sections"
        className="my-4"
        tabs={[
          { href: "/my-coach", label: "Check-ins" },
          { href: "/my-coach/messages", label: "Messages", count: unread, countLabel: `${unread} unread` },
        ]}
      />

      {coach === null ? (
        <Card>
          <EmptyState
            icon={<UserCheck />}
            title="No coach yet"
            description="The gym will assign you a coach. Ask at the front desk if you are waiting."
          />
        </Card>
      ) : (
        <>
          <CoachCard coach={coach} />
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <Card asChild>
              <section aria-label="Weekly check-in">
                <CardHeader className="flex-wrap">
                  <div>
                    <CardTitle className="text-[22px]">Weekly check-in · {weekLabel(weekStart)}</CardTitle>
                    <p className="mt-1 text-meta text-muted-foreground">
                      {current
                        ? `Sent ${formatWeekday(current.submittedAt)}, ${formatTime(current.submittedAt)}`
                        : "How did last week go? Takes about a minute."}
                    </p>
                  </div>
                  {current ? (
                    <StatusPill dot status={current.coachReply ? "replied" : "awaiting"} />
                  ) : (
                    <span className="text-meta text-muted-foreground">Not sent yet</span>
                  )}
                </CardHeader>
                {current ? (
                  <SentCheckIn checkIn={current} />
                ) : (
                  <CheckInForm weekStart={weekStart} defaultWeightKg={data.latestWeightKg} onSubmit={submit} />
                )}
                {summary && <Week summary={summary} label={weekLabel(weekStart)} />}
              </section>
            </Card>
            <div className="flex flex-col gap-4">
              <RecentMessages messages={messages} memberId={memberId} coach={coach} unread={unread} />
              <History checkIns={checkIns} weekStart={weekStart} />
            </div>
          </div>
        </>
      )}
    </>
  )
}

function CoachCard({ coach }: { coach: Coach }) {
  return (
    <Card asChild className="flex flex-wrap items-center gap-5">
      <section aria-label="Your coach">
        <Avatar name={coach.fullName} src={coach.photoUrl} size="lg" className="size-[76px] border-2 border-border" />
        <div className="min-w-0 flex-[1_1_240px]">
          <p className="text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase">Your coach</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2 className="font-heading text-[26px] leading-tight font-bold uppercase">{coach.fullName}</h2>
            <Badge variant="primary">{coach.specialization}</Badge>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">Your coach since {formatDayMonth(coach.since)}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/my-coach/messages">
            <MessageCircle aria-hidden="true" />
            Message
          </Link>
        </Button>
      </section>
    </Card>
  )
}

function SentCheckIn({ checkIn }: { checkIn: CheckIn }) {
  const answers = [
    { label: "Weight", value: checkIn.weightKg.toFixed(1), unit: "kg" },
    { label: "Week felt", value: String(checkIn.feeling), unit: "/ 5" },
    { label: "Energy", value: String(checkIn.energy), unit: "/ 5" },
  ]
  return (
    <>
      <dl className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-4">
        {answers.map((a) => (
          <div key={a.label} className="rounded-[14px] bg-muted px-4 py-3.5">
            <dt className="text-xs text-muted-foreground">{a.label}</dt>
            <dd className="mt-1.5 font-heading text-2xl leading-none font-bold">
              {a.value} <span className="font-sans text-meta font-normal text-muted-foreground">{a.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
      {checkIn.note && (
        <div className="mt-3 rounded-[14px] bg-muted px-4 py-3.5">
          <p className="text-xs text-muted-foreground">Your note</p>
          <p className="mt-1.5 text-lead whitespace-pre-line">{checkIn.note}</p>
        </div>
      )}
    </>
  )
}

function Week({ summary: s, label }: { summary: WeekSummary; label: string }) {
  const missed = s.workouts.planned - s.workouts.done
  const tiles: { icon: React.ComponentType<LucideProps>; label: string; value: string; note?: string; warn?: boolean }[] = [
    {
      icon: BarbellIcon,
      label: "Workouts",
      value: `${s.workouts.done} / ${s.workouts.planned}`,
      note: missed > 0 ? `${missed} missed` : "All done",
      warn: missed > 0,
    },
    { icon: Layers, label: "Training volume", value: formatNumber(s.volumeKg), note: "kg" },
    { icon: Flame, label: "Avg calories", value: formatNumber(s.avgCalories), note: `/ ${formatNumber(s.calorieTarget)} kcal` },
    { icon: Egg, label: "Avg protein", value: String(s.avgProteinG), note: "g" },
    { icon: Droplet, label: "Avg water", value: String(s.avgWaterGlasses), note: `/ ${s.waterTarget} glasses` },
    { icon: Moon, label: "Avg sleep", value: formatDuration(s.avgSleepMinutes) },
    { icon: Footprints, label: "Avg steps", value: formatNumber(s.avgSteps), note: `${s.stepDaysLogged} of 7 days logged` },
    {
      icon: Scale,
      label: "Weight change",
      value: s.weightChange ? formatSigned(s.weightChange.kg, 1) : "—",
      note: s.weightChange ? `kg since ${formatDayMonth(s.weightChange.since)}` : undefined,
    },
  ]
  return (
    <div className="mt-6 border-t border-border pt-6">
      <h3 className="font-heading text-lg leading-tight font-bold uppercase">Your week automatically</h3>
      <p className="mt-1 text-meta text-muted-foreground">Worked out from what you logged, {label}</p>
      <dl className="mt-3.5 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {tiles.map(({ icon: Icon, label, value, note, warn }) => (
          <div key={label} className="rounded-[14px] bg-muted p-3.5">
            <dt className="flex items-center gap-2 text-xs text-muted-foreground">
              <Icon aria-hidden="true" size={14} className="shrink-0 text-soft-foreground" />
              {label}
            </dt>
            <dd className="mt-2 font-heading text-[22px] leading-none font-bold">
              {value}
              {note && (
                <span className={cn("mt-1.5 block font-sans text-xs font-normal", warn ? "text-warning" : "text-muted-foreground")}>
                  {note}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex items-center gap-2 text-meta text-subtle-foreground">
        <Info aria-hidden="true" className="size-4 shrink-0" />
        Your coach sees this summary with your answers.
      </p>
    </div>
  )
}

function RecentMessages({
  messages,
  memberId,
  coach,
  unread,
}: {
  messages: Message[]
  memberId: string
  coach: Coach
  unread: number
}) {
  return (
    <Card asChild>
      <section aria-label="Recent messages">
        <CardHeader className="items-center">
          <CardTitle>Recent messages</CardTitle>
          <Link href="/my-coach/messages" className="text-sm font-semibold text-primary hover:text-link-hover">
            View all
          </Link>
        </CardHeader>
        {messages.length === 0 ? (
          <EmptyState size="compact" icon={<MessageCircle />} description="No messages yet. Say hello to your coach." />
        ) : (
          <ul className="mt-3.5 flex flex-col gap-2">
            {messages.slice(-3).map((m) => {
              const mine = m.senderId === memberId
              const isUnread = !mine && m.readAt === null
              return (
                <li key={m.id} className={cn("rounded-[14px] px-4 py-3", isUnread ? "bg-primary/8" : "bg-muted")}>
                  <p className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                    <span className="font-semibold text-soft-foreground">
                      {mine ? "You" : coach.fullName}
                      {isUnread && <span className="sr-only"> (unread)</span>}
                    </span>
                    {formatDayMonth(m.sentAt)}, {formatTime(m.sentAt)}
                  </p>
                  <p className="mt-1 text-sm">{m.text}</p>
                </li>
              )
            })}
          </ul>
        )}
        {unread > 0 && <p className="mt-3 text-meta text-muted-foreground">{unread} unread</p>}
      </section>
    </Card>
  )
}

function History({ checkIns, weekStart }: { checkIns: CheckIn[]; weekStart: string }) {
  const byWeek = new Map(checkIns.map((c) => [c.weekStart, c]))
  // From the current week back to the first check-in (at most 8 weeks), so skipped weeks show too.
  const oldest = checkIns[checkIns.length - 1]?.weekStart ?? weekStart
  const weeks = Array.from({ length: 8 }, (_, i) => addDays(weekStart, -7 * i)).filter((w) => w >= oldest)

  return (
    <Card asChild>
      <section aria-label="History">
        <CardHeader className="items-center">
          <CardTitle>History</CardTitle>
          <span className="text-meta text-muted-foreground">Past check-ins</span>
        </CardHeader>
        <ul className="mt-3.5 flex flex-col gap-0.5">
          {weeks.map((week) => {
            const checkIn = byWeek.get(week)
            const isCurrent = week === weekStart
            return (
              <li
                key={week}
                className={cn(
                  "flex min-h-14 items-center gap-3 rounded-xl px-3",
                  isCurrent && "bg-primary/7 shadow-[inset_3px_0_0_var(--primary)]"
                )}
              >
                <span className="min-w-0 flex-1 text-sm font-semibold">{weekLabel(week)}</span>
                <span className="w-16 text-sm text-soft-foreground">
                  {checkIn ? `${checkIn.weightKg.toFixed(1)} kg` : "—"}
                </span>
                <span className="flex w-[118px] justify-end">
                  {checkIn ? (
                    <StatusPill dot status={checkIn.coachReply ? "replied" : "awaiting"} />
                  ) : isCurrent ? (
                    <Badge variant="outline">Due today</Badge>
                  ) : (
                    <Badge>Not submitted</Badge>
                  )}
                </span>
              </li>
            )
          })}
        </ul>
      </section>
    </Card>
  )
}
