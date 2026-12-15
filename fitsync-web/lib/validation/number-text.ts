import { z } from "zod"

type Options = {
  /** Message when the field is empty. */
  required: string
  max: number
  maxMessage: string
  min?: number
  minMessage?: string
}

/** A number typed in a text input ("10,240"): checked as text, returned as a number. */
export function numberText({ required, max, maxMessage, min = 0, minMessage = `Enter ${min} or more` }: Options) {
  return z
    .string()
    .trim()
    .min(1, required)
    .transform((v) => Number(v.replaceAll(",", "")))
    .refine((n) => Number.isFinite(n), "Enter a number")
    .refine((n) => !Number.isFinite(n) || n >= min, minMessage)
    .refine((n) => !Number.isFinite(n) || n <= max, maxMessage)
}
