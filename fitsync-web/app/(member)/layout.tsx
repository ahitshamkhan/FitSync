import { getCurrentUser, getNotifications } from "@/lib/api/user"
import { AppShell } from "@/components/layout/app-shell"

// Every Member page: sidebar + top bar. The user and notification requests are
// started here but not awaited: the shell renders straight away and the top bar
// reads the promises inside <Suspense> (see components/layout/topbar.tsx).
export default function MemberLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell role="member" userPromise={getCurrentUser()} notificationsPromise={getNotifications()}>
      {children}
    </AppShell>
  )
}
