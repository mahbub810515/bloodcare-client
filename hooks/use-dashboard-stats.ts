"use client"

import { useEffect, useState } from "react"

import { getDashboardStats } from "@/lib/actions/dashboard"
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
    getDashboardStats().then((result) => {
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
