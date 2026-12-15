import { USE_MOCKS, apiGet, apiSend, fromMock } from "@/lib/api/http"
import { mockFor, type PreviewState } from "@/lib/api/preview"
import * as mock from "@/lib/mock/my-coach"
import type { CheckIn, CheckInInput, CoachPageData } from "@/lib/types/coach"

/** Coach, check-ins, week summary and messages. API_CONTRACTS section 5 only outlines these, so one call for now. */
export function getCoachPage(state?: PreviewState): Promise<CoachPageData> {
  return USE_MOCKS ? mockFor(state, mock.coachPage, { empty: mock.coachPageEmpty }) : apiGet("/check-ins")
}

/** The server sets the id and the time (UC-20). */
export function submitCheckIn(input: CheckInInput): Promise<CheckIn> {
  return USE_MOCKS
    ? fromMock({
        ...input,
        id: crypto.randomUUID(),
        submittedAt: `${mock.coachPage.today}T20:45:00Z`,
        coachReply: null,
        repliedAt: null,
      })
    : apiSend("/check-ins", "POST", input)
}
