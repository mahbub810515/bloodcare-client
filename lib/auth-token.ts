type CachedToken = {
  token: string
  expiresAt: number
}

export class AuthTokenError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "AuthTokenError"
    this.status = status
  }
}

let cachedToken: CachedToken | null = null
let pendingRequest: Promise<string> | null = null

function decodeTokenExpiry(token: string): number | null {
  const parts = token.split(".")
  if (parts.length !== 3) return null

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")
    const payload = JSON.parse(atob(padded)) as { exp?: unknown }
    return typeof payload.exp === "number" ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

async function requestAuthToken(): Promise<string> {
  let response: Response
  try {
    response = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    })
  } catch {
    throw new AuthTokenError(
      "Could not reach the server to verify your session. Please try again.",
      0
    )
  }

  const contentType = response.headers.get("content-type") ?? ""
  const body = contentType.includes("application/json")
    ? ((await response.json().catch(() => null)) as {
        token?: unknown
        message?: unknown
      } | null)
    : null

  if (!response.ok || typeof body?.token !== "string" || !body.token) {
    throw new AuthTokenError(
      typeof body?.message === "string"
        ? body.message
        : "Your session has expired. Please sign in again.",
      response.status || 401
    )
  }

  const token = body.token
  const expiry = decodeTokenExpiry(token)
  const expiresAt = expiry
    ? Math.max(Date.now(), expiry - 30_000)
    : Date.now() + 60_000

  cachedToken = { token, expiresAt }
  return token
}

export async function getAuthToken(options?: {
  forceRefresh?: boolean
}): Promise<string> {
  if (!options?.forceRefresh && cachedToken) {
    if (cachedToken.expiresAt > Date.now()) return cachedToken.token
    cachedToken = null
  }

  if (pendingRequest) return pendingRequest

  const request = requestAuthToken()
  pendingRequest = request
  try {
    return await request
  } finally {
    if (pendingRequest === request) pendingRequest = null
  }
}

export function clearAuthToken() {
  cachedToken = null
}
