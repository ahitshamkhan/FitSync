import { z } from "zod"

// Form rules for Log in, Register, Onboarding, Forgot and Reset password.
// Messages are the exact texts from the designs (Auth-*-States).

const email = z
  .string()
  .trim()
  .min(1, "Enter your email address")
  .pipe(z.email("Enter a valid email address"))

/** The two password rules shown live under the field while typing. */
export const passwordRules = [
  { id: "length", label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  {
    id: "mix",
    label: "At least one letter and one number",
    test: (v: string) => /[a-z]/i.test(v) && /\d/.test(v),
  },
] as const

const newPassword = z
  .string()
  .min(1, "Create a password")
  .refine((v) => passwordRules.every((r) => r.test(v)), "Password doesn't meet the rules below")

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
})
export type LoginValues = z.output<typeof loginSchema>

export const genders = ["Male", "Female", "PreferNotToSay"] as const

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80, "Use 80 characters or fewer"),
  email,
  password: newPassword,
  dateOfBirth: z
    .string()
    .min(1, "Enter your date of birth")
    .refine((v) => {
      const dob = new Date(v)
      if (Number.isNaN(dob.getTime())) return false
      const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000)
      return age >= 13 && age <= 100
    }, "You must be at least 13 years old"),
  gender: z.enum(genders, { error: "Choose an option" }),
  acceptTerms: z.boolean().refine((v) => v, "Please accept the terms to continue."),
})
export type RegisterValues = z.output<typeof registerSchema>

export const forgotPasswordSchema = z.object({ email })
export type ForgotPasswordValues = z.output<typeof forgotPasswordSchema>

export const resetPasswordSchema = z
  .object({
    password: newPassword,
    confirm: z.string().min(1, "Repeat your new password"),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords don't match" })
export type ResetPasswordValues = z.output<typeof resetPasswordSchema>

/** Onboarding keeps the inputs as formatted text ("2,200") and parses on submit. */
const count = (empty: string, max: number) =>
  z
    .string()
    .transform((v) => v.replace(/[^0-9]/g, ""))
    .refine((v) => v !== "", empty)
    .transform(Number)
    .refine((n) => n > 0 && n <= max, `Enter a number between 1 and ${max.toLocaleString("en-US")}`)

export const dailyTargetsSchema = z.object({
  calories: count("Enter a number of calories.", 10000),
  waterGlasses: count("Enter a number of glasses.", 30),
  steps: count("Enter a number of steps.", 100000),
})
export type DailyTargetsInput = z.input<typeof dailyTargetsSchema>

/** Below this the calorie field shows the amber warning (allowed, not advised). */
export const LOW_CALORIES = 1200
