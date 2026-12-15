import { USE_MOCKS, apiGet, apiSend, fromMock } from "@/lib/api/http"
import { mockFor, type PreviewState } from "@/lib/api/preview"
import * as mock from "@/lib/mock/workouts"
import type { EnrolledProgram, Program, ProgramsData, WorkoutPlanData } from "@/lib/types/workouts"

export function getWorkoutPlan(state?: PreviewState): Promise<WorkoutPlanData> {
  return USE_MOCKS
    ? mockFor(state, mock.workoutPlan, {
        empty: mock.workoutPlanEmpty,
        started: mock.workoutPlanStarted,
        "no-coach": mock.workoutPlanNoCoach,
      })
    : apiGet("/workouts/plan")
}

export function getPrograms(state?: PreviewState): Promise<ProgramsData> {
  return USE_MOCKS ? mockFor(state, mock.programsPage, { empty: mock.programsPageEmpty }) : apiGet("/programs")
}

/** Starts today's session (UC-08). */
export function startSession(workoutId: string): Promise<{ sessionId: string }> {
  return USE_MOCKS ? fromMock({ sessionId: workoutId }) : apiSend("/sessions", "POST", { workoutId })
}

/** Enrolls the member; an earlier enrollment ends but its sessions stay (UC-07 3.a). */
export function enrollInProgram(program: Program): Promise<EnrolledProgram> {
  const { id, name, image, weeks, sessionsPerWeek } = program
  return USE_MOCKS
    ? fromMock({ id, name, image, weeks, sessionsPerWeek, currentWeek: 1, sessionsDone: 0, weekCompletion: [] })
    : apiSend("/programs/enrollments", "POST", { programId: id })
}
