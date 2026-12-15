import type { Metadata } from "next"

import { DashboardView } from "@/components/features/dashboard/dashboard-view"
import { getDashboard } from "@/lib/api/dashboard"
import { getPreviewState } from "@/lib/api/preview"

export const metadata: Metadata = { title: "Dashboard · FitSync" }

// Designs: Member-Dashboard, -Empty (?state=empty), -States (?state=overdue).
export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const data = await getDashboard(await getPreviewState(searchParams))
  return <DashboardView data={data} />
}
