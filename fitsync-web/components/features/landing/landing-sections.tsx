import Image from "next/image"
import Link from "next/link"
import {
  Apple,
  Activity,
  ArrowUpRight,
  Camera,
  ChartNoAxesColumnIncreasing,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Mail,
  Moon,
  Phone,
  Trophy,
  Video,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { BarbellIcon } from "@/components/icons/barbell-icon"
import { GoalTabs } from "./goal-tabs"

// Public landing page (design: member/FitSync.dc.html). Its slightly different
// greys/orange/teal are mapped to the nearest app tokens. Server components;
// only the goal tabs ship JavaScript.

const pill = "inline-flex items-center justify-center rounded-full text-[13px] font-semibold transition-colors"
const primaryPill = cn(pill, "bg-primary px-[22px] py-3 text-primary-foreground shadow-glow hover:bg-primary-hover")
const ghostPill = cn(pill, "border border-white/30 px-6 py-3.5 hover:border-white/60 hover:bg-white/5")
const H2 = "font-heading font-semibold uppercase text-[44px] sm:text-[64px] leading-[0.95] sm:leading-[0.95]"

function Dim({ children, level = 55 }: { children: React.ReactNode; level?: 38 | 55 | 72 | 80 }) {
  const map = { 38: "text-foreground/38", 55: "text-foreground/55", 72: "text-foreground/72", 80: "text-foreground/80" }
  return <span className={map[level]}>{children}</span>
}

export function LandingHero() {
  return (
    <section
      aria-label="Hero"
      id="top"
      className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_55%_60%_at_10%_6%,color-mix(in_oklab,var(--primary)_85%,transparent),transparent_70%),radial-gradient(ellipse_50%_55%_at_94%_72%,color-mix(in_oklab,var(--teal)_80%,transparent),transparent_70%),linear-gradient(180deg,color-mix(in_oklab,var(--primary)_18%,var(--sidebar))_0%,color-mix(in_oklab,var(--primary)_6%,var(--sidebar))_45%,var(--sidebar)_100%)] lg:h-[900px]"
    >
      <header className="relative z-20 mx-auto flex max-w-[1440px] items-center justify-between px-5 py-6 sm:px-12 sm:py-7">
        <Link href="/" aria-label="FitSync home" className="flex items-center gap-2.5">
          <span className="flex size-[30px] items-center justify-center rounded-lg bg-foreground/90 text-primary-foreground">
            <BarbellIcon className="size-4" />
          </span>
          <span className="flex flex-col font-heading text-[13px] leading-none font-bold uppercase">
            <span className="text-foreground/70">Fit</span>
            <span>Sync</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/login" className={cn(pill, "px-4 py-3 text-foreground/85 hover:text-foreground")}>
            Log in
          </Link>
          <Link href="/register" className={primaryPill}>
            Start Training
          </Link>
        </div>
      </header>

      {/* Desktop: the absolutely-placed composition from the design. Mobile: stacked. */}
      <div className="relative px-5 pb-10 lg:static lg:p-0">
        <p className="relative z-20 font-heading text-[44px] leading-[0.95] font-semibold uppercase lg:absolute lg:top-[100px] lg:left-[60%] lg:text-[52px]">
          Train
          <br />
          in sync
          <br />
          <span className="text-teal-text">with you</span>
        </p>
        <p className="relative z-20 mt-4 max-w-[280px] text-sm text-foreground/85 lg:absolute lg:top-[470px] lg:right-12 lg:mt-0">
          Personalised workouts, progress tracking and rest-day planning that adapt to your goals and your week.
        </p>
        <div className="relative z-20 mt-6 flex items-center gap-3.5 text-[13px] font-semibold uppercase lg:absolute lg:top-[496px] lg:left-12 lg:mt-0" aria-hidden="true">
          Train <span className="size-1.5 rounded-full bg-primary" /> Track <span className="size-1.5 rounded-full bg-primary" /> Rest
        </div>

        <div
          aria-hidden="true"
          className="relative z-20 mt-8 w-[230px] rounded-[28px] border border-white/45 bg-linear-135 from-primary via-link-hover/80 to-teal-text px-[18px] py-4 text-primary-foreground lg:absolute lg:top-[200px] lg:left-[160px] lg:mt-0"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-wider uppercase">Workout Streak</span>
            <span className="flex gap-[3px]">
              <span className="size-1.5 rounded-full bg-primary-foreground" />
              <span className="size-1.5 rounded-full bg-primary-foreground/45" />
            </span>
          </div>
          <div className="mt-1 flex items-end justify-between">
            <span className="flex items-baseline gap-1.5">
              <span className="font-heading text-[46px] leading-none font-semibold">12</span>
              <span className="text-[11px] font-semibold">days</span>
            </span>
            <span className="rounded-full bg-white/55 px-2 py-1 text-[10px] font-bold">+3</span>
          </div>
        </div>

        <Image
          src="/images/barbell-curl.png"
          alt="Athlete in a grey t-shirt doing a barbell curl"
          width={900}
          height={1000}
          preload
          sizes="(min-width: 1024px) 780px, 100vw"
          className="relative z-10 mx-auto mt-6 h-auto w-full max-w-[520px] lg:absolute lg:top-[40px] lg:left-1/2 lg:mt-0 lg:h-[860px] lg:w-auto lg:max-w-[92%] lg:-translate-x-1/2"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[620px] z-0 hidden bg-linear-to-b from-foreground/78 via-foreground/35 via-55% to-foreground/2 bg-clip-text text-center font-heading text-[clamp(140px,21vw,310px)] leading-none font-extrabold text-transparent uppercase lg:block"
      >
        Momentum
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-10 h-[200px] bg-linear-to-b from-transparent to-sidebar" />

      <nav
        aria-label="Main"
        className="relative z-30 mx-auto mb-10 flex w-max max-w-[calc(100%-2rem)] items-center gap-1 overflow-x-auto rounded-full border border-white/14 bg-card-end/85 p-1.5 backdrop-blur lg:absolute lg:top-[720px] lg:left-1/2 lg:mb-0 lg:-translate-x-1/2"
      >
        <a href="#top" aria-label="Home" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <BarbellIcon className="size-5" />
        </a>
        {[
          ["#workouts", "Workouts"],
          ["#progress", "Progress"],
          ["#features", "Features"],
          ["#trainers", "Trainers"],
        ].map(([href, label]) => (
          <a key={href} href={href} className="shrink-0 rounded-full px-3.5 py-3 text-xs font-semibold text-foreground/70 uppercase hover:text-foreground">
            {label}
          </a>
        ))}
        <a href="#footer" aria-label="Contact" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-foreground text-primary-foreground">
          <Phone className="size-[18px]" aria-hidden="true" />
        </a>
      </nav>
    </section>
  )
}

const WEEK = [22, 38, 30, 58, 26, 42, 50]
const DAYS = ["S", "M", "T", "W", "T", "F", "S"]

function WeeklyActivityChart() {
  // Decorative smooth area chart from the design (minutes trained per day).
  const w = 360
  const h = 150
  const x = (i: number) => 8 + (i * (w - 56)) / 6
  const y = (v: number) => h - 10 - ((v - 15) / 50) * (h - 20)
  let d = `M${x(0)},${y(WEEK[0])}`
  for (let i = 1; i < WEEK.length; i++) {
    const cx = (x(i - 1) + x(i)) / 2
    d += ` C${cx},${y(WEEK[i - 1])} ${cx},${y(WEEK[i])} ${x(i)},${y(WEEK[i])}`
  }
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-4 w-full" role="img" aria-label="Minutes trained per day this week, peak 58 minutes on Wednesday">
      {[60, 45, 30].map((t) => (
        <text key={t} x={w - 8} y={y(t) + 4} textAnchor="end" fontSize={11} className="fill-foreground/85">
          {t}
        </text>
      ))}
      <path d={`${d} L${x(6)},${h} L${x(0)},${h} Z`} className="fill-primary/55" />
      <path d={d} fill="none" strokeWidth={2.5} className="stroke-primary" />
      <line x1={x(3)} x2={x(3)} y1={y(58)} y2={h} strokeDasharray="3 4" className="stroke-foreground/60" />
      <circle cx={x(3)} cy={y(58)} r={6} strokeWidth={2.5} className="fill-foreground stroke-primary" />
    </svg>
  )
}

export function LandingTrainSmarter() {
  return (
    <section id="progress" aria-label="Train smarter" className="relative overflow-hidden pt-20 pb-20 sm:pt-[110px]">
      <h2 className="relative text-center font-heading text-[44px] leading-[0.95] font-semibold uppercase sm:text-[72px]">
        <span className="block">Train smarter</span>
        <span className="block text-foreground/72">Track progress</span>
        <span className="block text-foreground/38">Stay consistent</span>
      </h2>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[520px] hidden items-center justify-center gap-9 font-heading text-[120px] font-extrabold whitespace-nowrap text-foreground/8 uppercase lg:flex"
      >
        Endurance <span className="text-6xl text-primary">✱</span> Strength <span className="w-[480px]" /> Cardio
        <span className="text-6xl text-primary">✱</span> Balance
      </div>

      <div className="relative mx-auto mt-16 w-[460px] max-w-[calc(100%-48px)] rounded-[40px] border border-white/35 bg-linear-to-b from-teal-text/75 via-teal/70 to-sidebar p-[26px] shadow-[0_30px_80px_-20px_color-mix(in_oklab,var(--teal)_60%,transparent)]">
        <h3 className="font-heading text-[30px] leading-none font-bold uppercase">Weekly activity</h3>
        <p className="mt-1.5 text-xs text-foreground/90">Minutes trained per day</p>
        <WeeklyActivityChart />
        <div className="mt-4 grid grid-cols-7 gap-1.5" aria-hidden="true">
          {DAYS.map((d, i) => (
            <span
              key={i}
              className={cn(
                "flex h-[34px] items-center justify-center rounded-full text-[11px] font-semibold",
                i === 3 ? "bg-primary font-bold text-primary-foreground" : "bg-black/25"
              )}
            >
              {d}
            </span>
          ))}
        </div>
        <p className="mt-3.5 flex items-center justify-center gap-2 text-xs text-foreground/90">
          <ChevronLeft className="size-3.5" aria-hidden="true" /> This week <ChevronRight className="size-3.5" aria-hidden="true" />
        </p>
      </div>

      <div className="relative mx-auto mt-16 flex max-w-[1440px] flex-col justify-between gap-8 px-6 sm:flex-row sm:items-start sm:px-12">
        <div className="max-w-[340px]">
          <p className="text-sm text-sidebar-foreground">
            Plan sessions around your schedule. Pick workouts that match your goal, your level and how much time you have
            today.
          </p>
          <a href="#workouts" className={cn(ghostPill, "mt-6")}>
            Explore Workouts
          </a>
        </div>
        <ul className="flex flex-col items-start gap-2.5 sm:items-end" aria-label="Workout types">
          <li className="rounded-full bg-linear-to-b from-teal to-teal/60 px-[18px] py-2.5 font-heading text-[15px] font-semibold uppercase">
            Strength
          </li>
          {[
            ["HIIT", "Cardio"],
            ["Yoga", "Mobility", "Recovery"],
          ].map((row) => (
            <li key={row[0]} className="flex flex-wrap gap-2">
              {row.map((t) => (
                <span key={t} className="rounded-full border border-white/20 bg-card-end px-[18px] py-2.5 font-heading text-[15px] font-semibold text-foreground/85 uppercase">
                  {t}
                </span>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function LandingFeatures() {
  const tiles = [
    { icon: BarbellIcon, top: "Strength", bottom: "Training" },
    { icon: Activity, top: "Cardio", bottom: "Sessions" },
    { icon: Apple, top: "Nutrition", bottom: "Tracking" },
    { icon: Moon, top: "Sleep &", bottom: "Recovery" },
  ]
  return (
    <section id="features" aria-label="Built for every workout" className="mx-auto max-w-[1440px] px-4 sm:px-6">
      <div className="rounded-[48px] border border-white/6 bg-linear-to-b from-card to-card-end px-6 pt-20 pb-16 text-center sm:px-8 sm:pt-24 sm:pb-[72px]">
        <h2 className={H2}>
          Built for every
          <br />
          <Dim>workout you do</Dim>
        </h2>
        <p className="mx-auto mt-[18px] max-w-[420px] text-sm text-sidebar-foreground">
          One plan that covers strength, cardio, what you eat and how you recover.
        </p>
        <ul className="mx-auto mt-14 grid max-w-[900px] grid-cols-2 gap-3.5 sm:grid-cols-4">
          {tiles.map(({ icon: Icon, top, bottom }) => (
            <li key={top} className="flex flex-col gap-7">
              <div className="flex h-[160px] items-center justify-center rounded-[32px] border border-white/10 bg-[radial-gradient(ellipse_70%_50%_at_50%_105%,color-mix(in_oklab,var(--primary)_95%,transparent),transparent_70%),linear-gradient(180deg,var(--accent-strong),var(--card-end))] sm:h-[200px]">
                <Icon aria-hidden="true" className="size-9" />
              </div>
              <p className="font-heading text-2xl leading-tight font-semibold uppercase">
                {top}
                <br />
                <Dim>{bottom}</Dim>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function LandingWorkouts() {
  return (
    <section id="workouts" aria-label="Find your fit" className="pt-[120px] pb-[100px] text-center">
      <h2 className={H2}>
        Find your fit
        <br />
        <Dim>for every goal</Dim>
      </h2>
      <p className="mx-auto mt-[18px] max-w-[460px] px-6 text-sm text-sidebar-foreground">
        Whether you lift, run or just want to move more, FitSync builds a plan around your training and your daily life.
      </p>
      <GoalTabs />
    </section>
  )
}

export function LandingEverything() {
  const rows = [
    { title: "Personalised plans", text: "Workouts built from your goal, level and available time, updated as you improve.", icon: ClipboardList, tag: "Plans", sub: "Adaptive" },
    { title: "Live progress", text: "See your weights, distances and streaks grow with clear weekly charts.", icon: ChartNoAxesColumnIncreasing, tag: "Tracking", sub: "Weekly charts" },
    { title: "Weekly challenges", text: "Join friends in small goals that keep you showing up every week.", icon: Trophy, tag: "Community", sub: "With friends" },
  ]
  return (
    <section aria-label="Everything in one app" className="mx-auto max-w-[1440px] px-6 pt-10 pb-20 sm:px-12">
      <h2 className={cn(H2, "mb-16 text-center")}>
        Everything you need
        <br />
        <Dim>in one app</Dim>
      </h2>
      <div className="flex flex-col gap-12 lg:flex-row">
        <div className="flex max-w-[300px] flex-col justify-between gap-10 lg:flex-[1_1_240px]">
          <ol className="text-[13px] font-semibold text-foreground/80 uppercase">
            {["Smart Plans", "Progress Tracking", "Community"].map((t, i) => (
              <li key={t} className="border-b border-white/10 py-3">
                <span className="mr-2 text-primary">0{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
          <a href="#features" className={cn(ghostPill, "self-start")}>
            See All Features
          </a>
        </div>
        <div className="min-w-0 lg:flex-[3_1_560px]">
          {rows.map(({ title, text, icon: Icon, tag, sub }) => (
            <div key={title} className="flex items-center gap-6 border-b border-white/10 py-7">
              <div className="flex-1">
                <h3 className="font-heading text-[28px] leading-none font-bold text-foreground/60 uppercase sm:text-[40px]">{title}</h3>
                <p className="mt-3 max-w-[380px] text-[13px] text-sidebar-foreground">{text}</p>
              </div>
              <div className="w-[110px] shrink-0 sm:w-[140px]">
                <Icon aria-hidden="true" className="size-8" strokeWidth={1.5} />
                <p className="mt-2.5 text-sm font-bold text-teal-text">{tag}</p>
                <p className="mt-0.5 text-xs text-sidebar-foreground">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div id="trainers" className="mt-16 flex scroll-mt-8 flex-col gap-5 lg:flex-row">
        <div className="flex flex-col justify-between gap-6 rounded-[36px] border border-white/8 bg-card-end px-8 py-7 lg:flex-[3_1_520px]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex">
              {["portrait-coach-sara", "portrait-coach-imran", "portrait-coach-bilal"].map((p, i) => (
                <Image
                  key={p}
                  src={`/images/${p}.jpg`}
                  alt="FitSync trainer"
                  width={64}
                  height={64}
                  className={cn("size-16 rounded-full border-[3px] border-card-end object-cover", i > 0 && "-ml-3")}
                />
              ))}
            </div>
            <Link href="/register" className={primaryPill}>
              Meet Our Trainers
            </Link>
          </div>
          <p className="font-heading text-[22px] font-bold uppercase">Guidance for your next step</p>
        </div>
        <div className="flex flex-col justify-end rounded-[36px] border border-white/8 bg-[radial-gradient(circle,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-size-[14px_14px] px-8 py-7 lg:flex-[2_1_340px]">
          <span className="bg-linear-to-b from-foreground to-foreground/30 bg-clip-text font-heading text-[88px] leading-none font-bold text-transparent sm:text-[110px]">
            24/7
          </span>
          <span className="mt-2 text-[13px] text-sidebar-foreground">Your plan, on any device, whenever you train</span>
        </div>
      </div>
    </section>
  )
}

export function LandingLevel() {
  const dots = [3, 5, 2, 6, 4, 7, 5, 8, 6, 9, 7, 8, 10, 9]
  return (
    <section aria-label="Know your level" className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 pt-10 pb-[100px] sm:px-6 lg:flex-row">
      <div className="min-w-0 rounded-[44px] border border-white/8 bg-card-end p-6 sm:p-8 lg:flex-[3_1_620px]">
        <p className="max-w-[380px] text-[13px] text-sidebar-foreground">
          Get practical support from trainers who help you build a routine around your goals.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-full bg-linear-to-b from-teal to-teal/60 px-4 py-2.5 font-heading text-sm font-semibold uppercase">Personal Trainer</span>
          <span className="rounded-full border border-white/20 px-4 py-2.5 font-heading text-sm font-semibold text-foreground/85 uppercase">Expert Plans</span>
        </div>
        <div className="mt-6 flex flex-col gap-7 rounded-[36px] bg-card p-[18px] md:flex-row">
          <div className="min-w-0 md:flex-[0_1_380px]">
            <div className="rounded-[30px] border border-white/30 bg-linear-to-b from-link-hover via-primary via-45% to-sidebar p-5">
              <span className="block font-heading text-base font-bold text-primary-foreground uppercase">Fitness Score</span>
              <span className="block text-[11px] text-primary-foreground/80">Latest check-in</span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-heading text-[72px] leading-none font-bold">89</span>
                <span className="text-sm text-foreground/85">/100</span>
              </div>
              <svg viewBox="0 0 300 70" className="mt-2 w-full" aria-hidden="true">
                {dots.map((v, i) => (
                  <circle key={i} cx={10 + i * 21} cy={62 - v * 5} r={i % 2 ? 2 : 3} className={i % 2 ? "fill-foreground/50" : "fill-foreground"} />
                ))}
              </svg>
              <div className="mt-1 flex justify-between text-[10px] text-foreground/80" aria-hidden="true">
                <span>Week 1</span>
                <span>Week 2</span>
                <span>Week 3</span>
                <span>Week 4</span>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {[
                ["Strength", "82", "Upper & lower body"],
                ["Endurance", "76", "Cardio & stamina"],
              ].map(([t, v, s]) => (
                <div key={t} className="rounded-3xl border border-white/10 bg-sidebar p-4">
                  <span className="block font-heading text-[13px] font-bold uppercase">{t}</span>
                  <span className="block font-heading text-[40px] leading-tight font-semibold">
                    {v}
                    <span className="text-xs text-sidebar-foreground">/100</span>
                  </span>
                  <span className="block text-[11px] text-sidebar-foreground">{s}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-between gap-6 py-2 pr-2 md:flex-[1_1_240px]">
            <h3 className="font-heading text-[30px] leading-none font-bold uppercase sm:text-4xl">
              Know your level
              <br />
              <Dim>know where to start</Dim>
            </h3>
            <div>
              <p className="text-[13px] text-sidebar-foreground">
                Take a quick fitness check, see where you are strong and where to focus, then start a plan that fits.
              </p>
              <Link href="/register" className={cn(ghostPill, "mt-5")}>
                Check Your Level
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-between gap-10 rounded-[44px] border border-white/8 bg-card-end p-6 sm:p-8 lg:flex-[2_1_380px]">
        <h3 className="font-heading text-[30px] leading-none font-bold uppercase sm:text-4xl">
          Short daily workouts
          <br />
          results you can
          <br />
          <Dim>see</Dim>
        </h3>
        <figure className="flex flex-col gap-5 rounded-[32px] border border-white/10 bg-card p-4 sm:flex-row">
          <Image src="/images/portrait-member.jpg" alt="FitSync member" width={160} height={180} className="h-[180px] w-[160px] shrink-0 rounded-3xl object-cover" />
          <div className="flex flex-1 flex-col justify-between gap-3">
            <span aria-hidden="true" className="font-heading text-5xl leading-none text-foreground/40">
              “
            </span>
            <blockquote className="text-sm">[Member quote — add a real review from a FitSync user]</blockquote>
            <figcaption className="flex items-center justify-between">
              <span className="text-[11px] text-sidebar-foreground">[Member name]</span>
              <span className="text-[13px] font-bold">
                1 <span className="text-sidebar-foreground">/ 3</span>
              </span>
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  )
}

export function LandingCta() {
  return (
    <section id="cta" aria-label="Start today" className="relative isolate flex h-[640px] items-center justify-center overflow-hidden text-center sm:h-[820px]">
      <Image
        src="/images/battle-ropes.jpg"
        alt="Two athletes training with battle ropes in an industrial gym"
        fill
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_45%_55%_at_50%_45%,color-mix(in_oklab,var(--sidebar)_55%,transparent),transparent_75%),linear-gradient(180deg,transparent_60%,color-mix(in_oklab,var(--sidebar)_60%,transparent)_100%)]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-linear-to-b from-sidebar to-transparent" />
      <div className="px-6">
        <h2 className="font-heading text-[48px] leading-[0.95] font-semibold uppercase sm:text-[76px]">
          Your strongest
          <br />
          <Dim level={80}>self starts</Dim>
          <br />
          <Dim level={55}>today</Dim>
        </h2>
        <Link href="/register" className={cn(primaryPill, "mt-8 px-7 py-3.5 text-sm")}>
          Start Training
        </Link>
      </div>
    </section>
  )
}

export function LandingFooter() {
  const columns: { title: string; links: [string, string][] }[] = [
    { title: "Company", links: [["About Us", "#top"], ["Our Team", "#trainers"], ["Careers", "#footer"]] },
    { title: "Explore", links: [["Workouts", "#workouts"], ["Trainers", "#trainers"], ["Programs", "#features"]] },
    { title: "Support", links: [["FAQ", "/support"], ["Contact", "/support"], ["Membership", "/membership"]] },
  ]
  return (
    <footer id="footer" aria-label="Site footer" className="relative overflow-hidden rounded-t-[48px] bg-card-end">
      <div className="mx-auto max-w-[1440px] px-6 pt-14 pb-8 sm:px-12">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <p className="font-heading text-[34px] leading-[0.95] font-bold uppercase sm:text-5xl">
            Show up
            <br />
            <span className="text-teal-text">every day</span>
          </p>
          <span aria-hidden="true" className="hidden size-14 items-center justify-center rounded-2xl bg-accent-strong sm:flex">
            <ArrowUpRight />
          </span>
          <p className="font-heading text-[34px] leading-[0.95] font-bold uppercase sm:text-right sm:text-5xl">
            Progress
            <br />
            <span className="text-teal-text">at your pace</span>
          </p>
        </div>

        <div aria-hidden="true" className="mt-6 hidden items-center justify-between gap-4 border-y border-white/8 py-4 text-[11px] font-semibold text-foreground/50 uppercase md:flex">
          <span className="rounded-full border border-white/20 px-3.5 py-2 text-foreground/85">Train Daily</span>
          <span className="text-[9px] leading-snug">
            Cardio
            <br />
            <span className="text-[11px] text-foreground">Strength</span>
            <br />
            Recovery
          </span>
          <span>Workouts &amp; Nutrition</span>
          <span>Built Around You</span>
          <span className="text-[9px] leading-snug">
            Plan
            <br />
            <span className="text-[11px] text-foreground">Track</span>
            <br />
            Improve
          </span>
          <span className="rounded-full border border-white/20 px-3.5 py-2 text-foreground/85">Since 2026</span>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-10 lg:flex-row">
          <div className="max-w-[380px] lg:flex-[1_1_300px]">
            <p className="text-[13px] text-sidebar-foreground">
              FitSync brings your workouts, progress and recovery into one plan that fits your goals, your schedule and your
              life.
            </p>
            <Link href="/register" className={cn(primaryPill, "mt-6 px-6 py-[13px]")}>
              Get Started
            </Link>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-6 text-[13px] uppercase sm:grid-cols-4 lg:flex-[2_1_560px]">
            {columns.map((c) => (
              <div key={c.title} className="flex flex-col">
                <p className="mb-3.5 font-heading text-base font-bold">{c.title}</p>
                {c.links.map(([label, href]) => (
                  <Link key={label} href={href} className="py-1 text-foreground/70 hover:text-foreground">
                    {label}
                  </Link>
                ))}
              </div>
            ))}
            <div>
              <p className="mb-3.5 font-heading text-base font-bold">Follow</p>
              <div className="flex gap-2">
                {(
                  [
                    ["Email", Mail],
                    ["Videos", Video],
                    ["Photos", Camera],
                  ] as const
                ).map(([label, Icon]) => (
                  <a key={label} href="#footer" aria-label={label} className="flex size-11 items-center justify-center rounded-full bg-muted hover:bg-accent-strong">
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </nav>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="-mb-[0.18em] bg-linear-to-b from-foreground via-foreground/55 via-45% to-foreground/4 bg-clip-text text-center font-heading text-[clamp(110px,26vw,380px)] leading-none font-extrabold text-transparent uppercase select-none"
      >
        FitSync
      </div>
      <div className="relative mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-6 pt-5 pb-7 text-[11px] text-sidebar-foreground sm:flex-row sm:px-12">
        <p className="max-w-[340px]">Workouts, tracking and recovery for the way you train. Build the habit, one session at a time.</p>
        <p className="uppercase">All rights reserved · FitSync © 2026</p>
      </div>
    </footer>
  )
}
