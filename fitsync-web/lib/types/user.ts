// Shapes follow the SDS data model (3.5): users, daily_targets, notifications.

export type Role = "Member" | "Coach" | "GymStaff" | "Owner"

export type CurrentUser = {
  id: string
  fullName: string
  email: string
  role: Role
  gender: "Female" | "Male" | "PreferNotToSay"
  dateOfBirth: string // ISO date
  heightCm: number
  photoUrl: string | null
  memberSince: string // ISO date
}

export type DailyTargets = {
  calories: number
  waterGlasses: number
  steps: number
}

export type Notification = {
  id: string
  title: string
  body: string
  createdAt: string // ISO datetime
  read: boolean
  href: string
}
