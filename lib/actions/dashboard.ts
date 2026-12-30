"use server"

import { serverApiFetch, toActionError } from "@/lib/server/api"
import type { ActionResult, DashboardStats } from "@/lib/types"

type RawDashboardStats = {
  totalDonors?: number
  totalFunding?: number
  totalFundingTransactions?: number
  totalDonationRequests?: number
  totalRequests?: number
}

export async function getDashboardStats(): Promise<
  ActionResult<DashboardStats>
> {
  try {
    const response = await serverApiFetch<RawDashboardStats>(
      "/dashboard/stats",
      { auth: true }
    )
    const stats = response.data ?? {}
    return {
      success: true,
      data: {
        totalDonors: stats.totalDonors ?? 0,
        totalFunding: stats.totalFunding ?? 0,
        totalFundingTransactions: stats.totalFundingTransactions ?? 0,
        totalRequests:
          stats.totalDonationRequests ?? stats.totalRequests ?? 0,
      },
    }
  } catch (error) {
    return toActionError(error)
  }
}
