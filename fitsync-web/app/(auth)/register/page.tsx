import type { Metadata } from "next"
import { AuthFrame } from "@/components/layout/auth-shell"
import { RegisterForm } from "@/components/features/auth/register-form"

export const metadata: Metadata = { title: "Create account · FitSync" }

// Design: Auth-Register (+ Auth-Register-States: email taken, password rules, terms).
export default function RegisterPage() {
  return (
    <AuthFrame image="/images/barbell-curl.png" imageClassName="object-contain object-right-bottom" slide={1}>
      <RegisterForm />
    </AuthFrame>
  )
}
