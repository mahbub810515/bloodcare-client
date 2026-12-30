"use client"

import { useEffect, useState } from "react"

import { listPublicDonationRequests } from "@/lib/actions/donations"
import type { BackendPageResponse, PublicDonationRequest } from "@/lib/types"

export function usePublicDonationRequests(page: number, limit = 9) {
  const [refreshIndex, setRefreshIndex] = useState(0)
  const [state, setState] = useState<{
    key: string
    page?: BackendPageResponse<PublicDonationRequest>
    error?: string
  } | null>(null)

  const key = `${page}|${limit}|${refreshIndex}`

  useEffect(() => {
    let active = true
    listPublicDonationRequests({ page, limit }).then((result) => {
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
  }, [key, page, limit])

  const current = state?.key === key ? state : null

  return {
    data: current?.page,
    loading: !current,
    error: current?.error,
    refresh: () => setRefreshIndex((value) => value + 1),
  }
}
