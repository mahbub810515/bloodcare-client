import districts from "@/data/districts.json"
import upazilas from "@/data/upazilas.json"

import {
  BLOOD_GROUPS,
  DONATION_STATUSES,
  USER_ROLES,
  USER_STATUSES,
  type BloodGroup,
  type UserRole,
  type UserStatus,
} from "@/lib/constants"
import type { DonationRequestPayload, ProfilePayload } from "@/lib/types"

type ValidationResult<T> = { data: T; error?: never } | { data?: never; error: string }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function requiredString(
  value: unknown,
  label: string,
  maxLength: number
): string | null {
  if (typeof value !== "string") return `${label} is required`
  const trimmed = value.trim()
  if (!trimmed) return `${label} is required`
  if (trimmed.length > maxLength) {
    return `${label} must be ${maxLength} characters or fewer`
  }
  return null
}

export function isValidBloodGroup(value: unknown): value is BloodGroup {
  return (
    typeof value === "string" &&
    (BLOOD_GROUPS as readonly string[]).includes(value)
  )
}

export function isValidRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" && (USER_ROLES as readonly string[]).includes(value)
  )
}

export function isValidUserStatus(value: unknown): value is UserStatus {
  return (
    typeof value === "string" &&
    (USER_STATUSES as readonly string[]).includes(value)
  )
}

export function isValidDonationStatus(value: unknown): boolean {
  return (
    typeof value === "string" &&
    (DONATION_STATUSES as readonly string[]).includes(value)
  )
}

function validateLocation(district: string, upazila: string): string | null {
  const districtRecord = districts.find((item) => item.name === district)
  if (!districtRecord) return "Please select a valid district"

  const upazilaRecord = upazilas.find(
    (item) => item.name === upazila && item.district_id === districtRecord.id
  )
  if (!upazilaRecord) return "Please select a valid upazila for the district"

  return null
}

function validateDate(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return "Donation date must be a valid date"
  }
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) {
    return "Donation date must be a valid date"
  }
  const [year, month, day] = value.split("-").map(Number)
  if (
    date.getFullYear() !== year ||
    date.getMonth() + 1 !== month ||
    date.getDate() !== day
  ) {
    return "Donation date must be a valid date"
  }
  return null
}

function validateTime(value: string): string | null {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    return "Donation time must be a valid time"
  }
  return null
}

export function validateDonationRequestPayload(
  input: unknown
): ValidationResult<DonationRequestPayload> {
  if (!isRecord(input)) return { error: "Invalid request body" }

  const fields: Array<[keyof DonationRequestPayload, string, number]> = [
    ["recipientName", "Recipient name", 120],
    ["recipientDistrict", "Recipient district", 80],
    ["recipientUpazila", "Recipient upazila", 80],
    ["hospitalName", "Hospital name", 160],
    ["address", "Full address", 300],
    ["donationDate", "Donation date", 10],
    ["donationTime", "Donation time", 5],
    ["message", "Request message", 1000],
  ]

  for (const [key, label, maxLength] of fields) {
    const error = requiredString(input[key], label, maxLength)
    if (error) return { error }
  }

  const bloodGroup = input.bloodGroup
  if (!isValidBloodGroup(bloodGroup)) {
    return { error: "Please select a valid blood group" }
  }

  const recipientDistrict = String(input.recipientDistrict).trim()
  const recipientUpazila = String(input.recipientUpazila).trim()
  const locationError = validateLocation(recipientDistrict, recipientUpazila)
  if (locationError) return { error: locationError }

  const donationDate = String(input.donationDate).trim()
  const dateError = validateDate(donationDate)
  if (dateError) return { error: dateError }

  const donationTime = String(input.donationTime).trim()
  const timeError = validateTime(donationTime)
  if (timeError) return { error: timeError }

  return {
    data: {
      recipientName: String(input.recipientName).trim(),
      recipientDistrict,
      recipientUpazila,
      hospitalName: String(input.hospitalName).trim(),
      address: String(input.address).trim(),
      bloodGroup,
      donationDate,
      donationTime,
      message: String(input.message).trim(),
    },
  }
}

export function validateProfilePayload(
  input: unknown
): ValidationResult<ProfilePayload> {
  if (!isRecord(input)) return { error: "Invalid request body" }

  const nameError = requiredString(input.name, "Full name", 80)
  if (nameError) return { error: nameError }

  const bloodGroup = input.bloodGroup
  if (!isValidBloodGroup(bloodGroup)) {
    return { error: "Please select a valid blood group" }
  }

  const districtError = requiredString(input.district, "District", 80)
  if (districtError) return { error: districtError }

  const upazilaError = requiredString(input.upazila, "Upazila", 80)
  if (upazilaError) return { error: upazilaError }

  const district = String(input.district).trim()
  const upazila = String(input.upazila).trim()
  const locationError = validateLocation(district, upazila)
  if (locationError) return { error: locationError }

  let image: string | null | undefined
  if (input.image !== undefined && input.image !== null) {
    if (typeof input.image !== "string") {
      return { error: "Invalid avatar image" }
    }
    const trimmed = input.image.trim()
    if (trimmed) {
      if (!/^https?:\/\//i.test(trimmed) || trimmed.length > 500) {
        return { error: "Invalid avatar image URL" }
      }
      image = trimmed
    }
  }

  return {
    data: {
      name: String(input.name).trim(),
      bloodGroup,
      district,
      upazila,
      image,
    },
  }
}
