import { NextResponse } from "next/server"
import type { Filter } from "mongodb"

import { getDb } from "@/config/db"
import { jsonError } from "@/lib/api-auth"
import {
  serializePublicDonor,
  type UserDocument,
} from "@/lib/server/serializers"
import { validateDonorSearchFilters } from "@/lib/validation"

export async function GET(request: Request) {
  try {
    const searchParams = new URL(request.url).searchParams
    const result = validateDonorSearchFilters({
      bloodGroup: searchParams.get("bloodGroup") ?? "",
      district: searchParams.get("district") ?? "",
      upazila: searchParams.get("upazila") ?? "",
    })

    if (result.error || !result.data) {
      return jsonError(result.error || "Invalid search filters", 400)
    }

    const filter: Filter<UserDocument> = {
      bloodGroup: result.data.bloodGroup,
      district: result.data.district,
      upazila: result.data.upazila,
      status: { $ne: "blocked" },
      $or: [{ role: "donor" }, { role: { $exists: false } }],
    }

    const db = await getDb()
    const donors = await db
      .collection<UserDocument>("user")
      .find(filter)
      .sort({ name: 1 })
      .toArray()

    return NextResponse.json(
      {
        data: donors.map(serializePublicDonor),
        total: donors.length,
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("Failed to search donors:", error)
    return jsonError("Failed to search donors", 500)
  }
}
