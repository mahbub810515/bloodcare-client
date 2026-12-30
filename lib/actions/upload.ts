"use server"

import { toActionError } from "@/lib/server/api"
import type { ActionResult } from "@/lib/types"

const IMGBB_TIMEOUT_MS = 60_000
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

type ImgBBResponse = {
  success?: boolean
  data?: { url?: string }
  error?: { message?: string }
}

export async function uploadImage(
  file: File
): Promise<ActionResult<{ imageUrl: string }>> {
  try {
    if (!(file instanceof File)) {
      return { success: false, error: "Please select an image", status: 400 }
    }
    if (!file.type.startsWith("image/")) {
      return {
        success: false,
        error: "Only image files are allowed",
        status: 400,
      }
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return {
        success: false,
        error: "Image must be smaller than 5 MB",
        status: 400,
      }
    }

    const apiKey = process.env.IMGBB_API_KEY
    if (!apiKey) {
      return {
        success: false,
        error: "ImgBB API key is missing",
        status: 500,
      }
    }

    const uploadData = new FormData()
    uploadData.append("image", file)

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: uploadData,
        signal: AbortSignal.timeout(IMGBB_TIMEOUT_MS),
      }
    )

    const body = await response.text()
    let result: ImgBBResponse | null = null
    try {
      result = JSON.parse(body) as ImgBBResponse
    } catch {
      result = null
    }

    if (!response.ok || !result?.success) {
      const upstreamUnavailable = result === null && response.status >= 500
      return {
        success: false,
        error: upstreamUnavailable
          ? "Image hosting (ImgBB) is temporarily unavailable. Please try again later."
          : result?.error?.message || "Image upload failed",
        status: upstreamUnavailable ? 502 : 400,
      }
    }

    if (!result.data?.url) {
      return { success: false, error: "Image upload failed", status: 502 }
    }

    return { success: true, data: { imageUrl: result.data.url } }
  } catch (error) {
    const timedOut =
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    if (timedOut) {
      return {
        success: false,
        error:
          "Image hosting timed out. Please try again with a smaller image.",
        status: 502,
      }
    }
    return toActionError(error)
  }
}
