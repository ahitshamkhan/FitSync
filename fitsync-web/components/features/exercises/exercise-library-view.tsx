"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ChartNoAxesColumnIncreasing,
  ChevronLeft,
  ChevronRight,
  History,
  MessageSquareWarning,
  Search,
  SearchX,
  Target,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { BarbellIcon } from "@/components/icons/barbell-icon"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { addToToday } from "@/hooks/use-added-exercises"
import { clearRecentExercises, useRecentExercises } from "@/hooks/use-recent-exercises"
import type { ExerciseLibraryData, ExerciseSummary } from "@/lib/types/exercises"
import { ExerciseCard } from "./exercise-card"

/** UC-09: 20 exercises per page. */
const PAGE_SIZE = 20
const ALL = "all"
const NO_FILTERS = { muscle: ALL, equipment: ALL, difficulty: ALL }
type Filters = typeof NO_FILTERS

export function ExerciseLibraryView({ data, query }: { data: ExerciseLibraryData; query: string }) {
  const { exercises, todayExerciseIds } = data
  const [search, setSearch] = useState(query)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [page, setPage] = useState(1)

  const text = search.trim().toLowerCase()
  const found = exercises.filter(
    (e) =>
      (!text || [e.name, e.primaryMuscle, ...e.secondaryMuscles, e.equipment].join(" ").toLowerCase().includes(text)) &&
      (filters.muscle === ALL || e.primaryMuscle === filters.muscle) &&
      (filters.equipment === ALL || e.equipment === filters.equipment) &&
      (filters.difficulty === ALL || e.difficulty === filters.difficulty)
  )
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE))
  const first = (page - 1) * PAGE_SIZE
  const shown = found.slice(first, first + PAGE_SIZE)
  const active = (Object.keys(filters) as (keyof Filters)[]).filter((k) => filters[k] !== ALL)

  function setFilter(key: keyof Filters, value: string) {
    setFilters((f) => ({ ...f, [key]: value }))
    setPage(1)
  }

  function clear() {
    setFilters(NO_FILTERS)
    setSearch("")
    setPage(1)
  }

  const unique = (values: string[]) => [...new Set(values)].sort().map((v) => ({ value: v, label: v }))

  return (
    <>
      <PageHeader title="Exercise library" description="Learn the right form and build your workout." />

      <div className="mt-2 flex flex-wrap items-center gap-2.5">
        <div className="w-full sm:max-w-[360px] sm:flex-[1_1_260px]">
          <Input
            type="search"
            variant="pill"
            aria-label="Search exercises"
            placeholder="Search exercises"
            startIcon={<Search />}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <FilterSelect
          label="Muscle"
          icon={<Target />}
          value={filters.muscle}
          onChange={(v) => setFilter("muscle", v)}
          options={[{ value: ALL, label: "All muscles" }, ...unique(exercises.map((e) => e.primaryMuscle))]}
        />
        <FilterSelect
          label="Equipment"
          icon={<BarbellIcon />}
          value={filters.equipment}
          onChange={(v) => setFilter("equipment", v)}
          options={[{ value: ALL, label: "All equipment" }, ...unique(exercises.map((e) => e.equipment))]}
        />
        <FilterSelect
          label="Difficulty"
          icon={<ChartNoAxesColumnIncreasing />}
          value={filters.difficulty}
          onChange={(v) => setFilter("difficulty", v)}
          options={[
            { value: ALL, label: "All difficulty" },
            ...["Beginner", "Intermediate", "Advanced"].map((v) => ({ value: v, label: v })),
          ]}
        />
        <p role="status" className="ml-auto text-sm text-muted-foreground">
          {found.length} {found.length === 1 ? "exercise" : "exercises"} found
        </p>
      </div>

      {active.length > 0 && (
        <div role="group" aria-label="Active filters" className="flex flex-wrap items-center gap-2">
          {active.map((key) => (
            <button
              key={key}
              type="button"
              aria-label={`Remove filter ${filters[key]}`}
              onClick={() => setFilter(key, ALL)}
              className="inline-flex h-[34px] items-center gap-2 rounded-full border border-primary/45 bg-primary/12 pr-2.5 pl-3.5 text-meta font-semibold text-link-hover transition-colors hover:bg-primary/20"
            >
              {filters[key]}
              <X aria-hidden="true" className="size-3.5" />
            </button>
          ))}
          <Button variant="link" size="sm" onClick={clear}>
            Clear filters
          </Button>
        </div>
      )}

      <div className="mt-2 grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_310px]">
        {found.length === 0 ? (
          <Card asChild>
            <section aria-label="No results">
              <EmptyState
                icon={<SearchX />}
                title="No exercises found"
                description="Try another search or remove a filter."
                action={
                  <Button variant="outline" size="lg" onClick={clear}>
                    Clear filters
                  </Button>
                }
              />
            </section>
          </Card>
        ) : (
          <div className="flex min-w-0 flex-col gap-4">
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((e) => (
                <li key={e.id}>
                  <ExerciseCard exercise={e} onAdd={() => addToToday(e, todayExerciseIds)} />
                </li>
              ))}
            </ul>
            <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-meta text-muted-foreground">
                Showing {first + 1}–{first + shown.length} of {found.length}
              </span>
              <span className="flex items-center gap-2">
                <IconButton
                  variant="outline"
                  size="sm"
                  label="Previous page"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft />
                </IconButton>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`Page ${n}`}
                    aria-current={n === page ? "page" : undefined}
                    onClick={() => setPage(n)}
                    className={cn(
                      "size-9 rounded-lg text-sm font-semibold transition-colors",
                      n === page ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"
                    )}
                  >
                    {n}
                  </button>
                ))}
                <IconButton
                  variant="outline"
                  size="sm"
                  label="Next page"
                  disabled={page === pages}
                  onClick={() => setPage(page + 1)}
                >
                  <ChevronRight />
                </IconButton>
              </span>
            </nav>
          </div>
        )}
        <aside aria-label="More" className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-1">
          <RecentlyViewed exercises={exercises} />
          <Card asChild className="px-5">
            <section aria-label="Request an exercise">
              <CardTitle className="text-lg">Can&apos;t find an exercise?</CardTitle>
              <p className="mt-2.5 mb-4 text-sm text-muted-foreground">Tell the gym and they&apos;ll add it.</p>
              <Button variant="outline" asChild>
                <Link href="/support/feedback/new">
                  <MessageSquareWarning aria-hidden="true" />
                  Request exercise
                </Link>
              </Button>
            </section>
          </Card>
        </aside>
      </div>
    </>
  )
}

type FilterSelectProps = {
  label: string
  icon: React.ReactNode
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
}

function FilterSelect({ label, icon, value, onChange, options }: FilterSelectProps) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3.5 z-10 -translate-y-1/2 text-muted-foreground [&_svg]:size-4"
      >
        {icon}
      </span>
      <Select
        aria-label={label}
        value={value}
        onValueChange={onChange}
        options={options}
        className="h-11 w-auto rounded-full bg-secondary pr-3.5 pl-[38px] text-sm font-semibold hover:bg-accent"
      />
    </div>
  )
}

function RecentlyViewed({ exercises }: { exercises: ExerciseSummary[] }) {
  const recent = useRecentExercises().flatMap((r) => {
    const exercise = exercises.find((e) => e.id === r.id)
    return exercise ? [{ ...exercise, ago: r.ago }] : []
  })
  return (
    <Card asChild className="px-5">
      <section aria-label="Recently viewed">
        <CardHeader className="min-h-8 items-center">
          <CardTitle className="text-lg">Recently viewed</CardTitle>
          {recent.length > 0 && (
            <Button variant="link" size="sm" className="h-8" onClick={clearRecentExercises}>
              Clear
            </Button>
          )}
        </CardHeader>
        {recent.length === 0 ? (
          <EmptyState
            size="compact"
            className="py-6"
            icon={<History />}
            description="Exercises you open will show here."
          />
        ) : (
          <ul className="mt-2 flex flex-col">
            {recent.map((e) => (
              <li key={e.id}>
                <Link
                  href={`/exercises/${e.id}`}
                  className="flex items-center gap-3 rounded-[14px] p-2 transition-colors hover:bg-muted"
                >
                  <Image
                    src={e.image}
                    alt=""
                    width={44}
                    height={44}
                    className="size-11 shrink-0 rounded-xl object-cover object-top"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{e.name}</span>
                    <span className="block text-xs text-muted-foreground">{e.ago}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-subtle-foreground">Saved on this device only.</p>
      </section>
    </Card>
  )
}
