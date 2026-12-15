"use client"

import { useEffect, useRef, useState } from "react"
import { CircleAlert, Info, Lock, Plus, Send, Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { IconButton } from "@/components/ui/icon-button"
import { Textarea } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { askAssistant } from "@/lib/api/assistant"
import { daysBetween, formatDayMonth, formatNumber } from "@/lib/format"
import type { AiConversation, AiMessage, AssistantPageData } from "@/lib/types/assistant"
import { MessageText } from "./message-text"

const MAX_LENGTH = 500

export function AssistantView({ data }: { data: AssistantPageData }) {
  const [conversations, setConversations] = useState(data.conversations)
  /** null = a new chat that has no messages yet. */
  const [openId, setOpenId] = useState<string | null>(null)
  const [thinkingId, setThinkingId] = useState<string | null>(null)
  const [messagesLeft, setMessagesLeft] = useState(data.messagesLeft)
  const [draft, setDraft] = useState("")

  const open = conversations.find((c) => c.id === openId)
  const messages = open?.messages ?? []
  const canSend = messagesLeft > 0 && thinkingId === null

  function addMessage(id: string, message: AiMessage) {
    setConversations((all) => all.map((c) => (c.id === id ? { ...c, messages: [...c.messages, message] } : c)))
  }

  async function ask(text: string) {
    const question = text.trim()
    if (!question || !canSend) return

    const message: AiMessage = { id: crypto.randomUUID(), role: "User", content: question }
    const id = openId ?? crypto.randomUUID()
    if (openId === null) {
      setConversations((all) => [{ id, title: question, updatedAt: data.today, messages: [message] }, ...all])
      setOpenId(id)
    } else {
      addMessage(id, message)
    }
    setDraft("")
    setThinkingId(id)
    try {
      const reply = await askAssistant(id, question, messagesLeft)
      addMessage(id, reply.message)
      setMessagesLeft(reply.messagesLeft)
    } catch {
      toast("The assistant couldn't answer. Please try again.", "error")
    } finally {
      setThinkingId(null)
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <Conversations
          conversations={conversations}
          openId={openId}
          today={data.today}
          onOpen={setOpenId}
          onNew={() => setOpenId(null)}
        />

        <Card asChild className="order-first flex h-[calc(100dvh-112px)] max-h-[820px] min-h-[520px] flex-col p-4 sm:p-6 lg:order-none">
          <section aria-label="AI assistant chat">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
              <div>
                <h1 className="font-heading text-[32px] leading-none font-bold uppercase">AI assistant</h1>
                <p className="mt-1.5 text-meta text-muted-foreground">Answers from your own logs of the last 30 days</p>
              </div>
              <Badge variant={messagesLeft === 0 ? "danger" : messagesLeft <= 3 ? "warning" : "neutral"} className="h-8 px-3.5 text-meta">
                <Sparkles aria-hidden="true" />
                {messagesLeft} of {data.dailyLimit} messages left today
              </Badge>
            </div>

            <MessageList messages={messages} thinking={thinkingId !== null && thinkingId === openId} onAsk={ask} canAsk={canSend}>
              <Welcome greeting={data.greeting} suggestions={data.suggestions} onAsk={ask} canAsk={canSend} />
            </MessageList>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                ask(draft)
              }}
              className="border-t border-border pt-3.5"
            >
              {messagesLeft === 0 && (
                <p
                  role="alert"
                  className="mb-2.5 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/8 px-3.5 py-3 text-sm text-destructive-text"
                >
                  <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
                  You have used today&apos;s AI messages. The limit resets at midnight.
                </p>
              )}
              <div className="flex items-end gap-2.5">
                <label htmlFor="ask-assistant" className="sr-only">
                  Ask the assistant
                </label>
                <Textarea
                  id="ask-assistant"
                  rows={1}
                  maxLength={MAX_LENGTH}
                  placeholder="Ask about your training, food or sleep…"
                  disabled={messagesLeft === 0}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    // isComposing: Enter that only confirms an input-method suggestion must not send.
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault()
                      ask(draft)
                    }
                  }}
                  className="field-sizing-content max-h-40 min-h-12 flex-1 resize-none rounded-3xl px-[18px]"
                />
                <IconButton
                  type="submit"
                  label="Send"
                  disabled={!canSend || draft.trim() === ""}
                  className="size-12 rounded-full border-0 bg-primary text-primary-foreground hover:not-disabled:bg-primary-hover disabled:bg-border"
                >
                  <Send aria-hidden="true" />
                </IconButton>
              </div>
              <div className="mt-1.5 flex justify-between gap-3 px-2 text-xs text-subtle-foreground">
                <span>Enter to send · Shift + Enter for a new line</span>
                <span className="shrink-0">
                  {draft.length} / {MAX_LENGTH}
                </span>
              </div>
            </form>
          </section>
        </Card>
      </div>

      <p className="mt-2 flex items-center gap-2 text-meta text-subtle-foreground">
        <Info aria-hidden="true" className="size-4 shrink-0" />
        FitSync gives general fitness guidance, not medical advice. Consult a doctor before starting a new exercise or diet
        program.
      </p>
    </>
  )
}

function Conversations({
  conversations,
  openId,
  today,
  onOpen,
  onNew,
}: {
  conversations: AiConversation[]
  openId: string | null
  today: string
  onOpen: (id: string) => void
  onNew: () => void
}) {
  const when = (date: string) => {
    const days = daysBetween(date, today)
    return days === 0 ? "Today" : days === 1 ? "Yesterday" : formatDayMonth(date)
  }
  return (
    <Card asChild className="flex flex-col p-[18px]">
      <aside aria-label="Conversations">
        <h2 className="mb-3.5 font-heading text-lg leading-tight font-bold uppercase">Conversations</h2>
        <Button variant="outline" onClick={onNew} className="w-full border-primary bg-primary/8">
          <Plus aria-hidden="true" />
          New chat
        </Button>
        <ul className="mt-3.5 mb-4 flex flex-col gap-0.5">
          {conversations.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                aria-current={c.id === openId || undefined}
                onClick={() => onOpen(c.id)}
                className={cn(
                  "w-full rounded-xl px-3 py-2.5 text-left transition-colors",
                  c.id === openId ? "bg-primary/12" : "hover:bg-accent"
                )}
              >
                <span className="block truncate text-sm font-semibold">{c.title}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{when(c.updatedAt)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-auto flex gap-2 text-xs text-subtle-foreground">
          <Lock aria-hidden="true" className="size-3.5 shrink-0" />
          Answers use only your own logs from the last 30 days.
        </p>
      </aside>
    </Card>
  )
}

/** The scrolling middle part: the messages, or `children` while the chat is still empty. */
function MessageList({
  messages,
  thinking,
  onAsk,
  canAsk,
  children,
}: {
  messages: AiMessage[]
  thinking: boolean
  onAsk: (text: string) => void
  canAsk: boolean
  children: React.ReactNode
}) {
  const boxRef = useRef<HTMLDivElement>(null)
  // Keep the newest message in view (only this box scrolls, not the page).
  useEffect(() => {
    const box = boxRef.current
    if (box && messages.length > 0) box.scrollTop = box.scrollHeight
  }, [messages.length, thinking])

  return (
    <div ref={boxRef} className="min-h-0 flex-1 overflow-y-auto px-1 py-[18px]">
      {messages.length === 0 ? (
        children
      ) : (
        <ol role="log" aria-label="Messages" className="flex flex-col gap-[18px]">
          {messages.map((m, i) =>
            m.role === "User" ? (
              <li key={m.id} className="flex justify-end">
                <p className="max-w-[85%] rounded-[18px] rounded-br-md border border-primary/30 bg-primary/16 px-4 py-3 text-lead break-words whitespace-pre-line sm:max-w-[70%]">
                  <span className="sr-only">You: </span>
                  {m.content}
                </p>
              </li>
            ) : (
              <li key={m.id} className="flex max-w-full items-start gap-3 sm:max-w-[84%]">
                <AssistantIcon />
                <div className="min-w-0">
                  <div className="rounded-[18px] rounded-tl-md border border-border bg-muted px-[18px] py-3.5 text-lead text-soft-foreground">
                    <span className="sr-only">Assistant: </span>
                    <MessageText content={m.content} />
                  </div>
                  <p className="mt-2.5 flex items-center gap-1.5 text-xs text-subtle-foreground">
                    <Info aria-hidden="true" className="size-3.5 shrink-0" />
                    This is general guidance, not medical advice.
                  </p>
                  {i === messages.length - 1 && m.followUps && (
                    <Suggestions items={m.followUps} onAsk={onAsk} disabled={!canAsk} className="mt-3" />
                  )}
                </div>
              </li>
            )
          )}
          {thinking && (
            <li className="flex items-center gap-3">
              <AssistantIcon />
              <span
                role="status"
                className="animate-pulse rounded-[18px] rounded-tl-md border border-border bg-muted px-4 py-3 text-sm text-muted-foreground motion-reduce:animate-none"
              >
                Thinking…
              </span>
            </li>
          )}
        </ol>
      )}
    </div>
  )
}

function AssistantIcon() {
  return (
    <span
      aria-hidden="true"
      className="flex size-[34px] shrink-0 items-center justify-center rounded-full border border-primary/35 bg-primary/14 text-primary"
    >
      <Sparkles className="size-4" />
    </span>
  )
}

function Suggestions({
  items,
  onAsk,
  disabled,
  className,
}: {
  items: string[]
  onAsk: (text: string) => void
  disabled: boolean
  className?: string
}) {
  return (
    <div role="group" aria-label="Suggested questions" className={cn("flex flex-wrap gap-2", className)}>
      {items.map((q) => (
        <button
          key={q}
          type="button"
          disabled={disabled}
          onClick={() => onAsk(q)}
          className="min-h-10 rounded-full border border-border bg-secondary px-4 py-2 text-sm font-medium transition-colors hover:not-disabled:border-border-strong hover:not-disabled:bg-accent disabled:cursor-not-allowed disabled:text-disabled-foreground"
        >
          {q}
        </button>
      ))}
    </div>
  )
}

function Welcome({
  greeting: g,
  suggestions,
  onAsk,
  canAsk,
}: {
  greeting: AssistantPageData["greeting"]
  suggestions: string[]
  onAsk: (text: string) => void
  canAsk: boolean
}) {
  return (
    <div className="flex flex-col items-center px-1 pt-6 pb-2 sm:px-6 sm:pt-10">
      <span
        aria-hidden="true"
        className="flex size-[72px] items-center justify-center rounded-full border border-primary/40 bg-radial from-primary/20 to-primary/3 to-70% text-primary"
      >
        <Sparkles className="size-7" />
      </span>
      <div className="mt-[22px] max-w-[610px] rounded-[20px] border border-border bg-muted px-6 py-5">
        <h2 className="font-heading text-[26px] leading-tight font-bold uppercase">{g.title}</h2>
        <p className="mt-2 text-lead leading-relaxed text-soft-foreground">
          You&apos;ve had{" "}
          <strong className="text-foreground">
            {g.glasses} of {g.targetGlasses} glasses
          </strong>{" "}
          of water and <strong className="text-foreground">{formatNumber(g.calories)} kcal</strong> so far today.{" "}
          {g.nextWorkout && (
            <>
              Your next workout is <strong className="text-foreground">{g.nextWorkout}</strong>.{" "}
            </>
          )}
          What would you like to know?
        </p>
      </div>
      <Suggestions items={suggestions} onAsk={onAsk} disabled={!canAsk} className="mt-4 max-w-[560px] justify-center" />
    </div>
  )
}
