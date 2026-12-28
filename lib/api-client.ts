type ApiErrorBody = {
  message?: string
}

export async function apiFetch<T>(
  input: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(input, init)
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

export async function apiSend<T>(
  input: string,
  method: "POST" | "PATCH" | "DELETE",
  data?: unknown
): Promise<T> {
  return apiFetch<T>(input, {
    method,
    headers: data !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: data !== undefined ? JSON.stringify(data) : undefined,
  })
}
