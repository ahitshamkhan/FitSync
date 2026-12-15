// SDS: body_measurements, goals, progress_photos (UC-17, UC-18, UC-19).

/** One row per member and date. Only the weight is always filled in. */
export type BodyMeasurement = {
  id: string
  date: string // ISO date
  weightKg: number
  bodyFatPct: number | null
  waistCm: number | null
  chestCm: number | null
  hipsCm: number | null
  armsCm: number | null
  thighsCm: number | null
}

export type Goal = {
  id: string
  type: "TargetWeight" | "WeeklyWorkouts" | "DailySteps" | "SleepHours"
  targetValue: number
  /** Value when the goal was set; null when it does not matter (e.g. workouts a week). */
  startValue: number | null
  /** Latest value, or the value when the goal ended. */
  currentValue: number
  /** Last week's result, for weekly goals. */
  previousValue: number | null
  targetDate: string | null
  achievedAt: string | null
  /** Computed by the server from the dates, never stored (OR-05). */
  status: "Active" | "Achieved" | "NotAchieved"
}

export type ProgressPhoto = { id: string; date: string; pose: "Front" | "Side" | "Back"; fileUrl: string | null }

export type PersonalBest = { id: string; kind: "lift" | "time" | "steps"; name: string; value: string; detail: string }

export type ProgressPageData = {
  today: string
  heightCm: number
  /** Oldest first. */
  measurements: BodyMeasurement[]
  goals: Goal[]
  /** Oldest first. */
  photos: ProgressPhoto[]
  personalBests: PersonalBest[]
}
