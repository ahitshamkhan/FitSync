import { z } from "zod"

import { sleepMinutes } from "@/lib/sleep"

const MAX_MINUTES = 16 * 60

export const sleepLogSchema = z
  .object({
    nightDate: z.string().min(1, "Choose a night"),
    bedtime: z.string().min(1, "Enter your bedtime"),
    wakeTime: z.string().min(1, "Enter your wake-up time"),
    quality: z.number().min(1, "Rate your sleep").max(5),
  })
  .superRefine((v, ctx) => {
    const min = sleepMinutes(v.bedtime, v.wakeTime)
    if (min === 0) ctx.addIssue({ code: "custom", path: ["wakeTime"], message: "Wake-up time must be after bedtime" })
    if (min > MAX_MINUTES)
      ctx.addIssue({ code: "custom", path: ["wakeTime"], message: "Sleep can't be longer than 16 hours" })
  })

export const isValidSleep = (min: number) => min > 0 && min <= MAX_MINUTES
