import { MOCK_TODAY } from "@/lib/mock/clock"
import { coach } from "@/lib/mock/coach"
import { currentUser, dailyTargets } from "@/lib/mock/user"
import type { CheckIn, CoachPageData, Message } from "@/lib/types/coach"

// [week start, weight, feeling, energy, note, coach's reply]. 16–22 Nov was not submitted.
const past: [string, number, number, number, string, string][] = [
  ["2026-11-30", 78.8, 4, 4, "Good week. Slept better.", "Nice work, Ali. Keep the same plan this week."],
  ["2026-11-23", 79.0, 3, 3, "Busy at university.", "Two solid sessions are fine in a busy week."],
  ["2026-11-09", 79.2, 4, 4, "Squats felt easier.", "Add 2.5 kg to your squats next time."],
  ["2026-11-02", 79.6, 3, 4, "Knee was a bit sore on Tuesday.", "Swap lunges for step-ups until it feels normal."],
  ["2026-10-26", 79.8, 4, 3, "", "Good start. Try to log your food every day."],
  ["2026-10-19", 80.1, 3, 3, "First full week with the new plan.", "Well done. Form first, weight later."],
]

const checkIns = past.map(([weekStart, weightKg, feeling, energy, note, coachReply], i): CheckIn => {
  const nextMonday = new Date(`${weekStart}T00:00:00Z`)
  nextMonday.setUTCDate(nextMonday.getUTCDate() + 7)
  const day = nextMonday.toISOString().slice(0, 10)
  return {
    id: `ci-${i + 1}`,
    weekStart,
    weightKg,
    feeling,
    energy,
    note,
    submittedAt: `${day}T08:30:00Z`,
    coachReply,
    repliedAt: `${day}T17:00:00Z`,
  }
})

const fromCoach = { senderId: coach.id, receiverId: currentUser.id }
const fromMember = { senderId: currentUser.id, receiverId: coach.id }

const messages: Message[] = [
  { id: "m-1", ...fromCoach, text: "How did the leg session feel on Saturday? Any knee pain on the lunges?", sentAt: "2026-12-13T18:40:00Z", readAt: "2026-12-13T19:00:00Z" },
  { id: "m-2", ...fromMember, text: "Felt strong! No knee pain. Squats were heavy though.", sentAt: "2026-12-13T19:05:00Z", readAt: "2026-12-13T19:10:00Z" },
  { id: "m-3", ...fromCoach, text: "Good. We'll keep the weight the same this week and add one set.", sentAt: "2026-12-13T19:12:00Z", readAt: "2026-12-13T19:20:00Z" },
  { id: "m-4", ...fromMember, text: "I missed Sunday's session because of a family dinner. Can I do it today?", sentAt: "2026-12-14T09:30:00Z", readAt: "2026-12-14T09:40:00Z" },
  { id: "m-5", ...fromCoach, text: "Yes, do Full Body Conditioning today and rest tomorrow.", sentAt: "2026-12-14T09:41:00Z", readAt: null },
  { id: "m-6", ...fromCoach, text: "And send your check-in when you can.", sentAt: "2026-12-14T09:42:00Z", readAt: null },
]

export const coachPage: CoachPageData = {
  today: MOCK_TODAY,
  memberId: currentUser.id,
  coach: {
    id: coach.id,
    fullName: "Coach Usman Ali",
    specialization: "Strength & conditioning",
    photoUrl: coach.photoUrl,
    since: "2026-10-03",
  },
  weekStart: "2026-12-07",
  latestWeightKg: 78.4,
  checkIns,
  summary: {
    workouts: { done: 3, planned: 4 },
    volumeKg: 27749,
    avgCalories: 2050,
    calorieTarget: dailyTargets.calories,
    avgProteinG: 118,
    avgWaterGlasses: 6.4,
    waterTarget: dailyTargets.waterGlasses,
    avgSleepMinutes: 430,
    avgSteps: 9205,
    stepDaysLogged: 5,
    weightChange: { kg: -0.4, since: "2026-12-01" },
  },
  messages,
}

export const coachPageEmpty: CoachPageData = { ...coachPage, coach: null, checkIns: [], messages: [] }
