import { NextRequest, NextResponse } from "next/server"
import { ObjectId, type Filter } from "mongodb"

import { getDb } from "@/config/db"
import { getAuthUser, jsonError } from "@/lib/api-auth"
import {
  serializeDonationRequest,
  type DonationRequestDocument,
} from "@/lib/server/serializers"
import { validateDonationRequestPayload } from "@/lib/validation"

function parsePositiveInt(value: string | null, fallback: number) {
  if (!value) return fallback
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser()
    if (!user) return jsonError("Unauthorized", 401)

    const searchParams = request.nextUrl.searchParams
    const all = searchParams.get("all") === "true"
    const status = searchParams.get("status")

    if (
      status &&
      status !== "all" &&
      !["pending", "inprogress", "done", "canceled"].includes(status)
    ) {
      return jsonError("Invalid status filter", 400)
    }

    const filter: Filter<DonationRequestDocument> = {}

    if (all) {
      if (user.role !== "admin" && user.role !== "volunteer") {
        return jsonError("Forbidden", 403)
      }
    } else {
      filter.requesterId = user.id
    }

    if (status && status !== "all") {
      filter.status = status
    }

    const page = parsePositiveInt(searchParams.get("page"), 1)
    const limit = Math.min(parsePositiveInt(searchParams.get("limit"), 10), 50)

    const db = await getDb()
    const collection = db.collection<DonationRequestDocument>("donationRequests")
    const [docs, total] = await Promise.all([
      collection
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      collection.countDocuments(filter),
    ])

    return NextResponse.json({
      data: docs.map(serializeDonationRequest),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    })
  } catch (error) {
    console.error("Failed to fetch donation requests:", error)
    return jsonError("Failed to load donation requests", 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser()
    if (!user) return jsonError("Unauthorized", 401)
    if (user.status === "blocked") {
      return jsonError(
        "Your account is blocked. You cannot create donation requests.",
        403
      )
    }
    if (user.role === "volunteer") {
      return jsonError(
        "Volunteers cannot create donation requests on behalf of other users.",
        403
      )
    }

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return jsonError("Invalid request body", 400)
    }

    const result = validateDonationRequestPayload(body)
    if (result.error || !result.data) {
      return jsonError(result.error || "Invalid request body", 400)
    }

    const db = await getDb()
    const doc = {
      _id: new ObjectId(),
      ...result.data,
      requesterId: user.id,
      requesterName: user.name,
      requesterEmail: user.email,
      status: "pending" as const,
      donorId: null,
      donorName: null,
      donorEmail: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db
      .collection<DonationRequestDocument>("donationRequests")
      .insertOne(doc)

    return NextResponse.json(
      {
        data: serializeDonationRequest(doc),
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Failed to create donation request:", error)
    return jsonError("Failed to create donation request", 500)
  }
}
