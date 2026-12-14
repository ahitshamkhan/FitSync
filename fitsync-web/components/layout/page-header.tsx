import * as React from "react"

import { cn } from "@/lib/utils"

type PageHeaderProps = {
  title: React.ReactNode
  description?: React.ReactNode
  /** Buttons on the right (wrap below the title on small screens). */
  actions?: React.ReactNode
  /** Small line above the title, e.g. a back link. */
  eyebrow?: React.ReactNode
  className?: string
}

/** The page heading every member screen starts with: 40px uppercase title + grey subtitle. */
export function PageHeader({ title, description, actions, eyebrow, className }: PageHeaderProps) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow && <div className="mb-3">{eyebrow}</div>}
        <h1 className="font-heading text-[32px] leading-none font-bold uppercase sm:text-title">{title}</h1>
        {description && <p className="mt-2 text-lead text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  )
}
