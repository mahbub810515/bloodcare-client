"use client"

import { useEffect, useState } from "react"

import { backendFetch } from "@/lib/backend-api"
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
    const params = new URLSearchParams({
      status: "pending",
      page: String(page),
      limit: String(limit),
    })

    backendFetch<BackendPageResponse<PublicDonationRequest>>(
      `/donations?${params.toString()}`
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
  }, [key, page, limit])

  const current = state?.key === key ? state : null

  return {
    data: current?.page,
    loading: !current,
    error: current?.error,
    refresh: () => setRefreshIndex((value) => value + 1),
  }
}
