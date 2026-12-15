import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

// The designs' 26px status pills. Tinted variants follow the same recipe:
// 12-14% of the colour as background, the full colour as text.
const badgeVariants = cva(
  "inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      variant: {
        neutral: "border border-border bg-muted font-medium text-soft-foreground",
        outline: "border border-border-strong text-soft-foreground",
        primary: "bg-primary/12 text-primary",
        success: "bg-teal/12 text-teal",
        warning: "bg-warning/12 text-warning",
        danger: "bg-destructive/14 text-destructive-text",
        // On top of photos and image cards.
        overlay: "bg-background/75 text-foreground",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
)

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
  }

function Badge({ className, variant, asChild = false, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span"
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant, className }))} {...props} />
}

type CountBadgeProps = Omit<React.ComponentProps<"span">, "children"> & {
  count: number
  /** Accessible text, e.g. "2 unread". Defaults to the number. */
  label?: string
  /** Counts above this show as "max+". */
  max?: number
}

/** Red counter for unread messages (the "2" next to the Messages tab). Renders nothing for 0. */
function CountBadge({ count, label, max = 99, className, ...props }: CountBadgeProps) {
  if (count <= 0) return null
  // The visible number is hidden from screen readers and replaced by the label,
  // because an aria-label on a plain <span> is not reliably announced.
  return (
    <span
      data-slot="count-badge"
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-xs font-bold text-primary-foreground",
        className
      )}
      {...props}
    >
      <span aria-hidden="true">{count > max ? `${max}+` : count}</span>
      <span className="sr-only">{label ?? String(count)}</span>
    </span>
  )
}

// One place that decides the colour of every status the app shows, so
// "Overdue" is red and "Resolved" teal on every page.
const STATUS = {
  open: { variant: "warning", label: "Open" },
  "in-progress": { variant: "primary", label: "In progress" },
  resolved: { variant: "success", label: "Resolved" },
  paid: { variant: "success", label: "Paid" },
  due: { variant: "warning", label: "Due" },
  overdue: { variant: "danger", label: "Overdue" },
  none: { variant: "neutral", label: "No membership" },
  active: { variant: "success", label: "Active" },
  upcoming: { variant: "primary", label: "Upcoming" },
  ended: { variant: "neutral", label: "Ended" },
  joined: { variant: "success", label: "Joined" },
  done: { variant: "success", label: "Done" },
  missed: { variant: "danger", label: "Missed" },
  today: { variant: "primary", label: "Today" },
  achieved: { variant: "success", label: "Achieved" },
  awaiting: { variant: "warning", label: "Awaiting reply" },
  replied: { variant: "success", label: "Replied" },
} as const satisfies Record<string, { variant: NonNullable<BadgeProps["variant"]>; label: string }>

type Status = keyof typeof STATUS

type StatusPillProps = Omit<BadgeProps, "variant" | "children"> & {
  status: Status
  /** Override the default text, e.g. "December · Overdue". */
  children?: React.ReactNode
  /** Small dot before the text. */
  dot?: boolean
}

function StatusPill({ status, children, dot = false, ...props }: StatusPillProps) {
  const s = STATUS[status]
  return (
    <Badge variant={s.variant} {...props}>
      {dot && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
      {children ?? s.label}
    </Badge>
  )
}

export { Badge, CountBadge, StatusPill, badgeVariants }
export type { BadgeProps, CountBadgeProps, Status, StatusPillProps }
