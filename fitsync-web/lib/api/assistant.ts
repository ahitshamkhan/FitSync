import { USE_MOCKS, apiGet, apiSend } from "@/lib/api/http"
import { mockFor, type PreviewState } from "@/lib/api/preview"
import * as mock from "@/lib/mock/assistant"
import type { AssistantPageData, AssistantReply } from "@/lib/types/assistant"

export function getAssistant(state?: PreviewState): Promise<AssistantPageData> {
  return USE_MOCKS
    ? mockFor(state, mock.assistantPage, { limit: mock.assistantPageLimit })
    : apiGet("/ai/conversations")
}

/** Sends one question. The AI key and the daily limit live on the server (SEC-10, BR-08). */
export async function askAssistant(
  conversationId: string,
  content: string,
  messagesLeft: number
): Promise<AssistantReply> {
  if (!USE_MOCKS) return apiSend(`/ai/conversations/${conversationId}/messages`, "POST", { content })

  await new Promise((resolve) => setTimeout(resolve, 900)) // long enough to see "Thinking…"
  return {
    message: { id: crypto.randomUUID(), ...mock.replyTo(content) },
    messagesLeft: Math.max(0, messagesLeft - 1),
  }
}
