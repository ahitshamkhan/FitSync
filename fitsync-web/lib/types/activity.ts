// SDS activity_logs: one row per member and date (UC-16).
export type ActivityLog = {
  date: string // ISO date
  steps: number
  activeMinutes: number
  distanceKm: number
}

export type WorkoutSummary = {
  id: string
  name: string
  date: string
  minutes: number
  image: string
}

export type ActivityPageData = {
  today: string
  stepGoal: number
  /** Up to 60 days, oldest first. Days without a log are simply missing. */
  logs: ActivityLog[]
  recentWorkouts: WorkoutSummary[]
}
