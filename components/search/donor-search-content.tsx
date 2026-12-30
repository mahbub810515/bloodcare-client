"use client"

import { useState } from "react"
import {
  Building2,
  Droplet,
  MapPin,
  RefreshCw,
  Search,
  SearchX,
  UsersRound,
} from "lucide-react"

import districts from "@/data/districts.json"
import upazilas from "@/data/upazilas.json"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { DonorCard } from "@/components/search/donor-card"
import { BLOOD_GROUPS } from "@/lib/constants"
import type {
  DonorSearchFilters,
  DonorSearchResponse,
  PublicDonor,
} from "@/lib/types"
import { isValidBloodGroup } from "@/lib/validation"

type FormErrors = Partial<
  Record<"bloodGroup" | "district" | "upazila", string>
>

type SearchState =
  | { status: "idle" }
  | { status: "loading"; filters: DonorSearchFilters }
  | {
      status: "success"
      filters: DonorSearchFilters
      donors: PublicDonor[]
      total: number
    }
  | { status: "error"; filters: DonorSearchFilters; message: string }

export function DonorSearchContent() {
  const [bloodGroup, setBloodGroup] = useState<string | null>(null)
  const [district, setDistrict] = useState<string | null>(null)
  const [upazila, setUpazila] = useState<string | null>(null)
  const [errors, setErrors] = useState<FormErrors>({})
  const [searchState, setSearchState] = useState<SearchState>({
    status: "idle",
  })

  const selectedDistrict = districts.find((item) => item.name === district)
  const districtUpazilas = selectedDistrict
    ? upazilas.filter((item) => item.district_id === selectedDistrict.id)
    : []

  function handleDistrictChange(value: string | null) {
    setDistrict(value)
    setUpazila(null)
    setErrors((previous) => ({
      ...previous,
      district: undefined,
      upazila: undefined,
    }))
  }

  async function runSearch(filters: DonorSearchFilters) {
    setSearchState({ status: "loading", filters })

    try {
      const params = new URLSearchParams({
        bloodGroup: filters.bloodGroup,
        district: filters.district,
        upazila: filters.upazila,
      })
      const response = await fetch(
        `/api/donors/search?${params.toString()}`,
        { cache: "no-store" }
      )
      const body = (await response.json().catch(() => null)) as
        | (Partial<DonorSearchResponse> & { message?: string })
        | null

      if (!response.ok) {
        throw new Error(body?.message || "Failed to load donors")
      }

      const donors = Array.isArray(body?.data) ? body.data : []
      setSearchState({
        status: "success",
        filters,
        donors,
        total: typeof body?.total === "number" ? body.total : donors.length,
      })
    } catch (error) {
      setSearchState({
        status: "error",
        filters,
        message:
          error instanceof Error
            ? error.message
            : "Failed to load donors. Please try again.",
      })
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: FormErrors = {}
    if (!bloodGroup || !isValidBloodGroup(bloodGroup)) {
      nextErrors.bloodGroup = "Please select a blood group"
    }
    if (!district) {
      nextErrors.district = "Please select a district"
    }
    if (!upazila) {
      nextErrors.upazila = "Please select an upazila"
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    if (!bloodGroup || !isValidBloodGroup(bloodGroup) || !district || !upazila) {
      return
    }

    void runSearch({ bloodGroup, district, upazila })
  }

  const loading = searchState.status === "loading"

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <section className="max-w-2xl">
        <Badge
          variant="secondary"
          className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-red-600 dark:text-red-300"
        >
          <UsersRound className="size-3.5" />
          Donor directory
        </Badge>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Search Blood Donors
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Find registered donors by blood group, district, and upazila. Public
          results only show the details needed to identify a donor match.
        </p>
      </section>

      <Card className="mt-8 rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
        <CardHeader className="border-b border-border/60 px-5 py-5 sm:px-6">
          <CardTitle className="flex items-center gap-2 text-lg font-bold">
            <Search className="size-5 text-red-500" />
            Find a matching donor
          </CardTitle>
          <CardDescription className="text-sm">
            Select all three criteria, then press Search to see results.
          </CardDescription>
        </CardHeader>

        <CardContent className="px-5 py-5 sm:px-6 sm:py-6">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end"
          >
            <Field>
              <FieldLabel htmlFor="search-blood-group">Blood group</FieldLabel>
              <Select
                value={bloodGroup}
                onValueChange={(value) => {
                  setBloodGroup(value)
                  setErrors((previous) => ({
                    ...previous,
                    bloodGroup: undefined,
                  }))
                }}
              >
                <SelectTrigger
                  id="search-blood-group"
                  aria-invalid={Boolean(errors.bloodGroup) || undefined}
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
              <p className="min-h-4 text-xs text-destructive">
                {errors.bloodGroup}
              </p>
            </Field>

            <Field>
              <FieldLabel htmlFor="search-district">District</FieldLabel>
              <Select
                value={district}
                onValueChange={handleDistrictChange}
              >
                <SelectTrigger
                  id="search-district"
                  aria-invalid={Boolean(errors.district) || undefined}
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
              <p className="min-h-4 text-xs text-destructive">
                {errors.district}
              </p>
            </Field>

            <Field>
              <FieldLabel htmlFor="search-upazila">Upazila</FieldLabel>
              <Select
                disabled={!district}
                value={upazila}
                onValueChange={(value) => {
                  setUpazila(value)
                  setErrors((previous) => ({
                    ...previous,
                    upazila: undefined,
                  }))
                }}
              >
                <SelectTrigger
                  id="search-upazila"
                  aria-invalid={Boolean(errors.upazila) || undefined}
                  className="h-11! w-full! rounded-xl px-3"
                >
                  <Building2 className="size-4 text-red-500" />
                  <SelectValue
                    placeholder={
                      district ? "Select upazila" : "Select district first"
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
              <p className="min-h-4 text-xs text-destructive">
                {errors.upazila}
              </p>
            </Field>

            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="h-11 w-full rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-6 font-semibold text-white shadow-lg shadow-red-600/20 hover:from-rose-500 hover:to-red-500 lg:w-36"
            >
              {loading ? (
                <RefreshCw className="animate-spin" />
              ) : (
                <Search />
              )}
              {loading ? "Searching..." : "Search"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <section className="mt-8 space-y-5" aria-live="polite">
        {searchState.status === "idle" ? (
          <Card className="rounded-3xl border border-dashed border-border/70 bg-card/80 py-0">
            <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-300">
                <Search className="size-6" />
              </span>
              <h2 className="text-lg font-semibold">
                Search for a matching donor
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                Choose a blood group, district, and upazila above. Donor
                results will appear here only after you click Search.
              </p>
            </CardContent>
          </Card>
        ) : null}

        {searchState.status === "loading" ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card
                key={index}
                className="h-full rounded-3xl border-border/60 py-0"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="flex items-center justify-between">
                    <Skeleton className="size-12 rounded-full" />
                    <Skeleton className="h-7 w-16 rounded-full" />
                  </div>
                  <Skeleton className="h-7 w-2/3" />
                  <Skeleton className="h-16 w-full rounded-xl" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : null}

        {searchState.status === "error" ? (
          <Alert variant="destructive" className="rounded-2xl">
            <AlertTitle>Could not load donors</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span>{searchState.message}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void runSearch(searchState.filters)}
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        {searchState.status === "success" && searchState.donors.length === 0 ? (
          <Card className="rounded-3xl border border-dashed border-border/70 bg-card/80 py-0">
            <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-300">
                <SearchX className="size-6" />
              </span>
              <h2 className="text-lg font-semibold">No matching donors found</h2>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                No active {searchState.filters.bloodGroup} donors are
                registered in {searchState.filters.upazila},{" "}
                {searchState.filters.district}. Try a nearby upazila or a
                different blood group.
              </p>
            </CardContent>
          </Card>
        ) : null}

        {searchState.status === "success" && searchState.donors.length > 0 ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight">
                  Matching donors
                </h2>
                <p className="text-sm text-muted-foreground">
                  {searchState.total}{" "}
                  {searchState.total === 1 ? "donor" : "donors"} found for{" "}
                  {searchState.filters.bloodGroup} in{" "}
                  {searchState.filters.upazila},{" "}
                  {searchState.filters.district}.
                </p>
              </div>
              <Badge
                variant="secondary"
                className="rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              >
                Active donors
              </Badge>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {searchState.donors.map((donor) => (
                <DonorCard key={donor.id} donor={donor} />
              ))}
            </div>
          </>
        ) : null}
      </section>
    </div>
  )
}
