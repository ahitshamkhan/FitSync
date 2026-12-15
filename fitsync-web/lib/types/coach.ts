// SDS: coach_assignments, check_ins, messages (UC-20, UC-25).

export type Coach = {
  id: string
  fullName: string
  specialization: string
  photoUrl: string | null
  /** ISO date the coach was assigned to this member. */
  since: string
}

/** One per member and week (BR-04). */
export type CheckIn = {
  id: string
  weekStart: string // ISO date, a Monday
  weightKg: number
  feeling: number // 1–5
  energy: number // 1–5
  note: string
  submittedAt: string // ISO datetime
  coachReply: string | null
  repliedAt: string | null
}

export type CheckInInput = Pick<CheckIn, "weekStart" | "weightKg" | "feeling" | "energy" | "note">

export type Message = {
  id: string
  senderId: string
  receiverId: string
  text: string
  sentAt: string // ISO datetime
  readAt: string | null
}

/** Worked out by the server from the member's logs for the check-in week. */
export type WeekSummary = {
  workouts: { done: number; planned: number }
  volumeKg: number
  avgCalories: number
  calorieTarget: number
  avgProteinG: number
  avgWaterGlasses: number
  waterTarget: number
  avgSleepMinutes: number
  avgSteps: number
  stepDaysLogged: number
  weightChange: { kg: number; since: string } | null
}

export type CoachPageData = {
  today: string
  memberId: string
  /** null = no coach assigned yet. */
  coach: Coach | null
  /** Monday of the week the open check-in is about. */
  weekStart: string
  latestWeightKg: number | null
  /** Newest first. Weeks without a check-in are missing. */
  checkIns: CheckIn[]
  summary: WeekSummary | null
  /** Oldest first. */
  messages: Message[]
}
