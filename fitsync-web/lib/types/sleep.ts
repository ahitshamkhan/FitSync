// SDS sleep_logs: one row per member and night (UC-15).
export type SleepLog = {
  nightDate: string // ISO date the night started on
  bedtime: string // "22:58"
  wakeTime: string // "05:58"
  quality: number // 1–5
}

export type SleepPageData = {
  today: string
  firstName: string
  /** Oldest first. Nights without a log are missing. */
  logs: SleepLog[]
  tip: string
}
