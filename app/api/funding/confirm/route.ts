import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { jsonError } from "@/lib/api-auth"
import { confirmFundingSession } from "@/lib/server/funding"

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id")?.trim()
  if (!sessionId) {
    return jsonError("Missing checkout session id", 400)
  }

  try {
    const session = await confirmFundingSession(sessionId)

    return NextResponse.json({
      success: true,
      message: "Checkout session retrieved",
      data: {
        sessionId: session.id,
        paymentStatus: session.payment_status,
        amount: (session.amount_total ?? 0) / 100,
        paid: session.payment_status === "paid",
      },
      meta: {},
    })
  } catch (error) {
    console.error("Failed to confirm Stripe checkout session:", error)
    return jsonError("Could not verify payment session", 500)
  }
}
