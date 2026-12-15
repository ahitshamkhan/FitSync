// SDS catalogue tables: exercises, exercise_alternatives (UC-09 to UC-11).

export type Difficulty = "Beginner" | "Intermediate" | "Advanced"

export type ExerciseSummary = {
  id: string
  name: string
  image: string
  /** CSS object-position for the photo, e.g. "center 30%". */
  imagePosition?: string
  primaryMuscle: string
  secondaryMuscles: string[]
  equipment: string
  difficulty: Difficulty
}

export type RecommendedSets = {
  goal: "Strength" | "Muscle gain" | "Endurance" | "Fat loss"
  sets: string
  rest: string
}

export type ExerciseDetail = ExerciseSummary & {
  description: string
  videoUrl: string | null
  formSteps: string[]
  commonMistakes: string[]
  recommendedSets: RecommendedSets[]
  alternatives: ExerciseSummary[]
  /** The member's best set so far; null when they never logged this exercise. */
  best: { text: string; date: string } | null
}

export type ExerciseLibraryData = {
  exercises: ExerciseSummary[]
  /** Already in today's workout, so "add" can say so (UC-11). */
  todayExerciseIds: string[]
}
