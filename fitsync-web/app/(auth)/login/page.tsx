import type { Metadata } from "next"
import { AuthFrame } from "@/components/layout/auth-shell"
import { LoginForm } from "@/components/features/auth/login-form"

export const metadata: Metadata = { title: "Log in · FitSync" }

// Design: Auth-Login (+ Auth-Login-States: wrong password, locked out).
export default function LoginPage() {
  return (
    <AuthFrame image="/images/dumbbell-row.jpg" slide={1}>
      <LoginForm />
    </AuthFrame>
  )
}
