import { ApiError, USE_MOCKS, apiSend } from "@/lib/api/http"
import * as mock from "@/lib/mock/auth"
import type { DailyTargets } from "@/lib/types/user"

// Auth endpoints (SDS 2.2: JWT in an httpOnly cookie, so nothing is stored here).
// With mocks on, the rules live in lib/mock/auth.ts.

export type LoginResult =
  | { ok: true; firstName: string }
  | { ok: false; reason: "invalid" }
  | { ok: false; reason: "locked"; until: string }

const wait = (ms = 600) => new Promise((r) => setTimeout(r, ms))

// Mock-only lockout bookkeeping (in memory, per browser tab).
let failedAttempts = 0
let lockedUntil: number | null = null

export async function login(email: string, password: string, remember = false): Promise<LoginResult> {
  if (!USE_MOCKS) {
    try {
      return await apiSend<LoginResult>("/auth/login", "POST", { email, password, remember })
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return { ok: false, reason: "invalid" }
      throw e
    }
  }
  await wait()
  if (lockedUntil && Date.now() < lockedUntil) return { ok: false, reason: "locked", until: new Date(lockedUntil).toISOString() }
  const known = mock.registeredEmails.includes(email.toLowerCase())
  if (known && password === mock.DEMO_PASSWORD) {
    failedAttempts = 0
    return { ok: true, firstName: "Ali" }
  }
  failedAttempts += 1
  if (failedAttempts >= mock.MAX_LOGIN_ATTEMPTS) {
    lockedUntil = Date.now() + mock.LOCK_MINUTES * 60_000
    failedAttempts = 0
    return { ok: false, reason: "locked", until: new Date(lockedUntil).toISOString() }
  }
  return { ok: false, reason: "invalid" }
}

/** Demo log in from the "Or try the demo as" buttons. */
export async function loginAsDemo(role: keyof typeof mock.demoAccounts) {
  return login(mock.demoAccounts[role], mock.DEMO_PASSWORD)
}

export type RegisterInput = {
  fullName: string
  email: string
  password: string
  dateOfBirth: string
  gender: string
}

export type RegisterResult = { ok: true } | { ok: false; reason: "email-taken" }

export async function register(input: RegisterInput): Promise<RegisterResult> {
  if (!USE_MOCKS) return apiSend<RegisterResult>("/auth/register", "POST", input)
  await wait()
  if (mock.registeredEmails.includes(input.email.toLowerCase())) return { ok: false, reason: "email-taken" }
  return { ok: true }
}

export async function requestPasswordReset(email: string): Promise<void> {
  if (!USE_MOCKS) return apiSend<void>("/auth/forgot-password", "POST", { email })
  // Same answer whether or not the email exists, so accounts can't be guessed.
  await wait()
}

export async function resetPassword(token: string | null, password: string): Promise<void> {
  if (!USE_MOCKS) return apiSend<void>("/auth/reset-password", "POST", { token, password })
  await wait()
}

export async function saveDailyTargets(targets: DailyTargets): Promise<DailyTargets> {
  if (!USE_MOCKS) return apiSend<DailyTargets>("/me/targets", "PUT", targets)
  await wait(400)
  return targets
}

export const defaultDailyTargets: DailyTargets = { calories: 2200, waterGlasses: 8, steps: 10000 }
