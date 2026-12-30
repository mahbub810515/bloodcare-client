"use server"

import { serverApiFetch, toActionError } from "@/lib/server/api"
import { toFundingRecord, type RawFunding } from "@/lib/server/normalizers"
import type {
  ActionResult,
  BackendPageResponse,
  FundingRecord,
  FundingStats,
  PaginationMeta,
} from "@/lib/types"

type FundingHistoryInput = {
  page?: number
  limit?: number
  sortBy?: "createdAt" | "amount"
  sortOrder?: "asc" | "desc"
}

type CheckoutSession = {
  sessionId: string
  url: string
  amount: number
}

type ConfirmFundingResult = {
  sessionId: string
  paymentStatus: string
  amount: number
  paid: boolean
}

export async function getFundingHistory({
  page = 1,
  limit = 8,
  sortBy = "createdAt",
  sortOrder = "desc",
}: FundingHistoryInput = {}): Promise<
  ActionResult<BackendPageResponse<FundingRecord>>
> {
  try {
    const response = await serverApiFetch<RawFunding[]>("/funding", {
      auth: true,
      query: { page, limit, sortBy, sortOrder },
    })
    const records = (response.data ?? []).map(toFundingRecord)
    const meta = response.meta
    const total = typeof meta?.total === "number" ? meta.total : records.length
    const pagination: PaginationMeta = {
      page: typeof meta?.page === "number" ? meta.page : page,
      limit: typeof meta?.limit === "number" ? meta.limit : limit,
      total,
      totalPages:
        typeof meta?.totalPages === "number"
          ? meta.totalPages
          : Math.max(1, Math.ceil(total / limit)),
    }

    return {
      success: true,
      data: {
        success: true,
        message: response.message,
        data: records,
        meta: pagination,
      },
    }
  } catch (error) {
    return toActionError(error)
  }
}

export async function getFundingStats(): Promise<ActionResult<FundingStats>> {
  try {
    const response = await serverApiFetch<FundingStats>("/funding/stats", {
      auth: true,
    })
    return {
      success: true,
      data: {
        totalFunding: response.data?.totalFunding ?? 0,
        successfulTransactions:
          response.data?.successfulTransactions ?? 0,
      },
    }
  } catch (error) {
    return toActionError(error)
  }
}

export async function createCheckoutSession(
  amount: number
): Promise<ActionResult<CheckoutSession>> {
  try {
    const response = await serverApiFetch<CheckoutSession>("/funding/checkout", {
      method: "POST",
      auth: true,
      body: { amount },
    })
    return { success: true, data: response.data }
  } catch (error) {
    return toActionError(error)
  }
}

export async function confirmFundingPayment(
  sessionId: string
): Promise<ActionResult<ConfirmFundingResult>> {
  try {
    const response = await serverApiFetch<ConfirmFundingResult>(
      "/funding/confirm",
      {
        method: "POST",
        auth: true,
        body: { sessionId },
      }
    )
    return { success: true, data: response.data }
  } catch (error) {
    return toActionError(error)
  }
}
