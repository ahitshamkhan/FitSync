"use client"

import { useForm, useWatch } from "react-hook-form"
import { Info } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { formatDayMonth, formatNumber } from "@/lib/format"
import type { ActivityLog } from "@/lib/types/activity"
import { activityLogSchema } from "@/lib/validation/activity"
import { zodResolver } from "@/lib/validation/zod-resolver"

type Props = {
  /** The date being logged, or null when the dialog is closed. */
  date: string | null
  today: string
  logs: ActivityLog[]
  onClose: () => void
  onSave: (log: ActivityLog) => Promise<void>
}

/** Log or edit one day. Picking a date that already has a log loads it for editing. */
export function LogActivityDialog({ date, onClose, ...props }: Props) {
  return (
    <Dialog open={date !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent aria-describedby={undefined}>{date && <LogActivityForm initialDate={date} {...props} />}</DialogContent>
    </Dialog>
  )
}

function valuesFor(date: string, logs: ActivityLog[]) {
  const log = logs.find((l) => l.date === date)
  return {
    date,
    steps: log ? formatNumber(log.steps) : "",
    activeMinutes: log ? String(log.activeMinutes) : "",
    distanceKm: log ? log.distanceKm.toFixed(1) : "",
  }
}

function LogActivityForm({ initialDate, today, logs, onSave }: Omit<Props, "date" | "onClose"> & { initialDate: string }) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(activityLogSchema), defaultValues: valuesFor(initialDate, logs) })

  const date = useWatch({ control, name: "date" })
  const editing = logs.some((l) => l.date === date)

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{editing ? `Edit activity – ${formatDayMonth(date)}` : "Log activity"}</DialogTitle>
      </DialogHeader>

      <div className="flex flex-col gap-1">
        <Field label="Date" error={errors.date?.message}>
          <Input
            type="date"
            max={today}
            {...register("date", {
              onChange: (e) => reset(valuesFor(e.target.value, logs)),
            })}
          />
        </Field>
        <Field label="Steps" error={errors.steps?.message}>
          <Input inputMode="numeric" autoComplete="off" endSlot="steps" {...register("steps")} />
        </Field>
        <Field label="Active minutes" error={errors.activeMinutes?.message}>
          <Input inputMode="numeric" autoComplete="off" endSlot="min" {...register("activeMinutes")} />
        </Field>
        <Field label="Distance" error={errors.distanceKm?.message}>
          <Input inputMode="decimal" autoComplete="off" endSlot="km" {...register("distanceKm")} />
        </Field>
      </div>

      <p className="flex items-center gap-2 text-meta text-muted-foreground">
        <Info aria-hidden="true" className="size-4 shrink-0" />
        Calories burned are estimated from your steps and weight.
      </p>

      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button type="submit" loading={isSubmitting}>
          Save
        </Button>
      </DialogFooter>
    </form>
  )
}
