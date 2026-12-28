import { NextResponse } from "next/server"

import { getDb } from "@/config/db"
import { getAuthUser, jsonError } from "@/lib/api-auth"

export async function GET() {
  try {
    const user = await getAuthUser()
    if (!user) return jsonError("Unauthorized", 401)
    if (user.role !== "admin" && user.role !== "volunteer") {
      return jsonError("Forbidden", 403)
    }

    const db = await getDb()
    const [totalDonors, totalRequests, fundingResult] = await Promise.all([
      db.collection("user").countDocuments({ role: "donor" }),
      db.collection("donationRequests").countDocuments({}),
      db
        .collection<{ amount?: number }>("funding")
        .aggregate<{ total: number }>([
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ])
        .toArray(),
    ])

    const totalFunding = fundingResult[0]?.total ?? 0

    return NextResponse.json({
      data: {
        totalDonors,
        totalFunding,
        totalRequests,
      },
    })
  } catch (error) {
    console.error("Failed to load dashboard statistics:", error)
    return jsonError("Failed to load dashboard statistics", 500)
  }
}
