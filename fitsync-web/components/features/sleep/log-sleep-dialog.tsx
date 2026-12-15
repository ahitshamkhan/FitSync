"use client"

import { Controller, useForm, useWatch } from "react-hook-form"
import { Star, TriangleAlert } from "lucide-react"
import { RadioGroup } from "radix-ui"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { dateRange, formatWeekday } from "@/lib/format"
import { formatDuration, sleepMinutes } from "@/lib/sleep"
import type { SleepLog } from "@/lib/types/sleep"
import { isValidSleep, sleepLogSchema } from "@/lib/validation/sleep"
import { zodResolver } from "@/lib/validation/zod-resolver"

type Props = {
  /** The night being logged, or null when the dialog is closed. */
  night: string | null
  lastNight: string
  logs: SleepLog[]
  onClose: () => void
  onSave: (log: SleepLog) => Promise<void>
}

export function LogSleepDialog({ night, onClose, ...props }: Props) {
  return (
    <Dialog open={night !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent aria-describedby={undefined}>{night && <LogSleepForm initialNight={night} {...props} />}</DialogContent>
    </Dialog>
  )
}

function valuesFor(nightDate: string, logs: SleepLog[]): SleepLog {
  return logs.find((l) => l.nightDate === nightDate) ?? { nightDate, bedtime: "22:30", wakeTime: "06:30", quality: 4 }
}

function LogSleepForm({ initialNight, lastNight, logs, onSave }: Omit<Props, "night" | "onClose"> & { initialNight: string }) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(sleepLogSchema), defaultValues: valuesFor(initialNight, logs) })

  const [nightDate, bedtime, wakeTime] = useWatch({ control, name: ["nightDate", "bedtime", "wakeTime"] })
  const existing = logs.find((l) => l.nightDate === nightDate)
  const minutes = bedtime && wakeTime ? sleepMinutes(bedtime, wakeTime) : 0

  // The last 8 nights, plus an older one when it was opened from the full list.
  const nights = dateRange(lastNight, 8).reverse()
  if (!nights.includes(initialNight)) nights.push(initialNight)

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Log sleep</DialogTitle>
      </DialogHeader>

      <Field label="Night of" error={errors.nightDate?.message}>
        <Select
          value={nightDate}
          onValueChange={(v) => reset(valuesFor(v, logs))}
          options={nights.map((n) => ({
            value: n,
            label: `${formatWeekday(n)}${n === lastNight ? " (last night)" : ""}`,
          }))}
        />
      </Field>

      {existing && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-warning/35 bg-warning/10 px-3.5 py-3 text-meta text-warning"
        >
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            You already logged this night ({formatDuration(sleepMinutes(existing.bedtime, existing.wakeTime))}). Saving will
            replace it.
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field label="Bedtime" error={errors.bedtime?.message}>
          <Input type="time" {...register("bedtime")} />
        </Field>
        <Field label="Wake-up time" error={errors.wakeTime?.message}>
          <Input type="time" {...register("wakeTime")} />
        </Field>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold" aria-hidden="true">
          Quality
        </p>
        <Controller
          control={control}
          name="quality"
          render={({ field }) => (
            <RadioGroup.Root
              aria-label="Quality"
              orientation="horizontal"
              value={String(field.value)}
              onValueChange={(v) => field.onChange(Number(v))}
              className="flex gap-2"
            >
              {[1, 2, 3, 4, 5].map((n) => {
                const lit = n <= field.value
                return (
                  <RadioGroup.Item
                    key={n}
                    value={String(n)}
                    aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
                    className={cn(
                      "flex size-13 items-center justify-center rounded-xl transition-colors",
                      lit ? "bg-teal/12 text-teal" : "bg-muted text-border-hover hover:bg-accent-strong"
                    )}
                  >
                    <Star aria-hidden="true" className={cn("size-6", lit && "fill-current")} strokeWidth={1.5} />
                  </RadioGroup.Item>
                )
              })}
            </RadioGroup.Root>
          )}
        />
      </div>

      <p aria-live="polite" className="rounded-xl bg-muted px-3.5 py-3 text-lead text-soft-foreground">
        Duration:{" "}
        <strong className="font-heading text-xl text-foreground">{isValidSleep(minutes) ? formatDuration(minutes) : "—"}</strong>
      </p>

      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button type="submit" loading={isSubmitting}>
          {existing ? "Replace" : "Save"}
        </Button>
      </DialogFooter>
    </form>
  )
}
