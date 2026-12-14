// The one place that talks to the backend.
//
// Today every lib/api function returns mock data (lib/mock). When the ASP.NET
// API is ready, set NEXT_PUBLIC_USE_MOCKS=false and NEXT_PUBLIC_API_URL, and each
// function switches to its real endpoint through apiGet/apiSend below, with no
// change to any page.

export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false"
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
    this.name = "ApiError"
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include", // JWT/refresh cookies (SDS 2.2)
    headers: { "Content-Type": "application/json", ...init?.headers },
  })
  if (!res.ok) throw new ApiError(res.status, await res.text())
  return (res.status === 204 ? undefined : await res.json()) as T
}

export function apiGet<T>(path: string) {
  return request<T>(path)
}

export function apiSend<T>(path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: unknown) {
  return request<T>(path, { method, body: body === undefined ? undefined : JSON.stringify(body) })
}

/**
 * Returns a copy of mock data, so a page can never change the shared mock by accident.
 * Async on purpose: pages already `await` like they will with the real API.
 */
export async function fromMock<T>(data: T): Promise<T> {
  return structuredClone(data)
}
