import { USE_MOCKS, apiGet } from "@/lib/api/http"
import { mockFor, type PreviewState } from "@/lib/api/preview"
import * as mock from "@/lib/mock/dashboard"
import type { DashboardData } from "@/lib/types/dashboard"

export function getDashboard(state?: PreviewState): Promise<DashboardData> {
  return USE_MOCKS
    ? mockFor(state, mock.dashboard, { empty: mock.dashboardEmpty, overdue: mock.dashboardOverdue })
    : apiGet("/dashboard")
}
