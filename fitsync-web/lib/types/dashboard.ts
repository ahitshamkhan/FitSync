import type { ActivityLog } from "@/lib/types/activity"
import type { FoodEntry, NutritionPageData } from "@/lib/types/nutrition"
import type { SleepLog } from "@/lib/types/sleep"
import type { DailyTargets } from "@/lib/types/user"

/** Everything the Member dashboard needs in one request (UC-06). */
export type DashboardData = {
  today: string
  /** "Good evening, Ali": the server knows the member's local time. */
  greeting: string
  isNewMember: boolean
  targets: DailyTargets & { activeMinutes: number }
  plan: { name: string; minutes: number; coachName: string } | null
  coachName: string | null
  streakDays: number
  week: { done: number; planned: number }
  checkIn: { status: "due" | "sent"; day: string }
  /** The last 7 days, oldest first; days without a log are missing. */
  activity: ActivityLog[]
  entries: FoodEntry[]
  glasses: number
  previousCalories: NutritionPageData["previousDays"]
  /** The last 14 nights, oldest first; nights without a log are missing. */
  sleep: SleepLog[]
  upcoming: { id: string; name: string; date: string; minutes: number; image: string }[]
  membership: {
    plan: string
    feePkr: number
    month: string
    status: "paid" | "due" | "overdue"
    nextDue: string
  }
}
