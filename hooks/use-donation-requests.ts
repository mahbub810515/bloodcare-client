"use client"

import { useEffect, useState } from "react"

import { apiFetch } from "@/lib/api-client"
import type { DonationRequestsPage } from "@/lib/types"

type UseDonationRequestsOptions = {
  scope: "mine" | "all"
  status?: string
  page?: number
  limit?: number
  enabled?: boolean
}

export function useDonationRequests({
  scope,
  status = "all",
  page = 1,
  limit = 10,
  enabled = true,
}: UseDonationRequestsOptions) {
  const [refreshIndex, setRefreshIndex] = useState(0)
  const [state, setState] = useState<{
    key: string
    page?: DonationRequestsPage
    error?: string
  } | null>(null)

  const key = `${scope}|${status}|${page}|${limit}|${refreshIndex}`

  useEffect(() => {
    if (!enabled) return

    let active = true
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    })
    if (status !== "all") params.set("status", status)
    if (scope === "all") params.set("all", "true")

    apiFetch<DonationRequestsPage>(
      `/api/donation-requests?${params.toString()}`
    )
      .then((result) => {
        if (active) setState({ key, page: result })
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            key,
            error:
              error instanceof Error
                ? error.message
                : "Failed to load donation requests",
          })
        }
      })

    return () => {
      active = false
    }
  }, [key, scope, status, page, limit, enabled])

  const current = state?.key === key ? state : null

  return {
    data: current?.page,
    loading: enabled && !current,
    error: current?.error,
    refresh: () => setRefreshIndex((value) => value + 1),
  }
}
