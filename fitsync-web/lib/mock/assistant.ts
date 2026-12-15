import { daysAgo } from "@/lib/mock/clock"
import { dashboard } from "@/lib/mock/dashboard"
import { totals } from "@/lib/nutrition"
import type { AiConversation, AiMessage, AssistantPageData } from "@/lib/types/assistant"

type Reply = { match: RegExp; content: string; followUps: string[] }

// The first reply whose pattern matches the question is used.
const replies: Reply[] = [
  {
    match: /leaderboard|other members|compare/i,
    content:
      "I can only use **your own data**, so I can't look at other members' steps or logs. Your own steps today are **6,820**, and you averaged **9,205** a day on the days you logged last week.\nIf you want to compare with others, the **December 100K Steps** leaderboard in Community shows members who share their scores.",
    followUps: ["How is my protein this week?", "Why did my weight stop dropping?"],
  },
  {
    match: /meals?\b.*(plan|kcal)|plan.*meals?|vegetarian|lunch/i,
    content:
      "Here is a day built from foods you already log, about **2,200 kcal**:\n- **Breakfast** · Omelette (2 eggs) and 2 chapati · 460 kcal\n- **Lunch** · Chicken Biryani 1.5 servings and raita · 615 kcal\n- **Snack** · Greek yogurt and a banana · 235 kcal\n- **Dinner** · Grilled chicken with rice · 630 kcal\n- **Evening** · Fruit chaat and chai · 260 kcal\nThat gives about **128 g** of protein.",
    followUps: ["How is my protein this week?", "Why did my weight stop dropping?"],
  },
  {
    match: /protein/i,
    content:
      "From your food logs this week so far and last week:\n- Last week (7–13 Dec) you averaged **118 g** of protein a day.\n- Today you are at **98 g** with dinner still to log.\nA common guide for people who lift is about **1.6 g per kg** of body weight, which is about **125 g** a day for you at 78.4 kg. A Greek yogurt (17 g) at dinner would get you close today.",
    followUps: ["Plan tomorrow's meals for 2,200 kcal", "Why did my weight stop dropping?"],
  },
  {
    match: /weight|75 kg|calories/i,
    content:
      "Good news: it hasn't stopped, it has slowed down.\n- 1 Sep → 1 Dec: **−3.2 kg** in 13 weeks (about 0.25 kg a week).\n- 1 Dec → 14 Dec: **−0.4 kg** in 2 weeks (about 0.2 kg a week).\nTwo things in your logs may explain it: calories on Saturdays averaged **2,420 kcal**, above your 2,200 target, and food was not logged on **3 days** in the last 2 weeks. Small, steady changes like this are normal as you get closer to your goal.",
    followUps: ["Plan tomorrow's meals for 2,200 kcal", "How is my protein this week?"],
  },
  // TODO(human): add a reply for questions about water. Copy one block above, match /water|glasses/i,
  // and use Ali's numbers: 5 of 8 glasses today, 6.4 glasses a day on average last week.
]

const fallback: Omit<Reply, "match"> = {
  content:
    "I checked your last 30 days of logs: you logged food on **24 days**, slept **7 h 10 m** on average and walked **9,205 steps** a day on the days you logged. Ask me about one of these and I can go into detail.",
  followUps: ["How is my protein this week?", "Why did my weight stop dropping?"],
}

export function replyTo(question: string): Omit<AiMessage, "id"> {
  const { content, followUps } = replies.find((r) => r.match.test(question)) ?? fallback
  return { role: "Assistant", content, followUps }
}

const conversation = (id: string, title: string, updatedAt: string, question: string): AiConversation => ({
  id,
  title,
  updatedAt,
  messages: [
    { id: `${id}-q`, role: "User", content: question },
    { id: `${id}-a`, ...replyTo(question) },
  ],
})

export const assistantPage: AssistantPageData = {
  today: dashboard.today,
  greeting: {
    title: dashboard.greeting,
    glasses: dashboard.glasses,
    targetGlasses: dashboard.targets.waterGlasses,
    calories: totals(dashboard.entries).calories,
    nextWorkout: dashboard.plan?.name ?? null,
  },
  suggestions: [
    "How is my protein this week?",
    "Why did my weight stop dropping?",
    "Plan tomorrow's meals for 2,200 kcal",
  ],
  conversations: [
    conversation("ai-1", "Protein on rest days", daysAgo(0), "Do I need as much protein on rest days?"),
    conversation("ai-2", "Plan for leg day", daysAgo(1), "How should I get ready for leg day?"),
    conversation("ai-3", "Sleep and training", daysAgo(3), "Is my sleep good enough for training?"),
    conversation("ai-4", "Calories on weekends", daysAgo(6), "Are my weekend calories too high?"),
    conversation("ai-5", "Water target help", daysAgo(12), "Is 8 glasses of water right for me?"),
  ],
  dailyLimit: 20,
  messagesLeft: 14,
}

/** Daily limit used up (BR-08): ?state=limit */
export const assistantPageLimit: AssistantPageData = { ...assistantPage, messagesLeft: 0 }
