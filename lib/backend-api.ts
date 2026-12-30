import { getAuthToken } from "@/lib/auth-token"

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/+$/, "")

export class BackendApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "BackendApiError"
    this.status = status
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type") ?? ""
  const body = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : null

  if (!response.ok) {
    throw new BackendApiError(
      body?.message || "Something went wrong. Please try again.",
      response.status
    )
  }

  return body as T
}

export async function backendFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      ...(init?.body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
      ...init?.headers,
    },
  })
  return parseResponse<T>(response)
}

export async function getBackendToken(): Promise<string> {
  return getAuthToken()
}

export async function backendAuthFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const token = await getBackendToken()
  return backendFetch<T>(path, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...init?.headers,
    },
  })
}

export async function backendAuthSend<T>(
  path: string,
  method: "POST" | "PATCH" | "DELETE",
  data?: unknown
): Promise<T> {
  return backendAuthFetch<T>(path, {
    method,
    body: data !== undefined ? JSON.stringify(data) : undefined,
  })
}
