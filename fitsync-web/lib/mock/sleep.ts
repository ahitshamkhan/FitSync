import { MOCK_TODAY, daysAgo } from "@/lib/mock/clock"
import { currentUser } from "@/lib/mock/user"
import type { SleepLog, SleepPageData } from "@/lib/types/sleep"

// Nights of 7–13 Dec, exactly as in the Member-Sleep design.
const thisWeek: SleepLog[] = [
  { nightDate: "2026-12-07", bedtime: "22:45", wakeTime: "05:50", quality: 4 },
  { nightDate: "2026-12-08", bedtime: "23:40", wakeTime: "06:10", quality: 3 },
  { nightDate: "2026-12-09", bedtime: "22:30", wakeTime: "06:05", quality: 4 },
  { nightDate: "2026-12-10", bedtime: "23:50", wakeTime: "06:30", quality: 3 },
  { nightDate: "2026-12-11", bedtime: "23:15", wakeTime: "07:15", quality: 5 },
  { nightDate: "2026-12-12", bedtime: "22:50", wakeTime: "06:10", quality: 4 },
  { nightDate: "2026-12-13", bedtime: "22:58", wakeTime: "05:58", quality: 4 },
]

// The 23 nights before, most recent first: [bedtime, wake, quality]; null = not logged (Sun 6 Dec first).
const earlier: ([string, string, number] | null)[] = [
  null,
  ["00:10", "06:35", 3],
  ["23:55", "06:20", 4],
  ["23:40", "06:05", 3],
  ["23:50", "06:10", 4],
  ["23:30", "05:50", 3],
  ["23:45", "06:15", 4],
  ["23:20", "06:40", 4],
  ["22:50", "06:30", 4],
  ["23:45", "06:00", 3],
  ["23:10", "06:20", 4],
  ["22:55", "06:25", 4],
  ["00:05", "06:30", 3],
  ["23:00", "06:50", 5],
  ["23:35", "06:15", 3],
  ["22:40", "06:30", 4],
  null,
  ["23:15", "06:45", 4],
  ["22:50", "06:40", 4],
  ["23:05", "06:35", 4],
  ["23:10", "06:40", 4],
  ["22:45", "06:35", 5],
  ["23:00", "06:30", 4],
]

const earlierLogs = earlier.flatMap((n, i): SleepLog[] =>
  n ? [{ nightDate: daysAgo(i + 8), bedtime: n[0], wakeTime: n[1], quality: n[2] }] : []
)

export const sleepPage: SleepPageData = {
  today: MOCK_TODAY,
  firstName: currentUser.fullName.split(" ")[0],
  logs: [...earlierLogs.reverse(), ...thisWeek],
  tip: "Keep the same bedtime every day, even on weekends.",
}

export const sleepPageEmpty: SleepPageData = { ...sleepPage, logs: [] }
