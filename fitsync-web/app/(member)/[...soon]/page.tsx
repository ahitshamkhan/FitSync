import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Hammer } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { EmptyState } from "@/components/ui/empty-state"

// TEMPORARY: menu links whose page is not built yet land here instead of on a 404.
// A real page always wins over this catch-all; remove a line when its page exists,
// and delete this folder when the list is empty.
const SOON: Record<string, string> = {
  "workouts/session": "Live workout",
  "progress/body": "Body metrics",
  "progress/goals": "Goals",
  "progress/photos": "Progress photos",
  "my-coach/messages": "Coach messages",
  community: "Community",
  membership: "Membership",
  support: "Feedback & complaints",
  settings: "Settings",
}

function titleFor(path: string[]) {
  return SOON[path.slice(0, 2).join("/")] ?? SOON[path[0]]
}

export function generateStaticParams() {
  return Object.keys(SOON).map((path) => ({ soon: path.split("/") }))
}

export async function generateMetadata({ params }: PageProps<"/[...soon]">): Promise<Metadata> {
  return { title: `${titleFor((await params).soon) ?? "Page not found"} · FitSync` }
}

export default async function ComingSoonPage({ params }: PageProps<"/[...soon]">) {
  const title = titleFor((await params).soon)
  if (!title) notFound()
  return (
    <Card>
      <EmptyState
        icon={<Hammer />}
        title={title}
        titleAs="h2"
        description="This page is coming soon. We're still building it."
        action={
          <Button size="lg" asChild>
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        }
      />
    </Card>
  )
}
