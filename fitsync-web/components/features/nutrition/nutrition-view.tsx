"use client"

import { useState } from "react"
import { Apple, Coffee, Moon, Pencil, Plus, Sun, Trash2, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { BarChart, ProgressRing } from "@/components/charts"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { IconButton } from "@/components/ui/icon-button"
import { toast } from "@/components/ui/toast"
import { useCloseOnHide } from "@/hooks/use-close-on-hide"
import { setTodayEntries, useTodayNutrition } from "@/hooks/use-today-nutrition"
import { addFood, deleteFood, updateFood, type FoodInput } from "@/lib/api/nutrition"
import { formatLongDate, formatNumber, formatTime, formatWeekday, formatWeekdayShort } from "@/lib/format"
import { amountText, totals } from "@/lib/nutrition"
import type { FoodEntry, Meal, Nutrients, NutritionPageData } from "@/lib/types/nutrition"
import { FoodDialog, type FoodDialogState } from "./food-dialog"
import { WaterCard } from "./water-card"

const MEALS: { name: Meal; icon: LucideIcon }[] = [
  { name: "Breakfast", icon: Coffee },
  { name: "Lunch", icon: Sun },
  { name: "Dinner", icon: Moon },
  { name: "Snack", icon: Apple },
]

export function NutritionView({ data }: { data: NutritionPageData }) {
  const { entries, glasses } = useTodayNutrition(data)
  const [dialog, setDialog] = useState<FoodDialogState>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  useCloseOnHide(setDeleteId, null)

  const sum = totals(entries)
  const toDelete = entries.find((e) => e.id === deleteId)

  async function save(input: FoodInput, entry?: FoodEntry) {
    if (entry) {
      const saved = await updateFood({ ...entry, ...input })
      setTodayEntries(entries.map((e) => (e.id === saved.id ? saved : e)))
    } else {
      setTodayEntries([...entries, await addFood(input)])
    }
    setDialog(null)
    toast(entry ? "Food updated" : "Food added")
  }

  async function remove(id: string) {
    setDeleting(true)
    await deleteFood(id)
    setTodayEntries(entries.filter((e) => e.id !== id))
    setDeleting(false)
    setDeleteId(null)
    toast("Food deleted")
  }

  return (
    <>
      <PageHeader
        title="Nutrition"
        description={`${formatLongDate(data.today)} · Log your meals and water.`}
        actions={
          <Button size="lg" onClick={() => setDialog({ meal: "Snack" })}>
            <Plus aria-hidden="true" />
            Add food
          </Button>
        }
      />

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <CaloriesCard eaten={sum.calories} target={data.targets.calories} />
        <MacrosCard sum={sum} />
        <WaterCard glasses={glasses} goal={data.targets.waterGlasses} />
      </div>

      {entries.length === 0 && (
        <p className="rounded-2xl border border-dashed border-border-strong px-5 py-4 text-center text-sm text-soft-foreground">
          No meals logged today. Tap Add food to start.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {MEALS.map(({ name, icon }) => (
          <MealCard
            key={name}
            meal={name}
            icon={icon}
            entries={entries.filter((e) => e.meal === name)}
            onAdd={() => setDialog({ meal: name })}
            onEdit={(entry) => setDialog({ meal: name, entry })}
            onDelete={setDeleteId}
          />
        ))}
      </div>

      <WeekChart data={data} todayCalories={entries.length ? sum.calories : null} />

      <FoodDialog state={dialog} dishes={data.dishes} onClose={() => setDialog(null)} onSave={save} />
      <ConfirmDialog
        open={toDelete !== undefined}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title={`Delete ${toDelete?.name ?? "this food"}?`}
        description="It will be removed from today's log and your totals will change."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={() => toDelete && remove(toDelete.id)}
      />
    </>
  )
}

/** Turns amber when the member is over the target (UC-12 4.b). */
function CaloriesCard({ eaten, target }: { eaten: number; target: number }) {
  const left = target - eaten
  const over = left < 0
  return (
    <Card asChild className={cn("flex flex-col", over && "border-warning/60")}>
      <section aria-label="Calories">
        <CardHeader className="items-center">
          <CardTitle>Calories</CardTitle>
          <span className="text-meta text-muted-foreground">Target {formatNumber(target)} kcal</span>
        </CardHeader>
        <div className="flex flex-1 flex-col items-center justify-center pt-4">
          <ProgressRing
            size={190}
            stroke={16}
            rings={[{ value: eaten, max: target, tone: over ? "warning" : "primary" }]}
            label={`${formatNumber(eaten)} of ${formatNumber(target)} kcal eaten`}
          >
            <span className="text-center">
              <span className="block font-heading text-4xl leading-none font-bold">{formatNumber(eaten)}</span>
              <span className="text-meta text-muted-foreground">kcal eaten</span>
            </span>
          </ProgressRing>
          <p className={cn("mt-3 text-lead font-semibold", over ? "text-warning" : "text-teal")}>
            {over ? `${formatNumber(-left)} kcal over your target` : `${formatNumber(left)} kcal left`}
          </p>
        </div>
      </section>
    </Card>
  )
}

function MacrosCard({ sum }: { sum: Nutrients }) {
  // Share of the calories: protein and carbs have 4 kcal per gram, fat has 9.
  const macros = [
    { label: "Protein", grams: sum.proteinG, kcal: sum.proteinG * 4, color: "bg-primary" },
    { label: "Carbs", grams: sum.carbsG, kcal: sum.carbsG * 4, color: "bg-teal" },
    { label: "Fat", grams: sum.fatG, kcal: sum.fatG * 9, color: "bg-warning" },
  ]
  const total = macros.reduce((s, m) => s + m.kcal, 0)
  const share = (kcal: number) => (total ? Math.round((kcal / total) * 100) : 0)
  return (
    <Card asChild className="flex flex-col">
      <section aria-label="Macros">
        <CardTitle>Macros</CardTitle>
        <div aria-hidden="true" className="mt-6 flex h-4 gap-0.5 overflow-hidden rounded-full bg-accent-strong">
          {total > 0 && macros.map((m) => <span key={m.label} className={m.color} style={{ flexGrow: m.kcal }} />)}
        </div>
        <dl className="my-auto flex flex-col pt-4">
          {macros.map((m) => (
            <div key={m.label} className="flex items-center gap-3 border-b border-border/60 py-3 last:border-0">
              <dt className="flex flex-1 items-center gap-2.5 text-lead text-soft-foreground">
                <span aria-hidden="true" className={cn("size-2.5 rounded-full", m.color)} />
                {m.label}
              </dt>
              <dd className="font-heading text-2xl font-bold">{m.grams} g</dd>
              <dd className="w-11 text-right text-meta text-muted-foreground">{share(m.kcal)}%</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-subtle-foreground">Percentages show each macro&apos;s share of your calories.</p>
      </section>
    </Card>
  )
}

type MealCardProps = {
  meal: Meal
  icon: LucideIcon
  entries: FoodEntry[]
  onAdd: () => void
  onEdit: (entry: FoodEntry) => void
  onDelete: (id: string) => void
}

function MealCard({ meal, icon: Icon, entries, onAdd, onEdit, onDelete }: MealCardProps) {
  return (
    <Card asChild>
      <section aria-label={meal}>
        <CardHeader className="items-center">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-11 items-center justify-center rounded-full border border-primary/30 bg-primary/8 text-primary"
            >
              <Icon className="size-5" />
            </span>
            <div>
              <CardTitle>{meal}</CardTitle>
              <p className="mt-0.5 text-meta text-muted-foreground">{formatNumber(totals(entries).calories)} kcal</p>
            </div>
          </div>
          <Button variant="outline" size="sm" aria-label={`Add food to ${meal}`} onClick={onAdd}>
            <Plus aria-hidden="true" />
            Add food
          </Button>
        </CardHeader>
        {entries.length === 0 ? (
          <p className="mt-4 rounded-xl bg-sunken px-4 py-5 text-center text-sm text-muted-foreground">
            Nothing logged yet.
          </p>
        ) : (
          <ul className="mt-3">
            {entries.map((e) => (
              <li key={e.id} className="flex items-center gap-3 border-b border-border/60 py-3 last:border-0 last:pb-0">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lead font-semibold">{e.name}</span>
                  <span className="block text-meta text-muted-foreground">
                    {amountText(e)} · {formatTime(e.eatenAt)}
                  </span>
                  <span className="block text-xs text-subtle-foreground">
                    Protein {e.proteinG} g · Carbs {e.carbsG} g · Fat {e.fatG} g
                  </span>
                </span>
                <span className="shrink-0 font-heading text-lg font-bold">
                  {formatNumber(e.calories)} <span className="font-sans text-xs font-normal text-muted-foreground">kcal</span>
                </span>
                <span className="flex shrink-0 gap-1.5">
                  <IconButton variant="outline" size="sm" label={`Edit ${e.name}`} onClick={() => onEdit(e)}>
                    <Pencil />
                  </IconButton>
                  <IconButton variant="outline" size="sm" label={`Delete ${e.name}`} onClick={() => onDelete(e.id)}>
                    <Trash2 />
                  </IconButton>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Card>
  )
}

function WeekChart({ data, todayCalories }: { data: NutritionPageData; todayCalories: number | null }) {
  const target = data.targets.calories
  const days = [...data.previousDays, { date: data.today, calories: todayCalories }]
  const step = Math.ceil(Math.max(target, ...days.map((d) => d.calories ?? 0)) / 3 / 100) * 100
  return (
    <Card asChild>
      <section aria-label="Calories this week">
        <CardHeader className="flex-wrap items-center">
          <CardTitle>Last 7 days</CardTitle>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-meta text-muted-foreground">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-primary" />
              Within target
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-warning" />
              Over {formatNumber(target)} kcal
            </span>
          </p>
        </CardHeader>
        <BarChart
          className="mt-4"
          title="Calories per day over the last 7 days"
          height={240}
          yMax={step * 3}
          yTicks={[0, 1, 2, 3].map((i) => ({ value: i * step, label: formatNumber(i * step) }))}
          valueLabels
          bars={days.map((d) => ({
            label: formatWeekdayShort(d.date),
            value: d.calories,
            valueLabel: d.calories === null ? undefined : formatNumber(d.calories),
            tooltip: `${formatWeekday(d.date)} · ${d.calories === null ? "not logged" : `${formatNumber(d.calories)} kcal`}`,
            tone: (d.calories ?? 0) > target ? ("warning" as const) : ("primary" as const),
            highlight: d.date === data.today,
          }))}
        />
      </section>
    </Card>
  )
}
