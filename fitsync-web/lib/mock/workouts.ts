import { coach } from "@/lib/mock/coach"
import type {
  CompletedSession,
  EnrolledProgram,
  ProgramsData,
  ScheduleWeek,
  TodayWorkout,
  WorkoutPlanData,
} from "@/lib/types/workouts"

const SQUAT = "/images/squat.jpg"
const ROW = "/images/dumbbell-row.jpg"
const CURL = "/images/barbell-curl.png"
const SLED = "/images/sled-push.jpg"
const RUN = "/images/running.jpg"
const ROPES = "/images/battle-ropes.jpg"

const strengthBuilder: EnrolledProgram = {
  id: "strength-builder",
  name: "Strength Builder",
  image: SQUAT,
  weeks: 8,
  sessionsPerWeek: 4,
  currentWeek: 3,
  sessionsDone: 7,
  weekCompletion: [1, 0.8],
}

const today: TodayWorkout = {
  id: "upper-body-strength",
  name: "Upper Body Strength",
  focus: "Upper body",
  minutes: 55,
  calories: 520,
  progress: null,
  exercises: [
    { id: "barbell-bench-press", name: "Bench Press", muscle: "Chest", prescription: "4 x 6-8", image: SQUAT },
    { id: "bent-over-row", name: "Bent-over Row", muscle: "Back", prescription: "3 x 8-10", image: ROW },
    { id: "overhead-press", name: "Overhead Press", muscle: "Shoulders", prescription: "3 x 8-10", image: CURL },
    { id: "lat-pulldown", name: "Lat Pulldown", muscle: "Back", prescription: "3 x 10-12", image: SQUAT },
    {
      id: "incline-dumbbell-press",
      name: "Incline Dumbbell Press",
      muscle: "Chest",
      prescription: "3 x 10-12",
      image: ROW,
    },
    { id: "biceps-curl", name: "Biceps Curl", muscle: "Arms", prescription: "3 x 12", image: CURL },
  ],
}

const upper = { name: "Upper Body Strength", exercises: 6, minutes: 55 }
const legs = { name: "Leg Day", exercises: 6, minutes: 50 }
const core = { name: "Core & Mobility", exercises: 5, minutes: 30 }
const full = { name: "Full Body Conditioning", exercises: 6, minutes: 40 }

const thisWeek: ScheduleWeek = {
  week: 3,
  days: [
    { date: "2026-12-14", workout: upper, status: "today" },
    { date: "2026-12-15", workout: legs, status: "upcoming" },
    { date: "2026-12-16", workout: null, status: "rest" },
    { date: "2026-12-17", workout: core, status: "upcoming" },
    { date: "2026-12-18", workout: null, status: "rest" },
    { date: "2026-12-19", workout: full, status: "upcoming" },
    { date: "2026-12-20", workout: null, status: "rest" },
  ],
}

const lastWeek: ScheduleWeek = {
  week: 2,
  days: [
    { date: "2026-12-07", workout: null, status: "rest" },
    { date: "2026-12-08", workout: upper, status: "done" },
    { date: "2026-12-09", workout: null, status: "rest" },
    { date: "2026-12-10", workout: core, status: "done" },
    { date: "2026-12-11", workout: null, status: "rest" },
    { date: "2026-12-12", workout: legs, status: "done" },
    { date: "2026-12-13", workout: full, status: "missed" },
  ],
}

// UC-07 lists the last 10 completed sessions; the card starts with three.
const recentSessions: CompletedSession[] = [
  { id: "s-10", name: "Leg Day", date: "2026-12-12", minutes: 52, calories: 480, image: SLED },
  { id: "s-09", name: "Core & Mobility", date: "2026-12-10", minutes: 31, calories: 210, image: RUN },
  { id: "s-08", name: "Upper Body Strength", date: "2026-12-08", minutes: 46, calories: 410, image: SQUAT },
  { id: "s-07", name: "Full Body Conditioning", date: "2026-12-05", minutes: 41, calories: 430, image: ROPES },
  { id: "s-06", name: "Core & Mobility", date: "2026-12-04", minutes: 33, calories: 220, image: RUN },
  { id: "s-05", name: "Leg Day", date: "2026-12-03", minutes: 54, calories: 490, image: SLED },
  { id: "s-04", name: "Upper Body Strength", date: "2026-12-01", minutes: 55, calories: 500, image: SQUAT },
  { id: "s-03", name: "Full Body Conditioning", date: "2026-11-28", minutes: 42, calories: 440, image: ROPES },
  { id: "s-02", name: "Core & Mobility", date: "2026-11-26", minutes: 30, calories: 205, image: RUN },
  { id: "s-01", name: "Leg Day", date: "2026-11-24", minutes: 50, calories: 470, image: SLED },
]

export const workoutPlan: WorkoutPlanData = {
  firstName: "Ali",
  program: strengthBuilder,
  today,
  monthStats: { workouts: 7, minutes: 332, streakDays: 12 },
  thisWeek,
  lastWeek,
  volume: [
    {
      id: "7d",
      label: "Last 7 days",
      totalKg: 27749,
      changePct: 12,
      versus: "previous 7 days",
      bars: [
        { label: "Tue", kg: 9120 },
        { label: "Wed", kg: 0 },
        { label: "Thu", kg: 7465 },
        { label: "Fri", kg: 0 },
        { label: "Sat", kg: 11164 },
        { label: "Sun", kg: 0 },
        { label: "Mon", kg: null },
      ],
    },
    {
      id: "4w",
      label: "Last 4 weeks",
      totalKg: 94810,
      changePct: 8,
      versus: "previous 4 weeks",
      bars: [
        { label: "22 Nov", kg: 19980 },
        { label: "29 Nov", kg: 22305 },
        { label: "6 Dec", kg: 24776 },
        { label: "13 Dec", kg: 27749 },
      ],
    },
  ],
  recentSessions,
  coachNotes: {
    coach: { name: coach.name, photoUrl: coach.photoUrl },
    notes: [
      {
        id: "n-3",
        workout: "Core & Mobility",
        note: "Keep your lower back flat on every rep.",
        date: "2026-12-17",
        status: "upcoming",
      },
      {
        id: "n-2",
        workout: "Full Body Conditioning",
        note: "Keep rest under 60 seconds between rounds.",
        date: "2026-12-13",
        status: "missed",
      },
      {
        id: "n-1",
        workout: "Upper Body Strength",
        note: "Focus on slow negatives.",
        date: "2026-12-08",
        status: "done",
      },
    ],
  },
}

/** Member-Workouts-States: two exercises done, the third one running. */
export const workoutPlanStarted: WorkoutPlanData = {
  ...workoutPlan,
  today: { ...today, progress: ["done", "done", "partial", "todo", "todo", "todo"] },
}

export const workoutPlanNoCoach: WorkoutPlanData = { ...workoutPlan, coachNotes: null }

export const workoutPlanEmpty: WorkoutPlanData = {
  ...workoutPlan,
  program: null,
  today: null,
  monthStats: { workouts: 0, minutes: 0, streakDays: 0 },
  thisWeek: null,
  lastWeek: null,
  volume: [],
  recentSessions: [],
  coachNotes: null,
}

export const programsPage: ProgramsData = {
  current: strengthBuilder,
  thisWeek,
  programs: [
    {
      id: "fat-loss-starter",
      name: "Fat Loss Starter",
      description: "Short circuits and steady cardio to build the habit and burn more each week.",
      image: ROPES,
      difficulty: "Beginner",
      weeks: 6,
      sessionsPerWeek: 3,
      focus: "Fat loss",
    },
    {
      id: "muscle-builder-plus",
      name: "Muscle Builder Plus",
      description: "Higher volume and tighter rest for members ready to push size and strength.",
      image: ROW,
      difficulty: "Advanced",
      weeks: 12,
      sessionsPerWeek: 5,
      focus: "Hypertrophy",
    },
    {
      id: "conditioning-circuit",
      name: "Conditioning Circuit",
      description: "Intervals and sled work to lift your fitness without dropping strength days.",
      image: SLED,
      difficulty: "Intermediate",
      weeks: 4,
      sessionsPerWeek: 4,
      focus: "Endurance",
    },
    {
      id: "run-ready-5k",
      name: "Run Ready 5K",
      description: "Walk-run sessions that take you from your first jog to a steady 5 km.",
      image: RUN,
      difficulty: "Beginner",
      weeks: 6,
      sessionsPerWeek: 3,
      focus: "Running",
    },
    {
      id: "upper-body-focus",
      name: "Upper Body Focus",
      description: "Chest, back and arms on a simple split, with one full-body day for balance.",
      image: CURL,
      difficulty: "Intermediate",
      weeks: 6,
      sessionsPerWeek: 3,
      focus: "Upper body",
    },
    {
      id: "fresh-start",
      name: "Fresh Start",
      description: "Full-body basics that teach each movement before adding weight.",
      image: "/images/hydration.jpg",
      difficulty: "Beginner",
      weeks: 4,
      sessionsPerWeek: 3,
      focus: "Full body",
    },
  ],
}

export const programsPageEmpty: ProgramsData = { ...programsPage, current: null, thisWeek: null }
