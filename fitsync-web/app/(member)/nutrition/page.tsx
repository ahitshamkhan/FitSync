import type { Metadata } from "next"

import { NutritionView } from "@/components/features/nutrition/nutrition-view"
import { getNutrition } from "@/lib/api/nutrition"
import { getPreviewState } from "@/lib/api/preview"

export const metadata: Metadata = { title: "Nutrition · FitSync" }

// No design file: built from SRS UC-12 and UC-13 in the style of the other pages.
// ?state=empty (nothing logged), ?state=over (above the calorie target).
export default async function NutritionPage({ searchParams }: PageProps<"/nutrition">) {
  const data = await getNutrition(await getPreviewState(searchParams))
  return <NutritionView data={data} />
}
