"use client"

import Image from "next/image"
import { Tabs } from "radix-ui"

// "Find your fit" — the goal switcher reorders the three program cards and
// changes their one-liners. Radix Tabs gives arrow-key navigation for free.

type Card = { id: "strength" | "running" | "hiit"; title: string; text: string }

const GOALS: { value: string; label: string; cards: Card[] }[] = [
  {
    value: "muscle",
    label: "Build Muscle",
    cards: [
      { id: "strength", title: "Strength", text: "Get stronger, one set at a time." },
      { id: "running", title: "Running", text: "Build pace and stamina every week." },
      { id: "hiit", title: "HIIT", text: "Short, intense sessions that fit any day." },
    ],
  },
  {
    value: "weight",
    label: "Lose Weight",
    cards: [
      { id: "hiit", title: "HIIT", text: "Burn more in 20 minutes than an hour of walking." },
      { id: "running", title: "Running", text: "Steady runs that add up week by week." },
      { id: "strength", title: "Strength", text: "Keep your muscle while the scale goes down." },
    ],
  },
  {
    value: "active",
    label: "Stay Active",
    cards: [
      { id: "running", title: "Running", text: "Easy runs and walks to keep you moving." },
      { id: "strength", title: "Strength", text: "Two short sessions a week are enough." },
      { id: "hiit", title: "HIIT", text: "Quick bursts for the busy days." },
    ],
  },
]

const IMAGES = {
  strength: { src: "/images/squat.jpg", alt: "Athlete doing a barbell back squat" },
  running: { src: "/images/running.jpg", alt: "Woman running at sunset" },
  hiit: { src: "/images/sled-push.jpg", alt: "Athlete pushing a weighted sled" },
}

export function GoalTabs() {
  return (
    <Tabs.Root defaultValue="muscle" className="flex flex-col items-center">
      <Tabs.List
        aria-label="Goal"
        className="mt-8 inline-flex gap-1 rounded-full border border-white/12 bg-card-end p-[5px]"
      >
        {GOALS.map((g) => (
          <Tabs.Trigger
            key={g.value}
            value={g.value}
            className="rounded-full px-4 py-3 text-xs font-semibold text-foreground/80 uppercase transition-colors hover:text-foreground data-[state=active]:bg-primary data-[state=active]:font-bold data-[state=active]:text-primary-foreground sm:px-5"
          >
            {g.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {GOALS.map((g) => (
        <Tabs.Content key={g.value} value={g.value} className="mt-12 w-full outline-none">
          <div className="flex snap-x gap-5 overflow-x-auto px-6 pb-2 lg:justify-center lg:overflow-visible">
            {g.cards.map((c) => (
              <ProgramCard key={c.id} card={c} />
            ))}
          </div>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )
}

function ProgramCard({ card }: { card: Card }) {
  const img = IMAGES[card.id]
  return (
    <article className="relative text-left h-[460px] w-[300px] shrink-0 snap-center overflow-hidden rounded-[44px] border border-white/20 bg-card sm:h-[560px] sm:w-[420px]">
      <Image src={img.src} alt={img.alt} fill sizes="420px" className="object-cover" />
      <div className="absolute inset-0 bg-linear-to-b from-black/45 via-transparent via-35% to-black/35" />
      <h3 className="absolute top-7 left-7 font-heading text-[34px] leading-none font-bold uppercase">{card.title}</h3>
      <p className="absolute top-[66px] left-7 text-xs text-foreground/85">{card.text}</p>
      <Widget id={card.id} />
    </article>
  )
}

function Widget({ id }: { id: Card["id"] }) {
  if (id === "strength")
    return (
      <div aria-hidden="true" className="absolute bottom-7 left-7 w-[200px] rounded-[28px] bg-linear-to-b from-foreground to-soft-foreground p-[18px] text-primary-foreground">
        <span className="block font-heading text-lg font-bold uppercase">Set Tracker</span>
        <span className="block text-[11px] text-disabled-foreground">Bench press</span>
        <div className="mt-2 flex items-end justify-between">
          <span className="font-heading text-[54px] leading-none font-semibold">08</span>
          <span className="text-[11px] font-semibold text-disabled-foreground">reps</span>
        </div>
      </div>
    )
  if (id === "running")
    return (
      <div aria-hidden="true" className="absolute right-6 bottom-6 w-[210px] rounded-[28px] bg-linear-to-b from-link-hover to-primary p-[18px] text-primary-foreground">
        <span className="block font-heading text-lg font-bold uppercase">Run Summary</span>
        <span className="block text-[11px]">Today</span>
        <div className="mt-3 h-[26px] rounded-full bg-black/25">
          <div className="h-full w-[72%] rounded-full bg-linear-to-r from-foreground/80 to-link-hover/70" />
        </div>
        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-heading text-[46px] leading-none font-semibold">5.2</span>
          <span className="text-[11px] font-semibold">km</span>
        </div>
      </div>
    )
  return (
    <div aria-hidden="true" className="absolute bottom-7 left-7 w-[200px] rounded-[28px] border border-white/20 bg-sidebar/80 p-[18px] backdrop-blur">
      <span className="block font-heading text-lg font-bold uppercase">Interval Timer</span>
      <span className="block text-[11px] text-foreground/80">Round 3 of 8</span>
      <span className="mt-2 block font-heading text-[46px] leading-none font-semibold text-teal-text">00:40</span>
    </div>
  )
}
