import { NextRequest, NextResponse } from "next/server"

import { getDb } from "@/config/db"
import { getAuthUser, jsonError, parseObjectId } from "@/lib/api-auth"
import { isValidRole, isValidUserStatus } from "@/lib/validation"
import {
  serializeUser,
  type UserDocument,
} from "@/lib/server/serializers"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthUser()
    if (!admin) return jsonError("Unauthorized", 401)
    if (admin.role !== "admin") return jsonError("Forbidden", 403)

    const { id } = await params
    const objectId = parseObjectId(id)
    if (!objectId) return jsonError("User not found", 404)

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return jsonError("Invalid request body", 400)
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return jsonError("Invalid request body", 400)
    }

    const payload = body as { role?: unknown; status?: unknown }
    if (payload.role === undefined && payload.status === undefined) {
      return jsonError("No changes provided", 400)
    }

    const db = await getDb()
    const users = db.collection<UserDocument>("user")
    const target = await users.findOne({ _id: objectId })
    if (!target) return jsonError("User not found", 404)

    const updates: Record<string, unknown> = { updatedAt: new Date() }
    const targetIsSelf = admin.id === target._id.toString()

    if (payload.role !== undefined) {
      if (!isValidRole(payload.role)) {
        return jsonError("Invalid role", 400)
      }
      if (targetIsSelf) {
        return jsonError("You cannot change your own role", 403)
      }

      const currentRole = target.role ?? "donor"
      if (payload.role !== currentRole) {
        const allowed =
          (currentRole === "donor" &&
            (payload.role === "volunteer" || payload.role === "admin")) ||
          (currentRole === "volunteer" && payload.role === "admin")

        if (!allowed) {
          return jsonError("This role change is not allowed", 403)
        }
      }
      updates.role = payload.role
    }

    if (payload.status !== undefined) {
      if (!isValidUserStatus(payload.status)) {
        return jsonError("Invalid user status", 400)
      }
      if (targetIsSelf) {
        return jsonError("You cannot change your own account status", 403)
      }
      updates.status = payload.status
    }

    const updated = await users.findOneAndUpdate(
      { _id: objectId },
      { $set: updates },
      { returnDocument: "after" }
    )
    if (!updated) return jsonError("User not found", 404)

    return NextResponse.json({ data: serializeUser(updated) })
  } catch (error) {
    console.error("Failed to update user:", error)
    return jsonError("Failed to update user", 500)
  }
}
