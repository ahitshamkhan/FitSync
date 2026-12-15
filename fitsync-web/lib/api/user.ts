import { USE_MOCKS, apiGet, fromMock } from "@/lib/api/http"
import * as mock from "@/lib/mock/user"
import type { CurrentUser, DailyTargets, Notification } from "@/lib/types/user"

export function getCurrentUser(): Promise<CurrentUser> {
  return USE_MOCKS ? fromMock(mock.currentUser) : apiGet("/users/me")
}

export function getDailyTargets(): Promise<DailyTargets> {
  return USE_MOCKS ? fromMock(mock.dailyTargets) : apiGet("/me/targets")
}

export function getNotifications(): Promise<Notification[]> {
  return USE_MOCKS ? fromMock(mock.notifications) : apiGet("/me/notifications")
}
