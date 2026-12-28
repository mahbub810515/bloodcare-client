"use client"

import { useEffect, useState } from "react"

import { apiFetch } from "@/lib/api-client"
import type { DashboardStats } from "@/lib/types"

export function useDashboardStats(enabled = true) {
  const [refreshIndex, setRefreshIndex] = useState(0)
  const [state, setState] = useState<{
    key: string
    data?: DashboardStats
    error?: string
  } | null>(null)

  const key = String(refreshIndex)

  useEffect(() => {
    if (!enabled) return

    let active = true
    apiFetch<{ data: DashboardStats }>("/api/stats")
      .then((result) => {
        if (active) setState({ key, data: result.data })
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            key,
            error:
              error instanceof Error
                ? error.message
                : "Failed to load dashboard statistics",
          })
        }
      })

    return () => {
      active = false
    }
  }, [key, enabled])

  const current = state?.key === key ? state : null

  return {
    stats: current?.data,
    loading: enabled && !current,
    error: current?.error,
    refresh: () => setRefreshIndex((value) => value + 1),
  }
}
