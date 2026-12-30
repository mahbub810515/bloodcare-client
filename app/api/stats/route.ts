import { NextResponse } from "next/server"

import { getDb } from "@/config/db"
import { jsonError, withRole } from "@/lib/api-auth"
import { PAID_PAYMENT_STATUSES } from "@/lib/constants"

export const GET = withRole(["admin", "volunteer"], async () => {
  try {
    const db = await getDb()
    const [totalDonors, totalRequests, fundingResult] = await Promise.all([
      db.collection("user").countDocuments({ role: "donor" }),
      db.collection("donationRequests").countDocuments({}),
      db
        .collection<{ amount?: number; paymentStatus?: string }>("funding")
        .aggregate<{ total: number; transactions: number }>([
          { $match: { paymentStatus: { $in: [...PAID_PAYMENT_STATUSES] } } },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
              transactions: { $sum: 1 },
            },
          },
        ])
        .toArray(),
    ])

    const totalFunding = fundingResult[0]?.total ?? 0
    const totalFundingTransactions = fundingResult[0]?.transactions ?? 0

    return NextResponse.json({
      data: {
        totalDonors,
        totalFunding,
        totalFundingTransactions,
        totalRequests,
      },
    })
  } catch (error) {
    console.error("Failed to load dashboard statistics:", error)
    return jsonError("Failed to load dashboard statistics", 500)
  }
})
