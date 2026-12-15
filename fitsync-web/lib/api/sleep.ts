import { USE_MOCKS, apiGet, apiSend, fromMock } from "@/lib/api/http"
import { mockFor, type PreviewState } from "@/lib/api/preview"
import * as mock from "@/lib/mock/sleep"
import type { SleepLog, SleepPageData } from "@/lib/types/sleep"

export function getSleep(state?: PreviewState): Promise<SleepPageData> {
  return USE_MOCKS ? mockFor(state, mock.sleepPage, { empty: mock.sleepPageEmpty }) : apiGet("/sleep?days=30")
}

/** Creates the log for a night, or replaces it (one row per night, UC-15). */
export function saveSleepLog(log: SleepLog): Promise<SleepLog> {
  return USE_MOCKS ? fromMock(log) : apiSend(`/sleep/${log.nightDate}`, "PUT", log)
}
