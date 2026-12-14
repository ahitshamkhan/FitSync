import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Initials in an orange-tinted circle (top bar "AR", settings profile, coach card).
// A photo replaces the initials when `src` is given.

const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/16 font-bold text-primary select-none",
  {
    variants: {
      size: {
        xs: "size-7 text-[10px]",
        sm: "size-9 text-meta",
        md: "size-12 text-base",
        lg: "size-16 text-xl",
        xl: "size-22 text-3xl",
      },
      tone: {
        primary: "bg-primary/16 text-primary",
        teal: "bg-teal/16 text-teal",
        neutral: "bg-accent-strong text-soft-foreground",
      },
    },
    defaultVariants: { size: "sm", tone: "primary" },
  }
)

/** "Ali Raza" -> "AR" */
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("")
}

type AvatarProps = Omit<React.ComponentProps<"span">, "children"> &
  VariantProps<typeof avatarVariants> & {
    name: string
    src?: string | null
    /** Decorative when the name is already shown next to it (default). */
    decorative?: boolean
  }

function Avatar({ name, src, size, tone, decorative = true, className, ...props }: AvatarProps) {
  return (
    <span
      data-slot="avatar"
      aria-hidden={decorative || undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      className={cn(avatarVariants({ size, tone, className }))}
      {...props}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- user photos are mock data URLs for now
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  )
}

export { Avatar, initials }
export type { AvatarProps }
