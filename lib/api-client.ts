import { clearAuthToken, getAuthToken } from "@/lib/auth-token"

type ApiErrorBody = {
  message?: string
}

async function parseResponse<T>(response: Response): Promise<T> {
  const isJson = response.headers
    .get("content-type")
    ?.includes("application/json")
  const body = isJson
    ? ((await response.json()) as ApiErrorBody & T)
    : null

  if (!response.ok) {
    throw new Error(body?.message || "Something went wrong. Please try again.")
  }

  return body as T
}

export async function apiFetch<T>(
  input: string,
  init?: RequestInit
): Promise<T> {
  async function send(token: string) {
    const headers = new Headers(init?.headers)
    headers.set("Authorization", `Bearer ${token}`)
    return fetch(input, { ...init, headers })
  }

  let response = await send(await getAuthToken())

  if (response.status === 401) {
    clearAuthToken()
    try {
      const freshToken = await getAuthToken({ forceRefresh: true })
      response = await send(freshToken)
    } catch {
      // Keep the original unauthorized response.
    }
  }

  return parseResponse<T>(response)
}

export async function apiSend<T>(
  input: string,
  method: "POST" | "PATCH" | "DELETE",
  data?: unknown
): Promise<T> {
  return apiFetch<T>(input, {
    method,
    headers:
      data !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: data !== undefined ? JSON.stringify(data) : undefined,
  })
}
