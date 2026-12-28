import { headers } from "next/headers"
import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"

import { getDb } from "@/config/db"
import { auth } from "@/lib/auth"
import {
  serializeUser,
  type UserDocument,
} from "@/lib/server/serializers"
import type { User } from "@/lib/types"

export function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status })
}

export function parseObjectId(value: string): ObjectId | null {
  if (!/^[a-f\d]{24}$/i.test(value)) return null
  try {
    return new ObjectId(value)
  } catch {
    return null
  }
}

export async function getAuthUser(): Promise<User | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user?.id) return null

  const objectId = parseObjectId(session.user.id)
  if (!objectId) return null

  const db = await getDb()
  const doc = await db
    .collection<UserDocument>("user")
    .findOne({ _id: objectId })

  if (!doc) return null

  return serializeUser(doc)
}
