import { NextResponse } from "next/server"
import type { Filter, Sort } from "mongodb"

import { getDb } from "@/config/db"
import { jsonError, withAuth } from "@/lib/api-auth"
import {
  serializeFundingRecord,
  type FundingDocument,
} from "@/lib/server/funding"

function parsePositiveInt(value: string | null, fallback: number) {
  if (!value) return fallback
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export const GET = withAuth(async (request, { user }) => {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parsePositiveInt(searchParams.get("page"), 1)
    const limit = Math.min(parsePositiveInt(searchParams.get("limit"), 8), 50)

    const sortByParam = searchParams.get("sortBy")
    const sortBy = sortByParam === "amount" ? "amount" : "createdAt"
    const sortOrder = searchParams.get("sortOrder") === "asc" ? 1 : -1
    const sort: Sort = { [sortBy]: sortOrder, _id: -1 }

    const filter: Filter<FundingDocument> = {}
    if (user.role !== "admin" && user.role !== "volunteer") {
      filter.userId = user.id
    }

    const db = await getDb()
    const collection = db.collection<FundingDocument>("funding")
    const [docs, total] = await Promise.all([
      collection
        .find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      collection.countDocuments(filter),
    ])

    return NextResponse.json({
      success: true,
      message: "Funding records loaded",
      data: docs.map(serializeFundingRecord),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    })
  } catch (error) {
    console.error("Failed to fetch funding records:", error)
    return jsonError("Failed to load funding records", 500)
  }
})
