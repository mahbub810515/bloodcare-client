"use server"

import { revalidatePath } from "next/cache"

import type { UserRole, UserStatus } from "@/lib/constants"
import { serverApiFetch, toActionError } from "@/lib/server/api"
import {
  toPublicDonor,
  toUser,
  type RawDonor,
  type RawUser,
} from "@/lib/server/normalizers"
import type {
  ActionResult,
  DonorSearchFilters,
  DonorSearchResponse,
  ProfilePayload,
  User,
} from "@/lib/types"

export async function getCurrentUser(): Promise<ActionResult<User>> {
  try {
    const response = await serverApiFetch<RawUser>("/users/me", {
      auth: true,
    })
    return { success: true, data: toUser(response.data) }
  } catch (error) {
    return toActionError(error)
  }
}

export async function updateCurrentUser(
  payload: ProfilePayload
): Promise<ActionResult<User>> {
  try {
    const response = await serverApiFetch<RawUser>("/users/profile", {
      method: "PATCH",
      auth: true,
      body: payload,
    })
    revalidatePath("/dashboard")
    revalidatePath("/dashboard/profile")
    return { success: true, data: toUser(response.data) }
  } catch (error) {
    return toActionError(error)
  }
}

export async function listUsers(
  status: "all" | UserStatus = "all"
): Promise<ActionResult<User[]>> {
  try {
    const response = await serverApiFetch<RawUser[]>("/users", {
      auth: true,
      query: {
        status: status === "all" ? undefined : status,
        page: 1,
        limit: 100,
      },
    })
    return { success: true, data: (response.data ?? []).map(toUser) }
  } catch (error) {
    return toActionError(error)
  }
}

export async function updateUserAccount(
  id: string,
  updates: { role?: UserRole; status?: UserStatus }
): Promise<ActionResult<User>> {
  try {
    let response: Awaited<ReturnType<typeof serverApiFetch<RawUser>>> | null =
      null

    if (updates.role) {
      response = await serverApiFetch<RawUser>(`/users/${id}/role`, {
        method: "PATCH",
        auth: true,
        body: { role: updates.role },
      })
    }

    if (updates.status) {
      response = await serverApiFetch<RawUser>(`/users/${id}/status`, {
        method: "PATCH",
        auth: true,
        body: { status: updates.status },
      })
    }

    if (!response) {
      return {
        success: false,
        error: "No changes provided",
        status: 400,
      }
    }

    revalidatePath("/dashboard")
    revalidatePath("/dashboard/all-users")
    revalidatePath("/dashboard/profile")
    return { success: true, data: toUser(response.data) }
  } catch (error) {
    return toActionError(error)
  }
}

export async function searchDonors(
  filters: DonorSearchFilters
): Promise<ActionResult<DonorSearchResponse>> {
  try {
    const response = await serverApiFetch<RawDonor[]>("/users/search", {
      query: {
        bloodGroup: filters.bloodGroup,
        district: filters.district,
        upazila: filters.upazila,
        page: 1,
        limit: 100,
      },
    })
    const donors = (response.data ?? []).map(toPublicDonor)
    return {
      success: true,
      data: {
        data: donors,
        total: response.meta?.total ?? donors.length,
      },
    }
  } catch (error) {
    return toActionError(error)
  }
}
