import { NextResponse } from "next/server"

import { jsonError, withAuth } from "@/lib/api-auth"
import { getStripe } from "@/lib/stripe"

function resolveOrigin(request: Request, fallback: string): string {
  const headers = request.headers
  const origin = headers.get("origin")
  if (origin) return origin.replace(/\/+$/, "")

  const forwardedHost = headers.get("x-forwarded-host")
  const forwardedProto = headers.get("x-forwarded-proto")
  if (forwardedHost) {
    return `${forwardedProto ?? "https"}://${forwardedHost}`.replace(/\/+$/, "")
  }

  return (
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.trim() ||
    process.env.BETTER_AUTH_BASE_URL?.trim() ||
    fallback
  ).replace(/\/+$/, "")
}

function parseAmount(value: unknown): { amount?: number; error?: string } {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return { error: "Please enter a valid amount." }
  }
  if (value < 1) {
    return { error: "Amount must be at least $1." }
  }
  if (value > 1_000_000) {
    return { error: "Amount must be $1,000,000 or less." }
  }
  if (Math.abs(Math.round(value * 100) - value * 100) > 1e-6) {
    return { error: "Amount can have at most 2 decimal places." }
  }
  return { amount: value }
}

export const POST = withAuth(async (request, { user }) => {
  try {
    if (user.status === "blocked") {
      return jsonError("Your account is blocked. You cannot contribute.", 403)
    }

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return jsonError("Invalid request body", 400)
    }

    const rawAmount =
      typeof body === "object" && body !== null && "amount" in body
        ? (body as { amount?: unknown }).amount
        : undefined
    const parsed = parseAmount(rawAmount)
    if (parsed.error || parsed.amount === undefined) {
      return jsonError(parsed.error || "Invalid amount", 400)
    }

    const amount = parsed.amount
    const origin = resolveOrigin(request, request.nextUrl.origin)
    const stripe = getStripe()

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email || undefined,
      client_reference_id: user.id,
      metadata: {
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: Math.round(amount * 100),
            product_data: {
              name: "BloodCare Funding Contribution",
              description:
                "Contribution to support BloodCare blood donation services.",
            },
          },
        },
      ],
      success_url: `${origin}/funding/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/funding/cancel`,
    })

    if (!session.url) {
      return jsonError("Could not create a checkout session", 502)
    }

    return NextResponse.json(
      {
        success: true,
        message: "Checkout session created",
        data: {
          sessionId: session.id,
          url: session.url,
          amount,
        },
        meta: {},
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Failed to create Stripe checkout session:", error)
    return jsonError(
      "Could not start checkout. Please verify Stripe configuration and try again.",
      500
    )
  }
})
