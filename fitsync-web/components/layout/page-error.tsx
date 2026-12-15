"use client"

import { RotateCw, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"

/** Shown by error.tsx when a page's data can't be loaded. The sidebar stays usable. */
export function PageError({ retry }: { retry: () => void }) {
  return (
    <Card role="alert">
      <EmptyState
        icon={<TriangleAlert />}
        title="We couldn't load this page"
        description="Check your connection and try again. Nothing you logged is lost."
        action={
          <Button size="lg" onClick={retry}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
        }
      />
    </Card>
  )
}
