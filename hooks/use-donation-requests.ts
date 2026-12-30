"use client"

import { useEffect, useState } from "react"

import { listDonationRequests } from "@/lib/actions/donations"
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
    listDonationRequests({ scope, status, page, limit }).then((result) => {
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
  }, [key, scope, status, page, limit, enabled])

  const current = state?.key === key ? state : null

  return {
    data: current?.page,
    loading: enabled && !current,
    error: current?.error,
    refresh: () => setRefreshIndex((value) => value + 1),
  }
}
