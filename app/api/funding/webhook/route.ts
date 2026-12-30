import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import type Stripe from "stripe"

import { jsonError } from "@/lib/api-auth"
import { recordFundingSession } from "@/lib/server/funding"
import { getStripe } from "@/lib/stripe"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  if (!webhookSecret) {
    return jsonError("Stripe webhook secret is not configured", 503)
  }

  const signature = request.headers.get("stripe-signature")
  if (!signature) {
    return jsonError("Missing Stripe signature", 400)
  }

  let event: Stripe.Event
  try {
    const payload = await request.text()
    event = getStripe().webhooks.constructEvent(
      payload,
      signature,
      webhookSecret
    )
  } catch (error) {
    console.error("Invalid Stripe webhook signature:", error)
    return jsonError("Invalid webhook signature", 400)
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      await recordFundingSession(event.data.object)
    }
  } catch (error) {
    console.error("Failed to process Stripe webhook event:", error)
    return jsonError("Failed to process webhook event", 500)
  }

  return NextResponse.json({ received: true })
}
