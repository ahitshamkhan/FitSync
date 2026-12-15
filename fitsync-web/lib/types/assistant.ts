// SDS: ai_conversations, ai_messages (UC-26).

export type AiMessage = {
  id: string
  role: "User" | "Assistant"
  /** Plain text. Lines starting with "- " are a list and **text** is bold. */
  content: string
  /** Questions the member may want to ask next (assistant messages only). */
  followUps?: string[]
}

export type AiConversation = {
  id: string
  title: string
  updatedAt: string // ISO date
  messages: AiMessage[]
}

export type AssistantReply = { message: AiMessage; messagesLeft: number }

export type AssistantPageData = {
  today: string
  /** Greeting card, from today's logs. */
  greeting: { title: string; glasses: number; targetGlasses: number; calories: number; nextWorkout: string | null }
  suggestions: string[]
  /** Newest first. */
  conversations: AiConversation[]
  /** Daily limit (BR-08). */
  dailyLimit: number
  messagesLeft: number
}
