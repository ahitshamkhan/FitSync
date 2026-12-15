import { USE_MOCKS, apiGet, apiSend, fromMock } from "@/lib/api/http"
import { mockFor, type PreviewState } from "@/lib/api/preview"
import * as mock from "@/lib/mock/activity"
import type { ActivityLog, ActivityPageData } from "@/lib/types/activity"

export function getActivity(state?: PreviewState): Promise<ActivityPageData> {
  return USE_MOCKS ? mockFor(state, mock.activityPage, { empty: mock.activityPageEmpty }) : apiGet("/activity?days=60")
}

/** Creates the log for a date, or replaces it (one row per date, UC-16). */
export function saveActivityLog(log: ActivityLog): Promise<ActivityLog> {
  return USE_MOCKS ? fromMock(log) : apiSend(`/activity/${log.date}`, "PUT", log)
}
