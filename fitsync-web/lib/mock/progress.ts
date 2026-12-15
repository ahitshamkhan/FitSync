import { MOCK_TODAY } from "@/lib/mock/clock"
import { currentUser } from "@/lib/mock/user"
import type { BodyMeasurement, ProgressPageData } from "@/lib/types/progress"

// [date, weight, body fat, waist, chest, hips, arms, thighs], as in the Member-Progress designs.
type Cm = number | null
const rows: [string, number, Cm, Cm, Cm, Cm, Cm, Cm][] = [
  ["2026-09-01", 82.0, 20, 88, 102, 100, 35, 58],
  ["2026-09-15", 81.4, 20, 88, 102, 100, 35, 58],
  ["2026-10-01", 80.9, null, 87, null, null, null, null],
  ["2026-10-15", 80.1, 19, 86.5, 101.5, 99, 35, 57.5],
  ["2026-11-01", 79.6, null, 86, null, null, null, null],
  ["2026-11-15", 79.2, 19, 85, 101.5, 98.5, 35.5, 57.5],
  ["2026-12-01", 78.8, null, 84.5, null, null, null, null],
  [MOCK_TODAY, 78.4, 18, 84, 101, 98, 35.5, 57],
]

const measurements = rows.map(
  ([date, weightKg, bodyFatPct, waistCm, chestCm, hipsCm, armsCm, thighsCm], i): BodyMeasurement => ({
    id: `bm-${i + 1}`,
    date,
    weightKg,
    bodyFatPct,
    waistCm,
    chestCm,
    hipsCm,
    armsCm,
    thighsCm,
  })
)

export const progressPage: ProgressPageData = {
  today: MOCK_TODAY,
  heightCm: currentUser.heightCm,
  measurements,
  goals: [
    { id: "g-1", type: "TargetWeight", targetValue: 75, startValue: 82, currentValue: 78.4, previousValue: null, targetDate: "2027-01-31", achievedAt: null, status: "Active" },
    { id: "g-2", type: "WeeklyWorkouts", targetValue: 4, startValue: null, currentValue: 0, previousValue: 3, targetDate: "2027-02-28", achievedAt: null, status: "Active" },
    { id: "g-3", type: "DailySteps", targetValue: 10000, startValue: null, currentValue: 10000, previousValue: null, targetDate: null, achievedAt: "2026-12-02", status: "Achieved" },
    { id: "g-4", type: "SleepHours", targetValue: 7, startValue: null, currentValue: 7.2, previousValue: null, targetDate: null, achievedAt: "2026-11-20", status: "Achieved" },
    { id: "g-5", type: "TargetWeight", targetValue: 79, startValue: 82, currentValue: 79.6, previousValue: null, targetDate: "2026-11-01", achievedAt: null, status: "NotAchieved" },
  ],
  photos: [
    { id: "p-1", date: "2026-09-21", pose: "Front", fileUrl: null },
    { id: "p-2", date: MOCK_TODAY, pose: "Front", fileUrl: null },
  ],
  personalBests: [
    { id: "pb-1", kind: "lift", name: "Bench Press", value: "45 kg × 8", detail: "3 Dec" },
    { id: "pb-2", kind: "lift", name: "Back Squat", value: "70 kg × 6", detail: "12 Dec" },
    { id: "pb-3", kind: "lift", name: "Deadlift", value: "90 kg × 5", detail: "10 Dec" },
    { id: "pb-4", kind: "time", name: "Longest session", value: "52 min", detail: "Leg Day · 12 Dec" },
    { id: "pb-5", kind: "steps", name: "Most steps in a day", value: "11,020", detail: "10 Dec" },
  ],
}

export const progressPageEmpty: ProgressPageData = {
  ...progressPage,
  measurements: [],
  goals: [],
  photos: [],
  personalBests: [],
}
