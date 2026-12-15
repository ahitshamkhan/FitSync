import type { CurrentUser, DailyTargets, Notification } from "@/lib/types/user"

export const currentUser: CurrentUser = {
  id: "u-1001",
  fullName: "Ali Raza",
  email: "ali.raza@example.com",
  role: "Member",
  gender: "Male",
  dateOfBirth: "1998-04-12",
  heightCm: 178,
  photoUrl: null,
  memberSince: "2026-03-02",
}

export const dailyTargets: DailyTargets = {
  calories: 2200,
  waterGlasses: 8,
  steps: 10000,
}

export const notifications: Notification[] = [
  {
    id: "n1",
    title: "Coach Usman replied",
    body: "Your week 49 check-in has a reply.",
    createdAt: "2026-12-14T08:30:00Z",
    read: false,
    href: "/my-coach",
  },
  {
    id: "n2",
    title: "December fee received",
    body: "Thank you. Your next fee is due on 1 Jan 2027.",
    createdAt: "2026-12-13T09:00:00Z",
    read: false,
    href: "/membership",
  },
  {
    id: "n3",
    title: "New workout assigned",
    body: "Upper body strength was added to your plan.",
    createdAt: "2026-12-10T17:12:00Z",
    read: true,
    href: "/workouts",
  },
]
