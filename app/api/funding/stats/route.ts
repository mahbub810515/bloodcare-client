import { NextResponse } from "next/server"

import { getDb } from "@/config/db"
import { jsonError, withRole } from "@/lib/api-auth"
import { PAID_PAYMENT_STATUSES } from "@/lib/constants"

export const GET = withRole(["admin", "volunteer"], async () => {
  try {
    const db = await getDb()
    const result = await db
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
      .toArray()

    return NextResponse.json({
      success: true,
      message: "Funding statistics loaded",
      data: {
        totalFunding: result[0]?.total ?? 0,
        successfulTransactions: result[0]?.transactions ?? 0,
      },
      meta: {},
    })
  } catch (error) {
    console.error("Failed to fetch funding statistics:", error)
    return jsonError("Failed to load funding statistics", 500)
  }
})
