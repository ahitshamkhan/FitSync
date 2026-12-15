import type { Difficulty } from "@/lib/types/exercises"

// SDS: programs, program_days, program_enrollments, assigned_workouts,
// workout_sessions, session_sets, planned_exercises (UC-07, UC-08).

export type SessionProgress = "done" | "partial" | "todo"

export type TodayExercise = {
  id: string
  name: string
  muscle: string
  /** "4 x 6-8" */
  prescription: string
  image: string
}

export type TodayWorkout = {
  id: string
  name: string
  /** Start of the name, shown in orange in the hero. */
  focus: string
  exercises: TodayExercise[]
  minutes: number
  calories: number
  /** One entry per exercise while a session is running; null before it starts. */
  progress: SessionProgress[] | null
}

export type DayStatus = "today" | "upcoming" | "done" | "missed" | "rest"

export type ScheduleDay = {
  date: string
  /** null = rest day */
  workout: { name: string; exercises: number; minutes: number } | null
  status: DayStatus
}

export type ScheduleWeek = { week: number; days: ScheduleDay[] }

export type VolumePeriod = {
  id: "7d" | "4w"
  label: string
  totalKg: number
  changePct: number
  /** What changePct compares with, e.g. "previous 7 days". */
  versus: string
  /** kg is null for today when nothing has been trained yet. */
  bars: { label: string; kg: number | null }[]
}

export type CompletedSession = {
  id: string
  name: string
  date: string
  minutes: number
  calories: number
  image: string
}

export type CoachNotes = {
  coach: { name: string; photoUrl: string | null }
  notes: { id: string; workout: string; note: string; date: string; status: DayStatus }[]
}

export type EnrolledProgram = {
  id: string
  name: string
  image: string
  weeks: number
  sessionsPerWeek: number
  currentWeek: number
  sessionsDone: number
  /** Share of the planned sessions done in each week so far, 0–1. */
  weekCompletion: number[]
}

export type WorkoutPlanData = {
  firstName: string
  program: EnrolledProgram | null
  today: TodayWorkout | null
  monthStats: { workouts: number; minutes: number; streakDays: number }
  thisWeek: ScheduleWeek | null
  lastWeek: ScheduleWeek | null
  volume: VolumePeriod[]
  recentSessions: CompletedSession[]
  coachNotes: CoachNotes | null
}

export type Program = {
  id: string
  name: string
  description: string
  image: string
  difficulty: Difficulty
  weeks: number
  sessionsPerWeek: number
  focus: string
}

export type ProgramsData = {
  current: EnrolledProgram | null
  thisWeek: ScheduleWeek | null
  programs: Program[]
}
