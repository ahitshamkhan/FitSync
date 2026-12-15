import Link from "next/link"
import { SearchX } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"

export default function ExerciseNotFound() {
  return (
    <Card>
      <EmptyState
        icon={<SearchX />}
        title="Exercise not found"
        description="It may have been removed from the library."
        action={
          <Button size="lg" asChild>
            <Link href="/exercises">Back to the library</Link>
          </Button>
        }
      />
    </Card>
  )
}
