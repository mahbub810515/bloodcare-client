import { ObjectId, type Collection, type Db } from "mongodb"
import type Stripe from "stripe"

import { getDb } from "@/config/db"
import type { PaymentStatus } from "@/lib/constants"
import { getStripe } from "@/lib/stripe"
import type { FundingRecord } from "@/lib/types"

export type FundingDocument = {
  _id?: ObjectId
  userId?: string
  userName?: string
  userEmail?: string
  amount?: number
  currency?: string
  transactionId?: string
  stripeSessionId?: string
  paymentStatus?: string
  createdAt?: Date | string
  updatedAt?: Date | string
}

const PAYMENT_STATUSES: readonly string[] = [
  "pending",
  "paid",
  "failed",
  "success",
  "succeeded",
]

function normalizePaymentStatus(value: unknown): PaymentStatus {
  return typeof value === "string" && PAYMENT_STATUSES.includes(value)
    ? (value as PaymentStatus)
    : "pending"
}

function toIso(value: Date | string | null | undefined): string | null {
  if (value instanceof Date) return value.toISOString()
  if (typeof value === "string") return value
  return null
}

export function serializeFundingRecord(doc: FundingDocument): FundingRecord {
  return {
    id: doc._id?.toString() ?? doc.transactionId ?? doc.stripeSessionId ?? "",
    userId: doc.userId ?? "",
    userName: doc.userName ?? "",
    userEmail: doc.userEmail ?? "",
    amount: typeof doc.amount === "number" ? doc.amount : 0,
    transactionId: doc.transactionId ?? doc.stripeSessionId ?? "",
    paymentStatus: normalizePaymentStatus(doc.paymentStatus),
    createdAt: toIso(doc.createdAt),
  }
}

let fundingIndexPromise: Promise<unknown> | null = null

function ensureFundingIndexes(collection: Collection<FundingDocument>) {
  if (!fundingIndexPromise) {
    fundingIndexPromise = collection
      .createIndex(
        { stripeSessionId: 1 },
        {
          name: "stripeSessionId_unique",
          unique: true,
          partialFilterExpression: { stripeSessionId: { $type: "string" } },
        }
      )
      .catch((error: unknown) => {
        fundingIndexPromise = null
        console.error("Failed to create funding index:", error)
      })
  }
  return fundingIndexPromise
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  )
}

export async function recordFundingSession(
  session: Stripe.Checkout.Session
): Promise<FundingRecord | null> {
  if (session.payment_status !== "paid") return null

  const amountTotal = session.amount_total ?? 0
  if (amountTotal <= 0) return null

  const userId = session.metadata?.userId || session.client_reference_id || ""
  if (!userId) return null

  const db: Db = await getDb()
  const collection = db.collection<FundingDocument>("funding")
  await ensureFundingIndexes(collection)

  const transactionId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.id
  const now = new Date()
  const doc: FundingDocument = {
    _id: new ObjectId(),
    userId,
    userName:
      session.metadata?.userName || session.customer_details?.name || "",
    userEmail:
      session.metadata?.userEmail ||
      session.customer_details?.email ||
      session.customer_email ||
      "",
    amount: amountTotal / 100,
    currency: session.currency ?? "usd",
    transactionId,
    stripeSessionId: session.id,
    paymentStatus: "paid",
    createdAt: now,
    updatedAt: now,
  }

  try {
    await collection.updateOne(
      { stripeSessionId: session.id },
      { $setOnInsert: doc },
      { upsert: true }
    )
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error
  }

  const stored = await collection.findOne({ stripeSessionId: session.id })
  return stored ? serializeFundingRecord(stored) : null
}

export async function confirmFundingSession(
  sessionId: string
): Promise<Stripe.Checkout.Session> {
  const session = await getStripe().checkout.sessions.retrieve(sessionId)
  if (session.payment_status === "paid") {
    await recordFundingSession(session)
  }
  return session
}
