// TEMPORARY: a gallery of the ui/ components for checking them in the browser.
// Delete this folder once the real pages use the components.
// It returns 404 in production builds.

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Bell,
  Check,
  ChevronRight,
  Droplet,
  Dumbbell,
  Eye,
  Inbox,
  Lock,
  Mail,
  Moon,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  TriangleAlert,
} from "lucide-react"

import { Badge, CountBadge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { Field } from "@/components/ui/field"
import { IconButton } from "@/components/ui/icon-button"
import { Input, Textarea } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"

import { BarChart, LineChart, ProgressRing, Sparkline } from "@/components/charts"

import { InteractiveDemo } from "./interactive-demo"

export const metadata: Metadata = { title: "Components (dev)" }

const buttonVariants = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "link",
  "destructive",
  "destructive-ghost",
  "teal",
] as const
const buttonSizes = ["sm", "default", "lg", "xl"] as const
const iconButtonVariants = ["surface", "outline", "ghost", "overlay"] as const
const iconButtonSizes = ["sm", "md", "lg"] as const
const badgeVariants = ["neutral", "outline", "primary", "success", "warning", "danger", "overlay"] as const

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-label text-subtle-foreground uppercase">{title}</h2>
      {children}
    </section>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="w-36 shrink-0 font-mono text-xs text-muted-foreground">{label}</span>
      {children}
    </div>
  )
}

export default function ComponentsPage() {
  if (process.env.NODE_ENV === "production") notFound()

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-8 py-10">
      <header>
        <h1 className="font-heading text-title font-bold uppercase">Components</h1>
        <p className="mt-2 text-lead text-muted-foreground">
          Every ui/ component and variant. Temporary page for review.
        </p>
      </header>

      <InteractiveDemo />

      {/* ---------------------------------------------------------------- Button */}
      <Section title="Button: variant × size">
        {buttonVariants.map((variant) => (
          <Row key={variant} label={variant}>
            {buttonSizes.map((size) => (
              <Button key={size} variant={variant} size={size}>
                {size}
              </Button>
            ))}
          </Row>
        ))}
      </Section>

      <Section title="Button: states and content">
        <Row label="with icon">
          <Button size="lg">
            <Plus aria-hidden="true" />
            Add measurement
          </Button>
          <Button variant="outline">
            <Pencil aria-hidden="true" />
            Edit
          </Button>
          <Button variant="teal" size="xl" className="w-64">
            <Droplet aria-hidden="true" />
            Add a glass
          </Button>
          <Button variant="link">
            View history
            <ChevronRight aria-hidden="true" />
          </Button>
        </Row>
        <Row label="disabled">
          {buttonVariants.map((variant) => (
            <Button key={variant} variant={variant} disabled>
              {variant}
            </Button>
          ))}
        </Row>
        <Row label="loading">
          <Button size="lg" loading>
            Saving
          </Button>
          <Button variant="secondary" loading>
            Preparing download
          </Button>
          <Button variant="outline" loading>
            Loading
          </Button>
        </Row>
        <Row label="asChild (link)">
          <Button asChild size="lg">
            <Link href="/dev/components">A Next.js Link</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dev/components" aria-disabled="true">
              Disabled link
            </Link>
          </Button>
        </Row>
        <Row label="full width (xl)">
          <Button size="xl" className="w-full max-w-md">
            Log in
          </Button>
        </Row>
      </Section>

      {/* ------------------------------------------------------------ IconButton */}
      <Section title="IconButton: variant × size">
        {iconButtonVariants.map((variant) => (
          <Row key={variant} label={variant}>
            <div
              className={
                variant === "overlay"
                  ? "flex items-center gap-3 rounded-2xl bg-linear-to-br from-teal/60 to-primary/60 p-3"
                  : "flex items-center gap-3"
              }
            >
              {iconButtonSizes.map((size) => (
                <IconButton key={size} variant={variant} size={size} label={`Edit (${size})`}>
                  <Pencil aria-hidden="true" />
                </IconButton>
              ))}
              <IconButton variant={variant} label="Delete (disabled)" disabled>
                <Trash2 aria-hidden="true" />
              </IconButton>
            </div>
          </Row>
        ))}
        <Row label="dot / pressed">
          <IconButton label="Notifications, 2 unread" dot>
            <Bell aria-hidden="true" />
          </IconButton>
          <IconButton label="Switch to light theme">
            <Moon aria-hidden="true" />
          </IconButton>
          <IconButton variant="outline" size="sm" label="More actions">
            <MoreHorizontal aria-hidden="true" />
          </IconButton>
        </Row>
      </Section>

      {/* ---------------------------------------------------------- Input / Field */}
      <Section title="Input and Field">
        <div className="grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-2">
          <Field label="Full name">
            <Input placeholder="e.g. Sara Khan" autoComplete="name" />
          </Field>
          <Field label="Email" hint="We'll never share it.">
            <Input
              type="email"
              placeholder="you@example.com"
              startIcon={<Mail aria-hidden="true" />}
            />
          </Field>
          <Field label="Password" hint="At least 8 characters, letters and numbers.">
            <Input
              type="password"
              placeholder="Create a password"
              startIcon={<Lock aria-hidden="true" />}
              endSlot={
                <IconButton variant="ghost" size="md" label="Show password" aria-pressed="false">
                  <Eye aria-hidden="true" />
                </IconButton>
              }
            />
          </Field>
          <Field label="Weight" hint="Unit shown inside the input.">
            <Input inputMode="decimal" defaultValue="72.4" endSlot="kg" />
          </Field>
          <Field label="Email" error="Enter a valid email address">
            <Input type="email" defaultValue="sara@" startIcon={<Mail aria-hidden="true" />} />
          </Field>
          <Field label="Daily calories" warning="That's low. Check with your coach before going under 1,200.">
            <Input inputMode="numeric" defaultValue="1,000" endSlot="kcal" />
          </Field>
          <Field label="Member ID" hint="Read-only">
            <Input defaultValue="FS-00421" readOnly />
          </Field>
          <Field label="Disabled">
            <Input placeholder="Not available" disabled />
          </Field>
          <Field label="Search (pill variant)" hideLabel>
            <Input
              variant="pill"
              type="search"
              placeholder="Search exercises, foods…"
              startIcon={<Search aria-hidden="true" />}
            />
          </Field>
          <div />
          <Field label="Describe the problem" hint="Up to 500 characters.">
            <Textarea placeholder="What happened, and where?" />
          </Field>
          <Field label="Describe the problem" error="Tell us a little more (at least 20 characters)">
            <Textarea defaultValue="Broken" />
          </Field>
        </div>
      </Section>

      {/* ------------------------------------------------------------------ Card */}
      <Section title="Card">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Upcoming workouts</CardTitle>
                <CardDescription>Your next three sessions</CardDescription>
              </div>
              <CardAction>
                <Button variant="link" size="sm">
                  View plan
                  <ChevronRight aria-hidden="true" />
                </Button>
              </CardAction>
            </CardHeader>
            <p className="mt-4 text-sm text-soft-foreground">Default padding (24px).</p>
          </Card>

          <Card asChild padding="none">
            <section aria-label="Recent sessions">
              <div className="p-6 pb-4">
                <CardTitle asChild>
                  <h3>Recent sessions</h3>
                </CardTitle>
                <CardDescription>padding=&quot;none&quot;, rendered as &lt;section&gt;, h3 title</CardDescription>
              </div>
              <ul className="divide-y divide-border border-t border-border">
                {["Push day", "Pull day", "Legs"].map((name) => (
                  <li
                    key={name}
                    className="flex items-center justify-between px-6 py-3 text-sm transition-colors hover:bg-accent"
                  >
                    {name}
                    <Badge variant="success">
                      <Check aria-hidden="true" />
                      Done
                    </Badge>
                  </li>
                ))}
              </ul>
            </section>
          </Card>
        </div>
      </Section>

      {/* ----------------------------------------------------------------- Badge */}
      <Section title="Badge">
        <Row label="variants">
          {badgeVariants.map((variant) => (
            <Badge key={variant} variant={variant}>
              {variant}
            </Badge>
          ))}
        </Row>
        <Row label="ticket / membership">
          <Badge variant="warning">Open</Badge>
          <Badge variant="primary">In progress</Badge>
          <Badge variant="success">
            <Check aria-hidden="true" />
            Resolved
          </Badge>
          <Badge variant="success">Paid</Badge>
          <Badge variant="warning">Due</Badge>
          <Badge variant="danger">
            <TriangleAlert aria-hidden="true" />
            Overdue
          </Badge>
        </Row>
        <Row label="CountBadge">
          <span className="inline-flex items-center gap-2 text-lead font-semibold">
            Messages <CountBadge count={2} label="2 unread" />
          </span>
          <CountBadge count={120} label="120 unread" />
          <span className="text-xs text-muted-foreground">(count 0 renders nothing:)</span>
          <CountBadge count={0} />
        </Row>
      </Section>

      {/* -------------------------------------------------------------- Skeleton */}
      <Section title="Skeleton (a loading list card)">
        <Card aria-busy="true" className="max-w-xl">
          <span className="sr-only">Loading feedback…</span>
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-[38px] w-28 rounded-full" />
          </div>
          <ul className="mt-6 flex flex-col gap-5">
            {[0, 1, 2].map((i) => (
              <li key={i} className="flex items-center gap-4">
                <Skeleton className="size-12 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-[26px] w-[90px] rounded-full" />
              </li>
            ))}
          </ul>
        </Card>
      </Section>

      {/* ------------------------------------------------------------ EmptyState */}
      <Section title="EmptyState: page">
        <Card>
          <EmptyState
            icon={<Dumbbell />}
            title="No plan yet"
            description="Pick a program and we'll fill your week."
            action={
              <Button size="lg" asChild>
                <Link href="/dev/components">
                  <Plus aria-hidden="true" />
                  Choose a program
                </Link>
              </Button>
            }
          />
        </Card>
      </Section>

      <Section title="EmptyState: compact, by tone">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <CardTitle>Sleep trend</CardTitle>
            <EmptyState
              size="compact"
              tone="teal"
              icon={<Moon />}
              description="Your nightly hours will show here, with the recommended 7–9 h range marked."
            />
          </Card>
          <Card>
            <CardTitle>Feedback</CardTitle>
            <EmptyState
              size="compact"
              tone="neutral"
              icon={<Inbox />}
              title="Nothing sent yet"
              description="Feedback and complaints you send will be listed here."
            />
          </Card>
          <Card>
            <CardTitle>Goals</CardTitle>
            <EmptyState
              size="compact"
              tone="primary"
              icon={<Plus />}
              description="Set a goal to start tracking it."
              action={<Button variant="outline" size="sm">New goal</Button>}
            />
          </Card>
        </div>
      </Section>
      <Section title="Charts">
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardTitle>Steps trend</CardTitle>
            <LineChart
              title="Steps this week compared with last week; goal 10,000"
              seriesLabel="This week"
              compare={{ label: "Last week", values: [7200, 8100, 6900, 9400, 8800, 10100, 7600] }}
              reference={{ value: 10000, label: "Goal 10,000" }}
              yTicks={[0, 4000, 8000, 12000].map((v) => ({ value: v, label: `${v / 1000}k` }))}
              highlightIndex={6}
              points={[
                { label: "Tue 8", value: 10240, tooltip: "Tue 8 Dec · 10,240 steps" },
                { label: "Wed 9", value: 8420, tooltip: "Wed 9 Dec · 8,420 steps" },
                { label: "Thu 10", value: null, tooltip: "Thu 10 Dec · not logged" },
                { label: "Fri 11", value: 9100, tooltip: "Fri 11 Dec · 9,100 steps" },
                { label: "Sat 12", value: 11800, tooltip: "Sat 12 Dec · 11,800 steps" },
                { label: "Sun 13", value: 7300, tooltip: "Sun 13 Dec · 7,300 steps" },
                { label: "Today", value: 6840, tooltip: "Mon 14 Dec · 6,840 steps" },
              ]}
            />
          </Card>
          <Card>
            <CardTitle>Hours slept</CardTitle>
            <BarChart
              title="Hours slept on each of the last 7 nights; recommended range 7 to 9 hours"
              yTicks={[0, 3, 6, 9].map((v) => ({ value: v, label: `${v}h` }))}
              yMax={9.8}
              band={{ from: 7, to: 9, label: "Recommended 7–9 h" }}
              valueLabels
              bars={[
                { label: "Mon 7", value: 7.08, valueLabel: "7h 05m", tooltip: "Mon 7 Dec · 7h 05m" },
                { label: "Tue 8", value: 6.5, valueLabel: "6h 30m · short", tone: "warning", tooltip: "Tue 8 Dec · 6h 30m" },
                { label: "Wed 9", value: 7.58, valueLabel: "7h 35m", tooltip: "Wed 9 Dec · 7h 35m" },
                { label: "Thu 10", value: null, tooltip: "Thu 10 Dec · not logged" },
                { label: "Fri 11", value: 8, valueLabel: "8h 00m", tooltip: "Fri 11 Dec · 8h 00m" },
                { label: "Sat 12", value: 8.4, valueLabel: "8h 25m", tooltip: "Sat 12 Dec · 8h 25m" },
                { label: "Sun 13", value: 7.2, valueLabel: "7h 10m", tooltip: "Sun 13 Dec · 7h 10m" },
              ]}
            />
          </Card>
          <Card>
            <CardTitle>Weight</CardTitle>
            <LineChart
              title="Weight from 15 Sep to 14 Dec, goal 75 kg"
              seriesLabel="Weight"
              width={700}
              height={290}
              yMin={74}
              yMax={82.5}
              valueLabels
              emphasizeLast
              showLegend={false}
              reference={{ value: 75, label: "Goal 75 kg" }}
              yTicks={[75, 78, 81].map((v) => ({ value: v, label: String(v) }))}
              points={[
                ["15 Sep", 81.4], ["1 Oct", 80.9], ["15 Oct", 80.1], ["1 Nov", 79.6],
                ["15 Nov", 79.2], ["1 Dec", 78.8], ["14 Dec", 78.4],
              ].map(([label, v]) => ({ label: String(label), value: Number(v), valueLabel: Number(v).toFixed(1), tooltip: `${label} · ${Number(v).toFixed(1)} kg` }))}
            />
          </Card>
          <Card className="items-center">
            <CardTitle className="self-start">Rings + sparklines</CardTitle>
            <ProgressRing
              label="Steps 68% of goal; water 50% of goal"
              rings={[{ value: 6840, max: 10000 }, { value: 4, max: 8, tone: "teal" }]}
            >
              <span className="font-heading text-[26px] leading-none font-bold">68%</span>
              <span className="text-[11px] text-muted-foreground">of step goal</span>
            </ProgressRing>
            <div className="flex items-end gap-8">
              <Sparkline label="Steps over the last 7 days" values={[10240, 8420, null, 9100, 11800, 7300, 6840]} />
              <Sparkline variant="line" label="Weight trend" values={[81.4, 80.9, 80.1, 79.6, 79.2, 78.8, 78.4]} />
            </div>
          </Card>
        </div>
      </Section>
    </main>
  )
}
