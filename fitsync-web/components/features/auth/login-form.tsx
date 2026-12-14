"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { Clock, Dumbbell, LogIn, Mail, ShieldCheck, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { login, loginAsDemo } from "@/lib/api/auth"
import { loginSchema, type LoginValues } from "@/lib/validation/auth"
import { zodResolver } from "@/lib/validation/zod-resolver"
import { AuthIcon } from "@/components/layout/auth-shell"
import { AuthHeading, Checkbox, PasswordInput } from "./auth-controls"

export function LoginForm() {
  const router = useRouter()
  const [lockedUntil, setLockedUntil] = useState<string | null>(null)
  const [demoLoading, setDemoLoading] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false },
  })

  const locked = lockedUntil !== null
  const busy = isSubmitting || demoLoading

  function finish(result: Awaited<ReturnType<typeof login>>) {
    if (result.ok) {
      toast(`Welcome back, ${result.firstName}`)
      router.push("/dashboard")
    } else if (result.reason === "locked") {
      setLockedUntil(new Date(result.until).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }))
    } else {
      setError("password", { message: "Email or password is incorrect." }, { shouldFocus: true })
    }
  }

  async function onSubmit(values: LoginValues) {
    finish(await login(values.email, values.password, values.remember))
  }

  async function demo(role: "Admin" | "Trainer" | "Member") {
    if (role !== "Member") {
      toast(`The ${role.toLowerCase()} area is not part of this build yet.`, "info")
      return
    }
    setDemoLoading(true)
    try {
      finish(await loginAsDemo("Member"))
    } finally {
      setDemoLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col">
      <AuthIcon>
        <Dumbbell />
      </AuthIcon>
      <div className="mt-5 text-center">
        <AuthHeading title="Welcome back" description="Log in to continue your training." />
      </div>

      {locked && (
        <div
          role="status"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-warning/35 bg-warning/10 px-3.5 py-3 text-sm text-warning"
        >
          <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>Too many attempts. Try again at {lockedUntil}.</span>
        </div>
      )}

      <fieldset disabled={locked} className="mt-7 flex flex-col gap-2">
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" placeholder="you@example.com" startIcon={<Mail />} {...register("email")} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <PasswordInput autoComplete="current-password" placeholder="Enter your password" {...register("password")} />
        </Field>

        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2.5 text-sm">
            <Checkbox {...register("remember")} />
            Remember me
          </label>
          <Link href="/forgot-password" className="text-sm font-semibold text-primary hover:text-link-hover">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="xl" className="mt-6 w-full" loading={isSubmitting} disabled={locked || busy}>
          {!isSubmitting && <LogIn />}
          Log in
        </Button>
      </fieldset>

      <p className="mt-6 mb-3 text-sm text-muted-foreground">Or try the demo as</p>
      <div className="grid grid-cols-3 gap-2.5">
        {(
          [
            ["Admin", ShieldCheck],
            ["Trainer", Dumbbell],
            ["Member", User],
          ] as const
        ).map(([role, Icon]) => (
          <Button
            key={role}
            type="button"
            variant="secondary"
            className="h-12 rounded-xl bg-muted"
            disabled={locked || busy}
            loading={role === "Member" && demoLoading}
            onClick={() => demo(role)}
          >
            {!(role === "Member" && demoLoading) && <Icon />}
            {role}
          </Button>
        ))}
      </div>

      <p className="mt-7 text-[15px] text-soft-foreground">
        New here?{" "}
        <Link href="/register" className="font-semibold text-primary hover:text-link-hover">
          Create an account
        </Link>
      </p>
    </form>
  )
}
