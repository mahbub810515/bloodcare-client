"use client"

import { useEffect, useState } from "react"

import {
  getFundingHistory,
  getFundingStats,
} from "@/lib/actions/funding"
import type {
  BackendPageResponse,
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
    getFundingHistory({ page, limit, sortBy, sortOrder }).then((result) => {
      if (!active) return
      if (result.success) {
        setState({ key, page: result.data })
      } else {
        setState({ key, error: result.error })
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
    getFundingStats().then((result) => {
      if (!active) return
      if (result.success) {
        setState({ key, data: result.data })
      } else {
        setState({ key, error: result.error })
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
