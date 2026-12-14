"use client"

import { useId, type ComponentProps, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { CircleAlert, Droplet, Flame, Footprints, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { defaultDailyTargets, saveDailyTargets } from "@/lib/api/auth"
import { LOW_CALORIES, dailyTargetsSchema } from "@/lib/validation/auth"
import { zodResolver } from "@/lib/validation/zod-resolver"

const fmt = (n: number) => n.toLocaleString("en-US")

/** Keeps only digits (max 6) and adds thousands separators while typing. */
function formatDigits(raw: string) {
  const d = raw.replace(/[^0-9]/g, "").slice(0, 6)
  return d === "" ? "" : fmt(Number(d))
}

const DEFAULTS = {
  calories: fmt(defaultDailyTargets.calories),
  waterGlasses: fmt(defaultDailyTargets.waterGlasses),
  steps: fmt(defaultDailyTargets.steps),
}

export function OnboardingForm() {
  const router = useRouter()
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(dailyTargetsSchema), defaultValues: DEFAULTS })

  const calories = useWatch({ control, name: "calories" })
  const calNum = Number(calories.replace(/[^0-9]/g, ""))
  const lowCalories = calories !== "" && calNum < LOW_CALORIES

  const formatted = (name: keyof typeof DEFAULTS) => {
    const reg = register(name)
    return {
      ...reg,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        e.target.value = formatDigits(e.target.value)
        return reg.onChange(e)
      },
    }
  }

  async function onSubmit(values: { calories: number; waterGlasses: number; steps: number }) {
    await saveDailyTargets(values)
    toast("Daily targets saved")
    router.push("/dashboard")
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col">
      <div className="flex items-center justify-between text-meta text-muted-foreground">
        <span>Step 2 of 2</span>
        <span>Daily targets</span>
      </div>
      <div
        role="progressbar"
        aria-label="Sign-up progress"
        aria-valuemin={1}
        aria-valuemax={2}
        aria-valuenow={2}
        aria-valuetext="Step 2 of 2"
        className="mt-2.5 grid grid-cols-2 gap-1.5"
      >
        <span className="h-1.5 rounded-full bg-primary" />
        <span className="h-1.5 rounded-full bg-primary" />
      </div>

      <h1 className="mt-7 font-heading text-[36px] leading-none font-bold uppercase sm:text-[44px]">
        Set your daily targets
      </h1>
      <p className="mt-2 text-[15px] text-muted-foreground">
        We&apos;ll track your day against these. You can change them any time in your profile.
      </p>

      <div className="mt-7 flex flex-col gap-3">
        <TargetRow
          icon={<Flame />}
          tone="primary"
          label="Calories"
          unit="kcal per day"
          field={formatted("calories")}
          error={errors.calories?.message}
          warning={lowCalories ? `Below ${fmt(LOW_CALORIES)} kcal is not recommended.` : undefined}
        />
        <TargetRow
          icon={<Droplet />}
          tone="teal"
          label="Water"
          unit="glasses per day"
          field={formatted("waterGlasses")}
          error={errors.waterGlasses?.message}
        />
        <TargetRow
          icon={<Footprints />}
          tone="warning"
          label="Steps"
          unit="steps per day"
          field={formatted("steps")}
          error={errors.steps?.message}
        />
      </div>

      <Button type="submit" size="lg" className="mt-7 w-full" loading={isSubmitting}>
        Save and continue
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="lg"
        className="mt-2 w-full font-medium"
        onClick={() => {
          reset(DEFAULTS)
          toast("Default targets restored", "info")
        }}
      >
        Use defaults
      </Button>
    </form>
  )
}

const TONE = {
  primary: "bg-primary/12 text-primary",
  teal: "bg-teal/12 text-teal",
  warning: "bg-warning/12 text-warning",
}

function TargetRow({
  icon,
  tone,
  label,
  unit,
  field,
  error,
  warning,
}: {
  icon: ReactNode
  tone: keyof typeof TONE
  label: string
  unit: string
  field: ComponentProps<"input">
  error?: string
  warning?: string
}) {
  const id = useId()
  const msgId = `${id}-msg`
  return (
    <div className="rounded-2xl bg-muted px-4 pt-4 pb-2">
      <div className="flex items-center gap-3.5">
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5", TONE[tone])} aria-hidden="true">
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="block text-[15px] font-semibold">
            {label}
          </label>
          <span className="text-meta text-muted-foreground">{unit}</span>
        </div>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          aria-invalid={error ? true : undefined}
          aria-describedby={error || warning ? msgId : undefined}
          className={cn(
            "h-13 w-[132px] rounded-xl border border-border bg-secondary px-3 text-right font-heading text-3xl font-bold text-foreground outline-none transition-[border-color,box-shadow] duration-150 focus:border-primary focus:ring-3 focus:ring-primary/25",
            warning && !error && "border-warning",
            error && "border-destructive focus:border-destructive focus:ring-destructive/25"
          )}
          {...field}
        />
      </div>
      <div id={msgId} aria-live="polite" className="mt-1.5 ml-[58px] min-h-5 text-meta">
        {error ? (
          <span role="alert" className="flex items-center gap-1.5 text-destructive">
            <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
            {error}
          </span>
        ) : warning ? (
          <span className="flex items-center gap-1.5 text-warning">
            <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
            {warning}
          </span>
        ) : null}
      </div>
    </div>
  )
}
