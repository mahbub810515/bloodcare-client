"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Building2,
  Droplet,
  Loader2,
  MapPin,
  Save,
  Send,
} from "lucide-react"

import districts from "@/data/districts.json"
import upazilas from "@/data/upazilas.json"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { unwrapAction } from "@/lib/action-result"
import {
  createDonationRequest,
  updateDonationRequest,
} from "@/lib/actions/donations"
import { BLOOD_GROUPS } from "@/lib/constants"
import type { DonationRequest, DonationRequestPayload, User } from "@/lib/types"
import { validateDonationRequestPayload } from "@/lib/validation"
import { cn } from "@/lib/utils"

type DonationRequestFormProps = {
  mode: "create" | "edit"
  user: User
  request?: DonationRequest
}

const fieldHeight = "h-11 rounded-xl"

export function DonationRequestForm({
  mode,
  user,
  request,
}: DonationRequestFormProps) {
  const router = useRouter()
  const [recipientName, setRecipientName] = useState(
    request?.recipientName ?? ""
  )
  const [recipientDistrict, setRecipientDistrict] = useState<string | null>(
    request?.recipientDistrict ?? null
  )
  const [recipientUpazila, setRecipientUpazila] = useState<string | null>(
    request?.recipientUpazila ?? null
  )
  const [hospitalName, setHospitalName] = useState(
    request?.hospitalName ?? ""
  )
  const [address, setAddress] = useState(request?.address ?? "")
  const [bloodGroup, setBloodGroup] = useState<string | null>(
    request?.bloodGroup ?? null
  )
  const [donationDate, setDonationDate] = useState(
    request?.donationDate ?? ""
  )
  const [donationTime, setDonationTime] = useState(
    request?.donationTime ?? ""
  )
  const [message, setMessage] = useState(request?.message ?? "")
  const [submitting, setSubmitting] = useState(false)

  const requesterName =
    mode === "edit" && request ? request.requesterName : user.name
  const requesterEmail =
    mode === "edit" && request ? request.requesterEmail : user.email

  const selectedDistrict = districts.find(
    (item) => item.name === recipientDistrict
  )
  const districtUpazilas = selectedDistrict
    ? upazilas.filter((item) => item.district_id === selectedDistrict.id)
    : []

  function handleDistrictChange(value: string | null) {
    setRecipientDistrict(value)
    setRecipientUpazila(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const payload: DonationRequestPayload = {
      recipientName,
      recipientDistrict: recipientDistrict ?? "",
      recipientUpazila: recipientUpazila ?? "",
      hospitalName,
      address,
      bloodGroup: (bloodGroup ?? "") as DonationRequestPayload["bloodGroup"],
      donationDate,
      donationTime,
      message,
    }

    const validation = validateDonationRequestPayload(payload)
    if (validation.error || !validation.data) {
      toast.add({
        title: "Please check the form",
        description: validation.error || "Some fields are invalid.",
      })
      return
    }

    setSubmitting(true)
    try {
      if (mode === "create") {
        unwrapAction(await createDonationRequest(validation.data))
        toast.add({
          title: "Donation request created",
          description: "Your request is now pending and visible to donors.",
        })
        router.push("/dashboard/my-donation-requests")
        router.refresh()
      } else if (request) {
        unwrapAction(await updateDonationRequest(request.id, validation.data))
        toast.add({
          title: "Donation request updated",
          description: "Your changes were saved successfully.",
        })
        router.push(`/dashboard/donation-requests/${request.id}`)
        router.refresh()
      }
    } catch (error) {
      toast.add({
        title: "Could not save request",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const cancelHref =
    mode === "edit" && request
      ? `/dashboard/donation-requests/${request.id}`
      : "/dashboard/my-donation-requests"

  return (
    <Card className="rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
      <CardHeader className="gap-2 border-b border-border/60 bg-gradient-to-br from-red-500/5 via-transparent to-transparent px-5 py-5 sm:px-7 sm:py-6">
        <CardTitle className="text-xl font-bold tracking-tight sm:text-2xl">
          {mode === "create"
            ? "Create a donation request"
            : "Update donation request"}
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed text-muted-foreground">
          Provide clear recipient and hospital details so donors can respond
          quickly.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-5 py-6 sm:px-7 sm:py-7">
        <form onSubmit={handleSubmit} noValidate className="space-y-7">
          <FieldGroup className="gap-5">
            <div>
              <h3 className="text-sm font-semibold tracking-tight">
                Requester information
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Taken from your account and cannot be changed here.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="requesterName">Requester name</FieldLabel>
                <Input
                  id="requesterName"
                  value={requesterName}
                  readOnly
                  disabled
                  className={cn(fieldHeight, "bg-muted/40")}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="requesterEmail">Requester email</FieldLabel>
                <Input
                  id="requesterEmail"
                  type="email"
                  value={requesterEmail}
                  readOnly
                  disabled
                  className={cn(fieldHeight, "bg-muted/40")}
                />
              </Field>
            </div>
          </FieldGroup>

          <div className="h-px bg-border/60" />

          <FieldGroup className="gap-5">
            <div>
              <h3 className="text-sm font-semibold tracking-tight">
                Recipient & hospital
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Where the donation is needed.
              </p>
            </div>

            <Field>
              <FieldLabel htmlFor="recipientName">Recipient name</FieldLabel>
              <Input
                id="recipientName"
                value={recipientName}
                onChange={(event) => setRecipientName(event.target.value)}
                placeholder="Patient full name"
                maxLength={120}
                required
                className={fieldHeight}
              />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="recipientDistrict">
                  Recipient district
                </FieldLabel>
                <Select
                  name="recipientDistrict"
                  value={recipientDistrict}
                  onValueChange={handleDistrictChange}
                >
                  <SelectTrigger
                    id="recipientDistrict"
                    className="h-11! w-full! rounded-xl px-3"
                  >
                    <MapPin className="size-4 text-red-500" />
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="recipientUpazila">
                  Recipient upazila
                </FieldLabel>
                <Select
                  name="recipientUpazila"
                  value={recipientUpazila}
                  onValueChange={setRecipientUpazila}
                  disabled={!recipientDistrict}
                >
                  <SelectTrigger
                    id="recipientUpazila"
                    className="h-11! w-full! rounded-xl px-3"
                  >
                    <Building2 className="size-4 text-red-500" />
                    <SelectValue
                      placeholder={
                        recipientDistrict
                          ? "Select upazila"
                          : "Select district first"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {districtUpazilas.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="hospitalName">Hospital name</FieldLabel>
              <Input
                id="hospitalName"
                value={hospitalName}
                onChange={(event) => setHospitalName(event.target.value)}
                placeholder="Hospital or medical center"
                maxLength={160}
                required
                className={fieldHeight}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="address">Full address</FieldLabel>
              <Textarea
                id="address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Ward, road, area and any helpful directions"
                maxLength={300}
                required
                className="min-h-24 rounded-xl text-sm"
              />
              <FieldDescription>
                Include floor or ward details so donors can find the patient.
              </FieldDescription>
            </Field>
          </FieldGroup>

          <div className="h-px bg-border/60" />

          <FieldGroup className="gap-5">
            <div>
              <h3 className="text-sm font-semibold tracking-tight">
                Donation details
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Blood group and preferred date and time.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="bloodGroup">Blood group</FieldLabel>
                <Select
                  name="bloodGroup"
                  value={bloodGroup}
                  onValueChange={setBloodGroup}
                >
                  <SelectTrigger
                    id="bloodGroup"
                    className="h-11! w-full! rounded-xl px-3"
                  >
                    <Droplet className="size-4 text-red-500" />
                    <SelectValue placeholder="Select group" />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((group) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="donationDate">Donation date</FieldLabel>
                <Input
                  id="donationDate"
                  type="date"
                  value={donationDate}
                  onChange={(event) => setDonationDate(event.target.value)}
                  required
                  className={fieldHeight}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="donationTime">Donation time</FieldLabel>
                <Input
                  id="donationTime"
                  type="time"
                  value={donationTime}
                  onChange={(event) => setDonationTime(event.target.value)}
                  required
                  className={fieldHeight}
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="message">Request message</FieldLabel>
              <Textarea
                id="message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Share any additional context about the patient or urgency..."
                maxLength={1000}
                required
                className="min-h-28 rounded-xl text-sm"
              />
              <FieldDescription>
                Do not include sensitive medical records in the public message.
              </FieldDescription>
            </Field>
          </FieldGroup>

          <div className="flex flex-col-reverse gap-3 border-t border-border/60 pt-5 sm:flex-row sm:items-center sm:justify-end">
            <Link
              href={cancelHref}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-xl"
              )}
            >
              Cancel
            </Link>
            <Button
              type="submit"
              size="lg"
              disabled={submitting || user.status === "blocked"}
              className="h-11 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-5 font-semibold text-white shadow-lg shadow-red-600/20 hover:from-rose-500 hover:to-red-500"
            >
              {submitting ? (
                <Loader2 className="animate-spin" />
              ) : mode === "create" ? (
                <Send />
              ) : (
                <Save />
              )}
              {submitting
                ? "Saving..."
                : mode === "create"
                  ? "Create Request"
                  : "Save Changes"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
