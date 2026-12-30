"use server"

import { revalidatePath } from "next/cache"

import type { DonationStatus } from "@/lib/constants"
import { serverApiFetch, toActionError } from "@/lib/server/api"
import {
  toDonation,
  toPublicDonation,
  type RawDonation,
} from "@/lib/server/normalizers"
import type {
  ActionResult,
  BackendPageResponse,
  DonationRequest,
  DonationRequestPayload,
  DonationRequestsPage,
  PublicDonationRequest,
} from "@/lib/types"

type ListDonationRequestsInput = {
  scope: "mine" | "all"
  status?: string
  page?: number
  limit?: number
}

function revalidateDonationPaths(id?: string) {
  revalidatePath("/dashboard")
  revalidatePath("/dashboard/my-donation-requests")
  revalidatePath("/dashboard/all-blood-donation-request")
  revalidatePath("/donation-requests")
  if (id) {
    revalidatePath(`/dashboard/donation-requests/${id}`)
    revalidatePath(`/donation-requests/${id}`)
  }
}

export async function listDonationRequests({
  scope,
  status = "all",
  page = 1,
  limit = 10,
}: ListDonationRequestsInput): Promise<ActionResult<DonationRequestsPage>> {
  try {
    const path = scope === "mine" ? "/donations/my" : "/donations"
    const response = await serverApiFetch<RawDonation[]>(path, {
      auth: true,
      query: {
        status: status === "all" ? undefined : status,
        page,
        limit,
      },
    })
    const donations = (response.data ?? []).map(toDonation)
    const meta = response.meta
    const total = typeof meta?.total === "number" ? meta.total : donations.length

    return {
      success: true,
      data: {
        data: donations,
        total,
        page: typeof meta?.page === "number" ? meta.page : page,
        limit: typeof meta?.limit === "number" ? meta.limit : limit,
        totalPages:
          typeof meta?.totalPages === "number"
            ? meta.totalPages
            : Math.max(1, Math.ceil(total / limit)),
      },
    }
  } catch (error) {
    return toActionError(error)
  }
}

export async function listPublicDonationRequests({
  page = 1,
  limit = 9,
}: {
  page?: number
  limit?: number
} = {}): Promise<ActionResult<BackendPageResponse<PublicDonationRequest>>> {
  try {
    const response = await serverApiFetch<RawDonation[]>("/donations", {
      query: { status: "pending", page, limit },
    })
    const donations = (response.data ?? []).map(toPublicDonation)
    const meta = response.meta
    const total = typeof meta?.total === "number" ? meta.total : donations.length

    return {
      success: true,
      data: {
        success: true,
        message: response.message,
        data: donations,
        meta: {
          page: typeof meta?.page === "number" ? meta.page : page,
          limit: typeof meta?.limit === "number" ? meta.limit : limit,
          total,
          totalPages:
            typeof meta?.totalPages === "number"
              ? meta.totalPages
              : Math.max(1, Math.ceil(total / limit)),
        },
      },
    }
  } catch (error) {
    return toActionError(error)
  }
}

export async function getDonationRequest(
  id: string
): Promise<ActionResult<DonationRequest>> {
  try {
    const response = await serverApiFetch<RawDonation>(`/donations/${id}`, {
      auth: true,
    })
    return { success: true, data: toDonation(response.data) }
  } catch (error) {
    return toActionError(error)
  }
}

export async function createDonationRequest(
  payload: DonationRequestPayload
): Promise<ActionResult<DonationRequest>> {
  try {
    const response = await serverApiFetch<RawDonation>("/donations", {
      method: "POST",
      auth: true,
      body: payload,
    })
    revalidateDonationPaths()
    return { success: true, data: toDonation(response.data) }
  } catch (error) {
    return toActionError(error)
  }
}

export async function updateDonationRequest(
  id: string,
  payload: DonationRequestPayload
): Promise<ActionResult<DonationRequest>> {
  try {
    const response = await serverApiFetch<RawDonation>(`/donations/${id}`, {
      method: "PATCH",
      auth: true,
      body: payload,
    })
    revalidateDonationPaths(id)
    return { success: true, data: toDonation(response.data) }
  } catch (error) {
    return toActionError(error)
  }
}

export async function deleteDonationRequest(
  id: string
): Promise<ActionResult<{ deletedId: string }>> {
  try {
    const response = await serverApiFetch<{ deletedId: string }>(
      `/donations/${id}`,
      { method: "DELETE", auth: true }
    )
    revalidateDonationPaths(id)
    return { success: true, data: response.data }
  } catch (error) {
    return toActionError(error)
  }
}

export async function donateToRequest(
  id: string
): Promise<ActionResult<DonationRequest>> {
  try {
    const response = await serverApiFetch<RawDonation>(
      `/donations/${id}/donate`,
      { method: "PATCH", auth: true }
    )
    revalidateDonationPaths(id)
    return { success: true, data: toDonation(response.data) }
  } catch (error) {
    return toActionError(error)
  }
}

export async function updateDonationRequestStatus(
  id: string,
  status: Extract<DonationStatus, "done" | "canceled">
): Promise<ActionResult<DonationRequest>> {
  try {
    const response = await serverApiFetch<RawDonation>(
      `/donations/${id}/status`,
      { method: "PATCH", auth: true, body: { status } }
    )
    revalidateDonationPaths(id)
    return { success: true, data: toDonation(response.data) }
  } catch (error) {
    return toActionError(error)
  }
}
