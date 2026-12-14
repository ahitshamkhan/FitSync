// Mock accounts for the auth screens until the API exists.
// Any of these emails logs in with DEMO_PASSWORD; anything else shows
// "Email or password is incorrect."; 5 wrong tries lock the form for 15 minutes.

export const DEMO_PASSWORD = "password12"

export const registeredEmails = ["ali.raza@gmail.com", "sara.khan@gmail.com"]

export const demoAccounts = {
  Member: "ali.raza@gmail.com",
} as const

export const MAX_LOGIN_ATTEMPTS = 5
export const LOCK_MINUTES = 15
