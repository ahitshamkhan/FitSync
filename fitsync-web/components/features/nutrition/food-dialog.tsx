"use client"

import { useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { SegmentedControl } from "@/components/ui/segmented-control"
import type { FoodInput } from "@/lib/api/nutrition"
import { nutrientsFor } from "@/lib/nutrition"
import type { Dish, FoodEntry, FoodUnit, Meal, Nutrients } from "@/lib/types/nutrition"
import { customFoodSchema, dishFoodSchema } from "@/lib/validation/nutrition"
import { zodResolver } from "@/lib/validation/zod-resolver"

/** What the dialog is doing: adding to a meal, or editing an entry. null = closed. */
export type FoodDialogState = { meal: Meal; entry?: FoodEntry } | null

type Props = {
  state: FoodDialogState
  dishes: Dish[]
  onClose: () => void
  onSave: (input: FoodInput, entry?: FoodEntry) => Promise<void>
}

export function FoodDialog({ state, onClose, ...props }: Props) {
  return (
    <Dialog open={state !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent aria-describedby={undefined}>{state && <FoodForm state={state} {...props} />}</DialogContent>
    </Dialog>
  )
}

type Source = "dish" | "custom"
type FormProps = Omit<Props, "state" | "onClose"> & { state: NonNullable<FoodDialogState> }

function FoodForm(props: FormProps) {
  const { meal, entry } = props.state
  const [source, setSource] = useState<Source>(entry && !entry.dishId ? "custom" : "dish")
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{entry ? `Edit ${entry.name}` : `Add food – ${meal}`}</DialogTitle>
      </DialogHeader>
      {!entry && (
        <SegmentedControl<Source>
          label="Type of food"
          className="self-start"
          value={source}
          onValueChange={setSource}
          options={[
            { value: "dish", label: "Dishes" },
            { value: "custom", label: "Custom food" },
          ]}
        />
      )}
      {source === "dish" ? <DishForm {...props} /> : <CustomForm {...props} />}
    </div>
  )
}

function DishForm({ state: { meal, entry }, dishes, onSave }: FormProps) {
  const [search, setSearch] = useState("")
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(dishFoodSchema),
    defaultValues: {
      dishId: entry?.dishId ?? "",
      quantity: String(entry?.amount?.value ?? 1),
      unit: (entry?.amount?.unit ?? "servings") as FoodUnit,
    },
  })
  const [dishId, quantity, unit] = useWatch({ control, name: ["dishId", "quantity", "unit"] })
  const dish = dishes.find((d) => d.id === dishId)
  const amount = Number(quantity)
  const preview = dish && amount > 0 ? nutrientsFor(dish, amount, unit) : null
  const found = dishes.filter((d) => d.name.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(async (v) => {
        const chosen = dishes.find((d) => d.id === v.dishId)
        if (!chosen) return
        await onSave(
          {
            meal,
            dishId: chosen.id,
            name: chosen.name,
            amount: { value: v.quantity, unit: v.unit },
            ...nutrientsFor(chosen, v.quantity, v.unit),
          },
          entry
        )
      })}
    >
      {!entry && (
        <div>
          <Input
            variant="pill"
            type="search"
            aria-label="Search dishes"
            placeholder="Search dishes"
            startIcon={<Search aria-hidden="true" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <fieldset className="mt-3 flex max-h-[232px] flex-col gap-1 overflow-y-auto p-0.5" aria-describedby="dish-error">
            <legend className="sr-only">Choose a dish</legend>
            {found.length === 0 && (
              <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                No dishes found. Try another search or add a custom food.
              </p>
            )}
            {found.map((d) => (
              <label
                key={d.id}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-ring",
                  d.id === dishId ? "border-primary/45 bg-primary/10" : "border-transparent bg-muted hover:bg-accent-strong"
                )}
              >
                <input type="radio" value={d.id} className="sr-only" {...register("dishId")} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{d.name}</span>
                  <span className="text-xs text-muted-foreground">1 serving = {d.servingGrams} g</span>
                </span>
                <span className="shrink-0 text-sm text-soft-foreground">{d.calories} kcal</span>
              </label>
            ))}
          </fieldset>
          {errors.dishId && (
            <p id="dish-error" role="alert" className="mt-1.5 text-meta text-destructive-text">
              {errors.dishId.message}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <Field label="Quantity" error={errors.quantity?.message}>
          <Input inputMode="decimal" autoComplete="off" {...register("quantity")} />
        </Field>
        <Controller
          control={control}
          name="unit"
          render={({ field }) => (
            <SegmentedControl<FoodUnit>
              label="Unit"
              className="mt-7"
              value={field.value}
              onValueChange={field.onChange}
              options={[
                { value: "servings", label: "Servings" },
                { value: "g", label: "Grams" },
              ]}
            />
          )}
        />
      </div>

      <NutrientPreview values={preview} />
      <Actions editing={!!entry} loading={isSubmitting} />
    </form>
  )
}

function CustomForm({ state: { meal, entry }, onSave }: FormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(customFoodSchema),
    defaultValues: {
      name: entry?.name ?? "",
      calories: entry ? String(entry.calories) : "",
      proteinG: entry ? String(entry.proteinG) : "",
      carbsG: entry ? String(entry.carbsG) : "",
      fatG: entry ? String(entry.fatG) : "",
    },
  })
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={handleSubmit((v) => onSave({ meal, dishId: null, amount: null, ...v }, entry))}
    >
      <div className="grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-2">
        <Field label="Name" error={errors.name?.message} className="sm:col-span-2">
          <Input autoComplete="off" {...register("name")} />
        </Field>
        <Field label="Calories" error={errors.calories?.message}>
          <Input inputMode="numeric" autoComplete="off" endSlot="kcal" {...register("calories")} />
        </Field>
        <Field label="Protein" error={errors.proteinG?.message}>
          <Input inputMode="decimal" autoComplete="off" endSlot="g" {...register("proteinG")} />
        </Field>
        <Field label="Carbs" error={errors.carbsG?.message}>
          <Input inputMode="decimal" autoComplete="off" endSlot="g" {...register("carbsG")} />
        </Field>
        <Field label="Fat" error={errors.fatG?.message}>
          <Input inputMode="decimal" autoComplete="off" endSlot="g" {...register("fatG")} />
        </Field>
      </div>
      <Actions editing={!!entry} loading={isSubmitting} />
    </form>
  )
}

function NutrientPreview({ values }: { values: Nutrients | null }) {
  const items = [
    { label: "Calories", value: values && `${values.calories} kcal` },
    { label: "Protein", value: values && `${values.proteinG} g` },
    { label: "Carbs", value: values && `${values.carbsG} g` },
    { label: "Fat", value: values && `${values.fatG} g` },
  ]
  return (
    <dl aria-live="polite" className="grid grid-cols-4 gap-2 rounded-xl bg-sunken px-4 py-3">
      {items.map((i) => (
        <div key={i.label}>
          <dt className="text-xs text-muted-foreground">{i.label}</dt>
          <dd className="font-heading text-lg font-bold">{i.value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  )
}

function Actions({ editing, loading }: { editing: boolean; loading: boolean }) {
  return (
    <DialogFooter>
      <DialogClose asChild>
        <Button variant="outline">Cancel</Button>
      </DialogClose>
      <Button type="submit" loading={loading}>
        {editing ? "Save" : "Add"}
      </Button>
    </DialogFooter>
  )
}
