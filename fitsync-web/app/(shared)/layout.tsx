import { getCurrentUser, getNotifications } from "@/lib/api/user"
import { AppShell } from "@/components/layout/app-shell"

// Pages every role uses (AI assistant, Settings). The sidebar should match the
// signed-in role (SRS 3.1); only the Member menu exists so far, so it is used
// here. When the Coach/Staff menus are added, pick the menu from the user's role.
export default function SharedLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell role="member" userPromise={getCurrentUser()} notificationsPromise={getNotifications()}>
      {children}
    </AppShell>
  )
}
