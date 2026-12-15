import { MOCK_TODAY, daysAgo } from "@/lib/mock/clock"
import { dailyTargets } from "@/lib/mock/user"
import type { ActivityLog, ActivityPageData } from "@/lib/types/activity"

// This week, exactly as in the Member-Activity design (Fri 11 Dec was not logged).
const thisWeek: ActivityLog[] = [
  { date: "2026-12-08", steps: 10240, activeMinutes: 55, distanceKm: 7.3 },
  { date: "2026-12-09", steps: 10560, activeMinutes: 60, distanceKm: 7.5 },
  { date: "2026-12-10", steps: 11020, activeMinutes: 58, distanceKm: 7.9 },
  { date: "2026-12-12", steps: 8430, activeMinutes: 45, distanceKm: 6.0 },
  { date: "2026-12-13", steps: 5775, activeMinutes: 32, distanceKm: 4.4 },
  { date: "2026-12-14", steps: 6820, activeMinutes: 42, distanceKm: 4.9 },
]

// Steps for the 53 days before that, most recent first (null = not logged).
const earlier: (number | null)[] = [
  7600, 6000, 9800, 7400, 9200, 6900, 8100, 10150, 9300, 10480, 7800, null, 10900, 8600, 10050, 7200, 11300, 9100,
  10320, 6400, 8900, 10700, 7900, 8300, 9600, 7100, 8800, 6600, null, 9400, 10200, 7500, 8100, 6900, 9900, 7300, 8700,
  10100, 6200, 7700, 9000, 8400, null, 7000, 9500, 10600, 6800, 8200, 7600, 9100, 6500, 8000, 7400,
]

const earlierLogs = earlier.flatMap((steps, i): ActivityLog[] =>
  steps === null
    ? []
    : [
        {
          date: daysAgo(i + 7),
          steps,
          activeMinutes: Math.round(steps / 185),
          distanceKm: Math.round(steps * 0.0072) / 10,
        },
      ]
)

export const activityPage: ActivityPageData = {
  today: MOCK_TODAY,
  stepGoal: dailyTargets.steps,
  logs: [...earlierLogs.reverse(), ...thisWeek],
  recentWorkouts: [
    { id: "leg-day", name: "Leg Day", date: "2026-12-12", minutes: 52, image: "/images/sled-push.jpg" },
    { id: "core-mobility", name: "Core & Mobility", date: "2026-12-10", minutes: 31, image: "/images/running.jpg" },
    { id: "upper-body", name: "Upper Body Strength", date: "2026-12-08", minutes: 46, image: "/images/squat.jpg" },
  ],
}

export const activityPageEmpty: ActivityPageData = { ...activityPage, logs: [], recentWorkouts: [] }
