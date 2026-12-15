"use client"

import { useId, useState } from "react"
import { CircleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input, Textarea } from "@/components/ui/input"
import { RatingScale } from "@/components/ui/rating-scale"
import { formatNumber } from "@/lib/format"
import type { CheckInInput } from "@/lib/types/coach"
import { NOTE_MAX, checkInSchema } from "@/lib/validation/check-in"

type Errors = Partial<Record<"weightKg" | "feeling" | "energy" | "note", string>>

const RATING_LABELS: [string, string, string, string, string] = ["1 of 5", "2 of 5", "3 of 5", "4 of 5", "5 of 5"]

/** The weekly check-in questions (UC-20). */
export function CheckInForm({
  weekStart,
  defaultWeightKg,
  onSubmit,
}: {
  weekStart: string
  defaultWeightKg: number | null
  onSubmit: (input: CheckInInput) => Promise<void>
}) {
  const [weight, setWeight] = useState(defaultWeightKg === null ? "" : String(defaultWeightKg))
  const [feeling, setFeeling] = useState<number | null>(null)
  const [energy, setEnergy] = useState<number | null>(null)
  const [note, setNote] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const result = checkInSchema.safeParse({ weightKg: weight, feeling, energy, note })
    if (!result.success) {
      const found: Errors = {}
      for (const issue of result.error.issues) found[issue.path[0] as keyof Errors] ??= issue.message
      setErrors(found)
      return
    }
    setErrors({})
    setSending(true)
    try {
      await onSubmit({ weekStart, ...result.data })
    } finally {
      setSending(false)
    }
  }

  return (
    <form noValidate onSubmit={submit} className="mt-5 flex flex-col gap-2">
      <Field label="Current weight" error={errors.weightKg} className="max-w-[260px]">
        <Input inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} endSlot="kg" />
      </Field>
      <RatingQuestion
        label="How did the week feel?"
        low="1 · Very hard"
        high="5 · Great"
        value={feeling}
        onChange={setFeeling}
        error={errors.feeling}
      />
      <RatingQuestion
        label="Energy level"
        low="1 · Very low"
        high="5 · Very high"
        value={energy}
        onChange={setEnergy}
        error={errors.energy}
      />
      <div className="relative">
        <Field label="Note for your coach" error={errors.note}>
          <Textarea
            rows={4}
            maxLength={NOTE_MAX}
            placeholder="Anything your coach should know? Pain, missed sessions, wins…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
        <span className="absolute top-0.5 right-0 text-xs text-muted-foreground">
          {formatNumber(note.length)} / {formatNumber(NOTE_MAX)}
        </span>
      </div>
      <Button type="submit" size="lg" loading={sending} className="self-start">
        Submit check-in
      </Button>
    </form>
  )
}

function RatingQuestion({
  label,
  low,
  high,
  value,
  onChange,
  error,
}: {
  label: string
  low: string
  high: string
  value: number | null
  onChange: (value: number) => void
  error?: string
}) {
  const errorId = useId()
  return (
    <div>
      <p className="mb-2.5 text-sm font-semibold">{label}</p>
      <RatingScale
        label={label}
        value={value}
        onValueChange={onChange}
        valueLabels={RATING_LABELS}
        invalid={Boolean(error)}
        describedBy={error ? errorId : undefined}
      />
      <div aria-hidden="true" className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{low}</span>
        <span>{high}</span>
      </div>
      <div className="mt-1 min-h-5 text-meta">
        {error && (
          <span id={errorId} role="alert" className="flex items-center gap-1.5 text-destructive">
            <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
            {error}
          </span>
        )}
      </div>
    </div>
  )
}
