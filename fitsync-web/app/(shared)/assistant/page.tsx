import type { Metadata } from "next"

import { AssistantView } from "@/components/features/assistant/assistant-view"
import { getAssistant } from "@/lib/api/assistant"
import { getPreviewState } from "@/lib/api/preview"

export const metadata: Metadata = { title: "AI assistant · FitSync" }

// Designs: Member-Assistant; ?state=limit shows the daily limit used up.
export default async function AssistantPage({ searchParams }: PageProps<"/assistant">) {
  const data = await getAssistant(await getPreviewState(searchParams))
  return <AssistantView data={data} />
}
