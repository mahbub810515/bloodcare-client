import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { getDb } from "@/config/db"
import { jsonError, parseObjectId } from "@/lib/api-auth"
import { auth } from "@/lib/auth"
import { signAuthToken } from "@/lib/jwt"
import {
  serializeUser,
  type UserDocument,
} from "@/lib/server/serializers"

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session?.user?.id) return jsonError("Unauthorized", 401)

    const objectId = parseObjectId(session.user.id)
    if (!objectId) return jsonError("Unauthorized", 401)

    const db = await getDb()
    const doc = await db
      .collection<UserDocument>("user")
      .findOne({ _id: objectId })

    if (!doc) return jsonError("Unauthorized", 401)

    const token = await signAuthToken(serializeUser(doc))

    return NextResponse.json(
      { token },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("Failed to create auth token:", error)
    return jsonError("Failed to create authentication token", 500)
  }
}
