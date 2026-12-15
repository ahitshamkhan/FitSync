"use client"

import { PageError } from "@/components/layout/page-error"

// Catches a failed data request on any page in this group.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <PageError retry={retry} />
}
