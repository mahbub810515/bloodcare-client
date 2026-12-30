import { getAuthToken } from "@/lib/server/auth"
import type {
  ActionFieldError,
  ActionResult,
  PaginationMeta,
} from "@/lib/types"

const API_BASE_URL = (
  process.env.API_URL ??
  process.env.BACKEND_API_URL ??
  "http://localhost:5000/api"
).replace(/\/+$/, "")

export class ServerApiError extends Error {
  status: number
  errors: unknown[]

  constructor(message: string, status: number, errors: unknown[] = []) {
    super(message)
    this.name = "ServerApiError"
    this.status = status
    this.errors = errors
  }
}

type QueryValue = string | number | boolean | undefined | null

type ServerApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE"
  query?: Record<string, QueryValue>
  body?: unknown
  auth?: boolean
}

export type ServerApiResponse<T> = {
  data: T
  message: string
  meta: PaginationMeta | null
}

function buildQuery(query?: Record<string, QueryValue>): string {
  if (!query) return ""
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue
    params.set(key, String(value))
  }
  const serialized = params.toString()
  return serialized ? `?${serialized}` : ""
}

export async function serverApiFetch<T>(
  path: string,
  options: ServerApiOptions = {}
): Promise<ServerApiResponse<T>> {
  const { method = "GET", query, body, auth = false } = options
  const headers = new Headers()
  if (body !== undefined) headers.set("Content-Type", "application/json")

  if (auth) {
    const token = await getAuthToken()
    if (!token) {
      throw new ServerApiError("Unauthorized", 401)
    }
    headers.set("Authorization", `Bearer ${token}`)
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const url = `${API_BASE_URL}${normalizedPath}${buildQuery(query)}`

  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    })
  } catch {
    throw new ServerApiError(
      "Could not reach the BloodCare server. Please try again.",
      503
    )
  }

  const contentType = response.headers.get("content-type") ?? ""
  const payload = contentType.includes("application/json")
    ? ((await response.json().catch(() => null)) as {
        success?: boolean
        message?: string
        data?: T
        meta?: PaginationMeta
        errors?: unknown
      } | null)
    : null

  if (!response.ok) {
    throw new ServerApiError(
      payload?.message || "Something went wrong. Please try again.",
      response.status,
      Array.isArray(payload?.errors) ? payload.errors : []
    )
  }

  if (!payload || typeof payload !== "object") {
    throw new ServerApiError("Invalid response from the BloodCare server", 502)
  }

  return {
    data: payload.data as T,
    message: payload.message ?? "Operation successful",
    meta: payload.meta ?? null,
  }
}

function toFieldErrors(errors: unknown[]): ActionFieldError[] | undefined {
  const fieldErrors = errors.filter(
    (error): error is ActionFieldError =>
      typeof error === "object" &&
      error !== null &&
      typeof (error as { field?: unknown }).field === "string" &&
      typeof (error as { message?: unknown }).message === "string"
  )
  return fieldErrors.length > 0 ? fieldErrors : undefined
}

export function toActionError<T = never>(error: unknown): ActionResult<T> {
  if (error instanceof ServerApiError) {
    return {
      success: false,
      error: error.message,
      status: error.status,
      fieldErrors: toFieldErrors(error.errors),
    }
  }

  if (error instanceof Error && error.message === "Unauthorized") {
    return { success: false, error: "Unauthorized", status: 401 }
  }

  console.error("Server action failed:", error)
  return {
    success: false,
    error: "Something went wrong. Please try again.",
    status: 500,
  }
}
