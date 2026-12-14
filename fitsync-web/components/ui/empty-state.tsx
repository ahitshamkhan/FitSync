import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Two sizes from the -Empty designs:
// page    - fills a whole card: 88px ringed orange icon, big uppercase title, call to action
//           (Workouts "No plan yet", Support list empty).
// compact - inside a smaller card: 56px tinted icon and a line of text
//           (chart placeholders on Sleep, Activity, Progress).
const emptyStateVariants = cva("flex flex-col items-center text-center", {
  variants: {
    size: {
      page: "px-6 py-14",
      compact: "gap-3 px-4 py-8",
    },
  },
  defaultVariants: { size: "page" },
})

const iconVariants = cva(
  "flex shrink-0 items-center justify-center rounded-full border [&_svg]:pointer-events-none",
  {
    variants: {
      size: {
        page: "size-22 border-primary/40 bg-radial from-primary/12 to-primary/2 to-70% text-primary [&_svg:not([class*='size-'])]:size-9",
        compact: "size-14 [&_svg:not([class*='size-'])]:size-6",
      },
      tone: {
        neutral: "",
        primary: "",
        teal: "",
      },
    },
    compoundVariants: [
      { size: "compact", tone: "neutral", className: "border-border bg-muted text-muted-foreground" },
      { size: "compact", tone: "primary", className: "border-primary/30 bg-primary/10 text-primary" },
      { size: "compact", tone: "teal", className: "border-teal/30 bg-teal/10 text-teal" },
    ],
    defaultVariants: { size: "page", tone: "neutral" },
  }
)

type EmptyStateProps = Omit<React.ComponentProps<"div">, "title"> &
  VariantProps<typeof emptyStateVariants> & {
    icon?: React.ReactNode
    /** Icon colour for the compact size. The page size is always orange. */
    tone?: "neutral" | "primary" | "teal"
    title?: React.ReactNode
    /** Heading level of the title: h2 for a page-level empty state, h3 inside a card. */
    titleAs?: "h2" | "h3" | "p"
    description?: React.ReactNode
    /** Buttons or links, e.g. <Button size="lg" asChild><Link …/></Button>. */
    action?: React.ReactNode
  }

function EmptyState({
  className,
  size = "page",
  tone = "neutral",
  icon,
  title,
  titleAs,
  description,
  action,
  ...props
}: EmptyStateProps) {
  const Title = titleAs ?? (size === "page" ? "h2" : "h3")

  return (
    <div data-slot="empty-state" className={cn(emptyStateVariants({ size, className }))} {...props}>
      {icon && (
        <span aria-hidden="true" className={iconVariants({ size, tone })}>
          {icon}
        </span>
      )}
      {title && (
        <Title
          className={cn(
            size === "page"
              ? "mt-6 font-heading text-4xl leading-none font-bold uppercase"
              : "text-base font-semibold text-foreground"
          )}
        >
          {title}
        </Title>
      )}
      {description && (
        <p
          className={cn(
            size === "page"
              ? "mt-2.5 max-w-md text-lead text-soft-foreground"
              : "max-w-[300px] text-sm leading-normal text-soft-foreground"
          )}
        >
          {description}
        </p>
      )}
      {action && (
        <div className={cn("flex flex-wrap justify-center gap-2.5", size === "page" ? "mt-6" : "mt-1")}>
          {action}
        </div>
      )}
    </div>
  )
}

export { EmptyState }
export type { EmptyStateProps }
