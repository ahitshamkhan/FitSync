"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// In-page tabs drawn as role="tab" buttons in the designs:
// - "underline": Exercise detail (How to / Sets / Alternatives)
// - "vertical":  the Settings side list (orange tint + 3px left bar when active)
// Radix gives the tablist/tab/tabpanel roles and arrow-key navigation.
// For tabs that change the URL, use <SectionTabs> instead.

type Variant = "underline" | "vertical"
const VariantContext = React.createContext<Variant>("underline")

type TabsProps = React.ComponentProps<typeof TabsPrimitive.Root> & { variant?: Variant }

function Tabs({ variant = "underline", orientation, ...props }: TabsProps) {
  return (
    <VariantContext.Provider value={variant}>
      <TabsPrimitive.Root
        data-slot="tabs"
        orientation={orientation ?? (variant === "vertical" ? "vertical" : "horizontal")}
        {...props}
      />
    </VariantContext.Provider>
  )
}

function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  const variant = React.useContext(VariantContext)
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        variant === "underline"
          ? "flex gap-7 overflow-x-auto border-b border-border"
          : "flex flex-col gap-0.5",
        className
      )}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const variant = React.useContext(VariantContext)
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex shrink-0 items-center gap-3 whitespace-nowrap transition-colors duration-150 outline-none focus-visible:outline-2 focus-visible:outline-ring [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
        variant === "underline"
          ? "-mb-px h-12 border-b-2 border-transparent px-1 text-lead font-semibold text-muted-foreground hover:text-foreground data-[state=active]:border-primary data-[state=active]:text-foreground"
          : "h-11 w-full rounded-xl px-3.5 text-left text-sm font-medium text-sidebar-foreground hover:bg-accent hover:text-foreground data-[state=active]:bg-primary/12 data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:shadow-[inset_3px_0_0_var(--primary)]",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn("outline-none", className)} {...props} />
}

export { Tabs, TabsContent, TabsList, TabsTrigger }
