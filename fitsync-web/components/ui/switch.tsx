"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// On/off toggle from Settings → Preferences (teal when on). role="switch".
function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full bg-border-strong transition-colors duration-150 data-[state=checked]:bg-teal disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block size-[22px] translate-x-[3px] rounded-full bg-soft-foreground shadow-sm transition-transform duration-150 data-[state=checked]:translate-x-[23px] data-[state=checked]:bg-white" />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
