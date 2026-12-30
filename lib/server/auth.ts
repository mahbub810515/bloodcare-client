import { ObjectId } from "mongodb"
import { headers } from "next/headers"

import { getDb } from "@/config/db"
import { auth } from "@/lib/auth"
import { signAuthToken } from "@/lib/jwt"
import {
  serializeUser,
  type UserDocument,
} from "@/lib/server/serializers"

function parseObjectId(value: string): ObjectId | null {
  if (!/^[a-f\d]{24}$/i.test(value)) return null
  try {
    return new ObjectId(value)
  } catch {
    return null
  }
}

export async function getAuthToken(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user?.id) return null

  const objectId = parseObjectId(session.user.id)
  if (!objectId) return null

  const db = await getDb()
  const doc = await db
    .collection<UserDocument>("user")
    .findOne({ _id: objectId })
  if (!doc) return null

  return signAuthToken(serializeUser(doc))
}
