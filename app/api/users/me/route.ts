import { NextRequest, NextResponse } from "next/server"

import { getDb } from "@/config/db"
import { getAuthUser, jsonError, parseObjectId } from "@/lib/api-auth"
import {
  serializeUser,
  type UserDocument,
} from "@/lib/server/serializers"
import { validateProfilePayload } from "@/lib/validation"

export async function GET() {
  try {
    const user = await getAuthUser()
    if (!user) return jsonError("Unauthorized", 401)

    return NextResponse.json({ data: user })
  } catch (error) {
    console.error("Failed to fetch profile:", error)
    return jsonError("Failed to load profile", 500)
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser()
    if (!user) return jsonError("Unauthorized", 401)

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return jsonError("Invalid request body", 400)
    }

    const result = validateProfilePayload(body)
    if (result.error || !result.data) {
      return jsonError(result.error || "Invalid request body", 400)
    }

    const objectId = parseObjectId(user.id)
    if (!objectId) return jsonError("User not found", 404)

    const db = await getDb()
    const update: Record<string, unknown> = {
      name: result.data.name,
      bloodGroup: result.data.bloodGroup,
      district: result.data.district,
      upazila: result.data.upazila,
      updatedAt: new Date(),
    }

    if (result.data.image !== undefined) {
      update.image = result.data.image
    }

    const updated = await db
      .collection<UserDocument>("user")
      .findOneAndUpdate(
        { _id: objectId },
        { $set: update },
        { returnDocument: "after" }
      )

    if (!updated) return jsonError("User not found", 404)

    return NextResponse.json({ data: serializeUser(updated) })
  } catch (error) {
    console.error("Failed to update profile:", error)
    return jsonError("Failed to update profile", 500)
  }
}
