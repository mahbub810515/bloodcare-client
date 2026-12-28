import { NextRequest, NextResponse } from "next/server"
import type { Filter } from "mongodb"

import { getDb } from "@/config/db"
import { getAuthUser, jsonError } from "@/lib/api-auth"
import {
  serializeUser,
  type UserDocument,
} from "@/lib/server/serializers"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser()
    if (!user) return jsonError("Unauthorized", 401)
    if (user.role !== "admin") return jsonError("Forbidden", 403)

    const status = request.nextUrl.searchParams.get("status") ?? "all"
    if (!["all", "active", "blocked"].includes(status)) {
      return jsonError("Invalid status filter", 400)
    }

    let filter: Filter<UserDocument> = {}
    if (status === "blocked") {
      filter = { status: "blocked" }
    } else if (status === "active") {
      filter = { status: { $ne: "blocked" } }
    }

    const db = await getDb()
    const users = await db
      .collection<UserDocument>("user")
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ data: users.map(serializeUser) })
  } catch (error) {
    console.error("Failed to fetch users:", error)
    return jsonError("Failed to load users", 500)
  }
}
