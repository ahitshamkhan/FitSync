"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Play, Plus, Trophy, X } from "lucide-react"

import { BarbellIcon } from "@/components/icons/barbell-icon"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import { addToToday } from "@/hooks/use-added-exercises"
import { useRecordVisit } from "@/hooks/use-recent-exercises"
import { formatDate } from "@/lib/format"
import type { ExerciseDetail } from "@/lib/types/exercises"
import { DifficultyBars } from "./difficulty-bars"
import { ExerciseCard } from "./exercise-card"

const chip = "inline-flex h-[34px] items-center gap-1.5 rounded-full border px-3.5 text-meta font-semibold"
const greyChip = `${chip} border-border bg-muted text-soft-foreground`

type ExerciseDetailViewProps = { exercise: ExerciseDetail; todayExerciseIds: string[] }

export function ExerciseDetailView({ exercise: e, todayExerciseIds }: ExerciseDetailViewProps) {
  useRecordVisit(e.id)

  return (
    <>
      <Link
        href="/exercises"
        className="inline-flex items-center gap-2 self-start text-sm font-medium text-soft-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Exercise Library
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="relative min-h-[300px] overflow-hidden rounded-3xl border border-border bg-radial-[ellipse_at_50%_30%] from-border to-card-end to-70% sm:min-h-[460px]">
          <Image
            src={e.image}
            alt=""
            fill
            preload
            sizes="(min-width: 1024px) 640px, 100vw"
            className="object-cover"
            style={{ objectPosition: e.imagePosition }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_100%_0%,color-mix(in_srgb,var(--primary)_25%,transparent),transparent_70%),radial-gradient(ellipse_60%_60%_at_0%_100%,color-mix(in_srgb,var(--teal)_22%,transparent),transparent_70%),linear-gradient(180deg,transparent_55%,color-mix(in_srgb,var(--background)_75%,transparent)_100%)]"
          />
          <button
            type="button"
            onClick={() =>
              e.videoUrl
                ? window.open(e.videoUrl, "_blank", "noopener,noreferrer")
                : toast("The video for this exercise is not ready yet", "info")
            }
            className="absolute top-1/2 left-1/2 flex h-14 -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-full border border-foreground/25 bg-background/70 pr-6 pl-2 text-lead font-semibold whitespace-nowrap backdrop-blur-sm transition-colors hover:bg-background/90"
          >
            <span className="flex size-[42px] items-center justify-center rounded-full bg-foreground text-background">
              <Play aria-hidden="true" className="size-[18px]" />
            </span>
            Watch video
          </button>
        </div>

        <div className="flex flex-col items-start">
          <h1 className="font-heading text-4xl leading-[0.95] font-bold uppercase sm:text-[52px]">{e.name}</h1>
          <p className="mt-3 text-lead leading-normal text-muted-foreground">{e.description}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            <li className={`${chip} border-primary/45 bg-primary/14 text-link-hover`}>
              <span className="sr-only">Main muscle: </span>
              {e.primaryMuscle}
            </li>
            {e.secondaryMuscles.map((m) => (
              <li key={m} className={greyChip}>
                <span className="sr-only">Helping muscle: </span>
                {m}
              </li>
            ))}
            <li className={greyChip}>
              <BarbellIcon className="size-[15px]" />
              {e.equipment}
            </li>
            <li className={greyChip}>
              <DifficultyBars level={e.difficulty} className="h-3" />
              {e.difficulty}
            </li>
          </ul>
          <p aria-hidden="true" className="mt-2.5 text-xs text-subtle-foreground">
            Orange = main muscle · grey = helping muscles
          </p>
          <Button size="lg" className="mt-6" onClick={() => addToToday(e, todayExerciseIds)}>
            <Plus aria-hidden="true" />
            Add to today&apos;s workout
          </Button>
          <Card className="mt-6 flex w-full items-center gap-4 px-5 py-[18px] lg:mt-auto">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-warning/12 text-warning"
            >
              <Trophy className="size-5" />
            </span>
            <div>
              <h2 className="text-xs font-bold tracking-[0.1em] text-muted-foreground uppercase">Your best</h2>
              {e.best ? (
                <p className="mt-1">
                  <span className="font-heading text-[26px] leading-none font-bold">{e.best.text}</span>{" "}
                  <span className="text-sm text-muted-foreground">· {formatDate(e.best.date)}</span>
                </p>
              ) : (
                <p className="mt-1 text-sm text-soft-foreground">Log a set to see your best here.</p>
              )}
            </div>
          </Card>
        </div>
      </div>

      <Card asChild className="mt-4">
        <section aria-label="Exercise details">
          <Tabs defaultValue="how">
            <TabsList aria-label="Exercise details">
              <TabsTrigger value="how">How to do it</TabsTrigger>
              <TabsTrigger value="sets">Sets &amp; reps</TabsTrigger>
              <TabsTrigger value="alternatives">Alternatives</TabsTrigger>
            </TabsList>
            <TabsContent value="how" className="pt-6">
              <div className="grid grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.36fr)_minmax(0,1fr)]">
                <ol className="flex flex-col gap-4">
                  {e.formSteps.map((step, i) => (
                    <li key={step} className="flex gap-4">
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/14 font-heading text-base font-bold text-primary"
                      >
                        {i + 1}
                      </span>
                      <span className="pt-1 text-lead leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
                <div>
                  <h3 className="font-heading text-lg font-bold uppercase">Common mistakes</h3>
                  <ul className="mt-2.5 flex flex-col gap-2">
                    {e.commonMistakes.map((m) => (
                      <li key={m} className="flex min-h-12 items-center gap-3 rounded-xl bg-sunken px-3.5 py-2 text-sm">
                        <span
                          aria-hidden="true"
                          className="flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive/16 text-destructive-text"
                        >
                          <X className="size-3.5" />
                        </span>
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="sets" className="pt-6">
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {e.recommendedSets.map((r) => (
                  <li key={r.goal} className="rounded-2xl border border-border bg-sunken p-5">
                    <p className="text-sm font-semibold text-soft-foreground">{r.goal}</p>
                    <p className="mt-2 font-heading text-[32px] leading-none font-bold">{r.sets}</p>
                    <p className="mt-2 text-meta text-muted-foreground">
                      {r.sets.includes("sec") ? "sets × hold" : "sets × reps"} · Rest {r.rest}
                    </p>
                  </li>
                ))}
              </ul>
            </TabsContent>
            <TabsContent value="alternatives" className="pt-6">
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {e.alternatives.map((a) => (
                  <li key={a.id}>
                    <ExerciseCard exercise={a} />
                  </li>
                ))}
              </ul>
            </TabsContent>
          </Tabs>
        </section>
      </Card>
    </>
  )
}
