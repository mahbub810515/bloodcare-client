import { SignJWT, jwtVerify } from "jose"

import {
  BLOOD_GROUPS,
  USER_ROLES,
  USER_STATUSES,
  type BloodGroup,
  type UserRole,
  type UserStatus,
} from "@/lib/constants"
import type { User } from "@/lib/types"

const JWT_ALGORITHM = "HS256"
const JWT_ISSUER = "bloodcare"
const JWT_AUDIENCE = "bloodcare-api"
const DEFAULT_EXPIRATION = "1h"

export type AuthTokenClaims = {
  sub: string
  role: UserRole
  status: UserStatus
  email: string
  name: string
  image: string | null
  bloodGroup: BloodGroup
  district: string
  upazila: string
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim()
  if (!secret) {
    throw new Error("JWT_SECRET is not configured")
  }
  return new TextEncoder().encode(secret)
}

function getJwtExpiration(): string {
  return process.env.JWT_EXPIRES_IN?.trim() || DEFAULT_EXPIRATION
}

function isOptionalString(value: unknown): value is string | null | undefined {
  return (
    value === undefined || value === null || typeof value === "string"
  )
}

export async function signAuthToken(user: User): Promise<string> {
  return new SignJWT({
    role: user.role,
    status: user.status,
    email: user.email,
    name: user.name,
    image: user.image,
    bloodGroup: user.bloodGroup,
    district: user.district,
    upazila: user.upazila,
  })
    .setProtectedHeader({ alg: JWT_ALGORITHM, typ: "JWT" })
    .setSubject(user.id)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(getJwtExpiration())
    .sign(getJwtSecret())
}

export async function verifyAuthToken(
  token: string
): Promise<AuthTokenClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: [JWT_ALGORITHM],
    })

    if (typeof payload.sub !== "string" || !payload.sub) return null

    if (
      typeof payload.role !== "string" ||
      !(USER_ROLES as readonly string[]).includes(payload.role)
    ) {
      return null
    }

    if (
      typeof payload.status !== "string" ||
      !(USER_STATUSES as readonly string[]).includes(payload.status)
    ) {
      return null
    }

    if (
      typeof payload.bloodGroup !== "string" ||
      !(BLOOD_GROUPS as readonly string[]).includes(payload.bloodGroup)
    ) {
      return null
    }

    if (
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.district !== "string" ||
      typeof payload.upazila !== "string" ||
      !isOptionalString(payload.image)
    ) {
      return null
    }

    return {
      sub: payload.sub,
      role: payload.role as UserRole,
      status: payload.status as UserStatus,
      email: payload.email,
      name: payload.name,
      image: payload.image ?? null,
      bloodGroup: payload.bloodGroup as BloodGroup,
      district: payload.district,
      upazila: payload.upazila,
    }
  } catch {
    return null
  }
}
