import { headers } from "next/headers"
import { NextResponse, type NextRequest } from "next/server"
import { ObjectId } from "mongodb"

import { getDb } from "@/config/db"
import type { UserRole } from "@/lib/constants"
import { verifyAuthToken } from "@/lib/jwt"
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

export function extractBearerToken(
  authorization: string | null | undefined
): string | null {
  if (!authorization) return null
  const match = authorization.match(/^Bearer\s+(.+)$/i)
  if (!match?.[1]) return null
  const token = match[1].trim()
  return token || null
}

export async function getUserFromToken(token: string): Promise<User | null> {
  const claims = await verifyAuthToken(token)
  if (!claims) return null

  const objectId = parseObjectId(claims.sub)
  if (!objectId) return null

  const db = await getDb()
  const doc = await db
    .collection<UserDocument>("user")
    .findOne({ _id: objectId })

  if (!doc) return null

  const user = serializeUser(doc)
  if (user.role !== claims.role) return null

  return { ...user, role: claims.role }
}

export async function getAuthUserFromRequest(
  request: Request
): Promise<User | null> {
  const token = extractBearerToken(request.headers.get("authorization"))
  if (!token) return null
  return getUserFromToken(token)
}

export async function getAuthUser(): Promise<User | null> {
  const requestHeaders = await headers()
  const token = extractBearerToken(requestHeaders.get("authorization"))
  if (!token) return null
  return getUserFromToken(token)
}

export type AuthenticatedRouteContext<TParams> = {
  params: Promise<TParams>
  user: User
}

type AuthenticatedHandler<TParams> = (
  request: NextRequest,
  context: AuthenticatedRouteContext<TParams>
) => Promise<NextResponse>

export function withAuth<TParams = Record<string, never>>(
  handler: AuthenticatedHandler<TParams>
) {
  return async (
    request: NextRequest,
    context?: { params: Promise<TParams> }
  ): Promise<NextResponse> => {
    let user: User | null
    try {
      user = await getAuthUserFromRequest(request)
    } catch (error) {
      console.error("Failed to verify authentication token:", error)
      return jsonError("Authentication failed", 500)
    }

    if (!user) return jsonError("Unauthorized", 401)

    return handler(request, {
      params: context?.params ?? Promise.resolve({} as TParams),
      user,
    })
  }
}

export function withRole<TParams = Record<string, never>>(
  roles: readonly UserRole[],
  handler: AuthenticatedHandler<TParams>
) {
  return withAuth<TParams>((request, context) => {
    if (!roles.includes(context.user.role)) {
      return Promise.resolve(jsonError("Forbidden", 403))
    }
    return handler(request, context)
  })
}

export function withAdmin<TParams = Record<string, never>>(
  handler: AuthenticatedHandler<TParams>
) {
  return withRole<TParams>(["admin"], handler)
}

export function withDonor<TParams = Record<string, never>>(
  handler: AuthenticatedHandler<TParams>
) {
  return withRole<TParams>(["donor"], handler)
}

export function withVolunteer<TParams = Record<string, never>>(
  handler: AuthenticatedHandler<TParams>
) {
  return withRole<TParams>(["volunteer"], handler)
}
