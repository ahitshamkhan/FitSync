"use client"

import * as React from "react"
import { CircleAlert, TriangleAlert } from "lucide-react"

import { cn } from "@/lib/utils"

// A Field gives its control (Input, Textarea) an id, a label and a message line,
// and wires them together: label htmlFor, aria-describedby and aria-invalid.
// Client component because the control reads these through context.

type FieldContextValue = {
  id: string
  messageId?: string
  invalid: boolean
  warning: boolean
}

const FieldContext = React.createContext<FieldContextValue | null>(null)

/** Used by Input and Textarea to pick up the surrounding Field's wiring. */
function useFieldControl() {
  return React.useContext(FieldContext)
}

type FieldProps = Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  /** Grey help text under the control. Hidden while an error or warning shows. */
  hint?: React.ReactNode
  /** Red message; marks the control invalid and is announced to screen readers. */
  error?: React.ReactNode
  /** Amber message for values that are allowed but unusual (e.g. very low calories). */
  warning?: React.ReactNode
  /** Visually hide the label (it stays available to screen readers). */
  hideLabel?: boolean
  /** Control id; generated when not given. */
  id?: string
  children: React.ReactNode
}

function Field({
  label,
  hint,
  error,
  warning,
  hideLabel = false,
  id: idProp,
  className,
  children,
  ...props
}: FieldProps) {
  const generatedId = React.useId()
  const id = idProp ?? generatedId
  const message = error ?? warning ?? hint
  const messageId = message ? `${id}-message` : undefined

  const context = React.useMemo<FieldContextValue>(
    () => ({ id, messageId, invalid: Boolean(error), warning: !error && Boolean(warning) }),
    [id, messageId, error, warning]
  )

  return (
    <FieldContext.Provider value={context}>
      <div data-slot="field" className={cn("min-w-0", className)} {...props}>
        <label
          htmlFor={id}
          className={cn("mb-2 block text-sm font-semibold text-foreground", hideLabel && "sr-only")}
        >
          {label}
        </label>
        {children}
        {/* The message line always reserves its height, so showing an error doesn't push the form down. */}
        <div className="mt-1.5 min-h-5 text-meta">
          {error ? (
            <span id={messageId} role="alert" className="flex items-center gap-1.5 text-destructive">
              <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
              {error}
            </span>
          ) : warning ? (
            <span id={messageId} className="flex items-center gap-1.5 text-warning">
              <TriangleAlert aria-hidden="true" className="size-4 shrink-0" />
              {warning}
            </span>
          ) : hint ? (
            <span id={messageId} className="text-muted-foreground">
              {hint}
            </span>
          ) : null}
        </div>
      </div>
    </FieldContext.Provider>
  )
}

export { Field, useFieldControl }
export type { FieldProps }
