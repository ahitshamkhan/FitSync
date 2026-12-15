"use client"

import { Minus, Plus } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { changeTodayWater } from "@/hooks/use-today-nutrition"

/** UC-13: one click adds a 250 ml glass. On the Dashboard and on Nutrition. */
export function WaterCard({ glasses, goal }: { glasses: number; goal: number }) {
  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Water">
        <CardHeader className="items-center">
          <CardTitle>Water</CardTitle>
          <span className="text-meta text-muted-foreground">Goal {goal} glasses</span>
        </CardHeader>
        <div aria-hidden="true" className="mt-4 grid grid-cols-8 gap-1.5">
          {Array.from({ length: goal }, (_, i) => (
            <Glass key={i} full={i < glasses} />
          ))}
        </div>
        <p aria-live="polite" className="mt-3.5 flex items-baseline gap-2">
          <span className="font-heading text-[40px] leading-none font-bold">{glasses}</span>
          <span className="text-lead text-muted-foreground">/ {goal} glasses</span>
        </p>
        <p className="mt-1.5 text-meta text-muted-foreground">
          {glasses >= goal ? (
            <span className="font-semibold text-teal">Goal reached. Nice work!</span>
          ) : (
            `${(glasses * 250) / 1000} L so far · ${goal - glasses} to go`
          )}
        </p>
        <div className="mt-auto flex gap-2.5 pt-6">
          <Button
            variant="teal"
            size="xl"
            className="flex-1"
            aria-label="Add one glass"
            onClick={() => changeTodayWater(glasses, 1)}
          >
            <Plus aria-hidden="true" />1 glass
          </Button>
          <Button
            variant="outline"
            className="size-[52px] px-0"
            aria-label="Remove one glass"
            disabled={glasses === 0}
            onClick={() => changeTodayWater(glasses, -1)}
          >
            <Minus aria-hidden="true" />
          </Button>
        </div>
      </section>
    </Card>
  )
}

function Glass({ full }: { full: boolean }) {
  return (
    <svg viewBox="0 0 24 32" className="mx-auto w-full max-w-[26px]" fill="none">
      {full && <path d="M3.4 11 5 27.5a2 2 0 0 0 2 1.8h10a2 2 0 0 0 2-1.8L20.6 11Z" className="fill-teal" />}
      <path
        d="M2 2h20l-2.4 26a2.4 2.4 0 0 1-2.4 2H6.800a2.4 2.4 0 0 1-2.400-2Z"
        strokeWidth="1.5"
        strokeLinejoin="round"
        className={cn(full ? "stroke-teal" : "stroke-border-strong")}
      />
    </svg>
  )
}
