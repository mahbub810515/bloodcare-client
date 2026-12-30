import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"

import { getDb } from "@/config/db"
import { jsonError, parseObjectId, withAuth } from "@/lib/api-auth"
import {
  serializeDonationRequest,
  type DonationRequestDocument,
} from "@/lib/server/serializers"
import { validateDonationRequestPayload } from "@/lib/validation"

type Params = { id: string }

export const GET = withAuth<Params>(
  async (_request, { params, user }) => {
    try {
      const { id } = await params
      const objectId = parseObjectId(id)
      if (!objectId) return jsonError("Donation request not found", 404)

      const db = await getDb()
      const doc = await db
        .collection<DonationRequestDocument>("donationRequests")
        .findOne({ _id: objectId })
      if (!doc) return jsonError("Donation request not found", 404)

      const isOwner = doc.requesterId === user.id
      const isAssignedDonor = doc.donorId === user.id
      const isStaff = user.role === "admin" || user.role === "volunteer"
      if (!isOwner && !isAssignedDonor && !isStaff && doc.status !== "pending") {
        return jsonError("Forbidden", 403)
      }

      return NextResponse.json({ data: serializeDonationRequest(doc) })
    } catch (error) {
      console.error("Failed to fetch donation request:", error)
      return jsonError("Failed to load donation request", 500)
    }
  }
)

export const PATCH = withAuth<Params>(
  async (request, { params, user }) => {
    try {
      const { id } = await params
      const objectId = parseObjectId(id)
      if (!objectId) return jsonError("Donation request not found", 404)

      let body: unknown
      try {
        body = await request.json()
      } catch {
        return jsonError("Invalid request body", 400)
      }
      if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return jsonError("Invalid request body", 400)
      }

      const payload = body as Record<string, unknown>
      const db = await getDb()
      const collection = db.collection<DonationRequestDocument>(
        "donationRequests"
      )
      const existing = await collection.findOne({ _id: objectId })
      if (!existing) return jsonError("Donation request not found", 404)

      const isOwner = existing.requesterId === user.id

      if (payload.action !== undefined) {
        if (payload.action !== "donate") {
          return jsonError("Unsupported action", 400)
        }
        if (user.status === "blocked") {
          return jsonError("Your account is blocked", 403)
        }
        if (user.role !== "donor") {
          return jsonError("Only donors can accept donation requests", 403)
        }
        if (isOwner) {
          return jsonError("You cannot accept your own donation request", 400)
        }
        if (existing.status !== "pending") {
          return jsonError("Only pending requests can be donated to", 400)
        }

        const updated = await collection.findOneAndUpdate(
          { _id: objectId, status: "pending", donorId: null },
          {
            $set: {
              status: "inprogress",
              donorId: user.id,
              donorName: user.name,
              donorEmail: user.email,
              updatedAt: new Date(),
            },
          },
          { returnDocument: "after" }
        )
        if (!updated) {
          return jsonError("Request is no longer pending", 400)
        }

        return NextResponse.json({ data: serializeDonationRequest(updated) })
      }

      if (payload.status !== undefined) {
        if (payload.status !== "done" && payload.status !== "canceled") {
          return jsonError(
            "Status can only be changed to done or canceled",
            400
          )
        }
        if (user.role === "donor" && !isOwner) {
          return jsonError(
            "You can only manage your own donation requests",
            403
          )
        }
        if (existing.status !== "inprogress") {
          return jsonError(
            "Only in-progress requests can be marked done or canceled",
            400
          )
        }

        const updated = await collection.findOneAndUpdate(
          { _id: objectId, status: "inprogress" },
          {
            $set: {
              status: payload.status,
              updatedAt: new Date(),
            },
          },
          { returnDocument: "after" }
        )
        if (!updated) {
          return jsonError("Request status has changed", 400)
        }

        return NextResponse.json({ data: serializeDonationRequest(updated) })
      }

      if (user.role === "volunteer") {
        return jsonError("Volunteers can only update donation status", 403)
      }
      if (user.role !== "admin" && !(user.role === "donor" && isOwner)) {
        return jsonError(
          "You can only manage your own donation requests",
          403
        )
      }

      const result = validateDonationRequestPayload(payload)
      if (result.error || !result.data) {
        return jsonError(result.error || "Invalid request body", 400)
      }

      const updated = await collection.findOneAndUpdate(
        { _id: objectId },
        {
          $set: {
            ...result.data,
            updatedAt: new Date(),
          },
        },
        { returnDocument: "after" }
      )
      if (!updated) return jsonError("Donation request not found", 404)

      return NextResponse.json({ data: serializeDonationRequest(updated) })
    } catch (error) {
      console.error("Failed to update donation request:", error)
      return jsonError("Failed to update donation request", 500)
    }
  }
)

export const DELETE = withAuth<Params>(
  async (_request, { params, user }) => {
    try {
      if (user.role === "volunteer") {
        return jsonError("Volunteers cannot delete donation requests", 403)
      }

      const { id } = await params
      const objectId: ObjectId | null = parseObjectId(id)
      if (!objectId) return jsonError("Donation request not found", 404)

      const db = await getDb()
      const collection = db.collection<DonationRequestDocument>(
        "donationRequests"
      )
      const existing = await collection.findOne({ _id: objectId })
      if (!existing) return jsonError("Donation request not found", 404)

      if (user.role === "donor" && existing.requesterId !== user.id) {
        return jsonError(
          "You can only delete your own donation requests",
          403
        )
      }
      if (user.role !== "admin" && user.role !== "donor") {
        return jsonError("Forbidden", 403)
      }

      await collection.deleteOne({ _id: objectId })
      return NextResponse.json({ success: true })
    } catch (error) {
      console.error("Failed to delete donation request:", error)
      return jsonError("Failed to delete donation request", 500)
    }
  }
)
