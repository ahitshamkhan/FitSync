"use client"

import { useState, type ComponentProps } from "react"
import { Check, Eye, EyeOff, Lock } from "lucide-react"

import { cn } from "@/lib/utils"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { passwordRules } from "@/lib/validation/auth"

/** Password input with the lock icon and a show/hide eye button (aria-pressed). */
export function PasswordInput(props: Omit<ComponentProps<typeof Input>, "type" | "startIcon" | "endSlot">) {
  const [shown, setShown] = useState(false)
  return (
    <Input
      {...props}
      type={shown ? "text" : "password"}
      startIcon={<Lock />}
      endSlot={
        <IconButton
          type="button"
          variant="ghost"
          size="md"
          label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
          onClick={() => setShown((s) => !s)}
          disabled={props.disabled}
        >
          {shown ? <EyeOff /> : <Eye />}
        </IconButton>
      }
    />
  )
}

/** Live checklist under a new password: grey dot → teal check when met. */
export function PasswordRules({ value, id }: { value: string; id?: string }) {
  return (
    <ul id={id} className="mt-2 flex flex-col gap-1 text-meta">
      {passwordRules.map((rule) => {
        const met = rule.test(value)
        return (
          <li key={rule.id} className={cn("flex items-center gap-2", met ? "text-teal-text" : "text-muted-foreground")}>
            <span className="flex w-3.5 justify-center" aria-hidden="true">
              {met ? <Check className="size-3.5" /> : <span className="size-1.5 rounded-full bg-disabled-foreground" />}
            </span>
            {rule.label}
            <span className="sr-only">{met ? "(met)" : "(not met yet)"}</span>
          </li>
        )
      })}
    </ul>
  )
}

/** Native checkbox styled with our tokens (accessible by default). */
export function Checkbox({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return (
    <input
      type="checkbox"
      className={cn(
        "mt-0.5 size-[18px] shrink-0 cursor-pointer rounded accent-primary disabled:cursor-not-allowed",
        "aria-invalid:outline-2 aria-invalid:outline-destructive",
        className
      )}
      {...props}
    />
  )
}

/** Heading block used on every auth form. */
export function AuthHeading({ eyebrow, title, description }: { eyebrow?: string; title: string; description: string }) {
  return (
    <div>
      {eyebrow && <p className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{eyebrow}</p>}
      <h1 className="font-heading text-[36px] leading-none font-bold uppercase sm:text-[44px]">{title}</h1>
      <p className="mt-2.5 text-[15px] text-muted-foreground sm:text-base">{description}</p>
    </div>
  )
}
