import { USE_MOCKS, apiGet } from "@/lib/api/http"
import { mockFor, type PreviewState } from "@/lib/api/preview"
import { getCurrentUser } from "@/lib/api/user"
import * as mock from "@/lib/mock/progress"
import { todayInKarachi } from "@/lib/today"
import type { BodyMeasurement, Goal, ProgressPageData, ProgressPhoto } from "@/lib/types/progress"

export async function getProgress(state?: PreviewState): Promise<ProgressPageData> {
  if (USE_MOCKS) return mockFor(state, mock.progressPage, { empty: mock.progressPageEmpty })

  const [user, measurements, goals, photos] = await Promise.all([
    getCurrentUser(),
    apiGet<BodyMeasurement[]>("/body-measurements"),
    apiGet<Goal[]>("/goals"),
    apiGet<ProgressPhoto[]>("/progress-photos"),
  ])
  // Personal bests have no endpoint in API_CONTRACTS.md yet.
  return { today: todayInKarachi(), heightCm: user.heightCm, measurements, goals, photos, personalBests: [] }
}
