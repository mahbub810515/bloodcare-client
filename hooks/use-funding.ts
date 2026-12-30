"use client"

import { useEffect, useState } from "react"

import { apiFetch } from "@/lib/api-client"
import type {
  BackendPageResponse,
  BackendResponse,
  FundingRecord,
  FundingStats,
} from "@/lib/types"

type FundingQuery = {
  page: number
  limit?: number
  sortBy?: "createdAt" | "amount"
  sortOrder?: "asc" | "desc"
  enabled?: boolean
}

export function useFundingHistory({
  page,
  limit = 8,
  sortBy = "createdAt",
  sortOrder = "desc",
  enabled = true,
}: FundingQuery) {
  const [refreshIndex, setRefreshIndex] = useState(0)
  const [state, setState] = useState<{
    key: string
    page?: BackendPageResponse<FundingRecord>
    error?: string
  } | null>(null)

  const key = `${page}|${limit}|${sortBy}|${sortOrder}|${refreshIndex}`

  useEffect(() => {
    if (!enabled) return

    let active = true
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      sortBy,
      sortOrder,
    })

    apiFetch<BackendPageResponse<FundingRecord>>(
      `/api/funding?${params.toString()}`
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
                : "Failed to load funding history",
          })
        }
      })

    return () => {
      active = false
    }
  }, [key, enabled, page, limit, sortBy, sortOrder])

  const current = state?.key === key ? state : null

  return {
    data: current?.page,
    loading: enabled && !current,
    error: current?.error,
    refresh: () => setRefreshIndex((value) => value + 1),
  }
}

export function useFundingStats(enabled = true) {
  const [refreshIndex, setRefreshIndex] = useState(0)
  const [state, setState] = useState<{
    key: string
    data?: FundingStats
    error?: string
  } | null>(null)

  const key = String(refreshIndex)

  useEffect(() => {
    if (!enabled) return

    let active = true
    apiFetch<BackendResponse<FundingStats>>("/api/funding/stats")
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
                : "Failed to load funding statistics",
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
