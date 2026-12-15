import { activityPage } from "@/lib/mock/activity"
import { MOCK_TODAY } from "@/lib/mock/clock"
import { coach } from "@/lib/mock/coach"
import { nutritionPage, nutritionPageEmpty } from "@/lib/mock/nutrition"
import { sleepPage } from "@/lib/mock/sleep"
import { dailyTargets } from "@/lib/mock/user"
import type { DashboardData } from "@/lib/types/dashboard"

// Built from the other pages' mocks, so the numbers always agree.
export const dashboard: DashboardData = {
  today: MOCK_TODAY,
  greeting: "Good evening, Ali",
  isNewMember: false,
  targets: { ...dailyTargets, activeMinutes: 60 },
  plan: { name: "Upper Body Strength", minutes: 55, coachName: coach.name },
  coachName: coach.name,
  streakDays: 12,
  week: { done: 3, planned: 4 },
  checkIn: { status: "due", day: "Sun" },
  activity: activityPage.logs.slice(-6),
  entries: nutritionPage.entries,
  glasses: nutritionPage.glasses,
  previousCalories: nutritionPage.previousDays,
  sleep: sleepPage.logs.slice(-13),
  upcoming: [
    { id: "w-1", name: "Upper Body Strength", date: "2026-12-14", minutes: 55, image: "/images/squat.jpg" },
    { id: "w-2", name: "Leg Day", date: "2026-12-15", minutes: 50, image: "/images/sled-push.jpg" },
    { id: "w-3", name: "Core & Mobility", date: "2026-12-17", minutes: 30, image: "/images/running.jpg" },
    { id: "w-4", name: "Full Body Conditioning", date: "2026-12-19", minutes: 40, image: "/images/hydration.jpg" },
  ],
  membership: { plan: "Standard", feePkr: 3000, month: "December", status: "paid", nextDue: "2027-01-01" },
}

export const dashboardEmpty: DashboardData = {
  ...dashboard,
  greeting: "Welcome to FitSync, Ali",
  isNewMember: true,
  plan: null,
  streakDays: 0,
  week: { done: 0, planned: 4 },
  activity: [],
  entries: [],
  glasses: 0,
  previousCalories: nutritionPageEmpty.previousDays,
  sleep: [],
  upcoming: [],
}

export const dashboardOverdue: DashboardData = {
  ...dashboard,
  membership: { ...dashboard.membership, status: "overdue" },
}
