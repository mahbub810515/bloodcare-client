import Link from "next/link"
import { CheckCircle2, HeartPulse, ShieldCheck, Users } from "lucide-react"

import { LoginForm } from "@/components/login-form"
import { Navbar } from "@/components/navbar"
import { Badge } from "@/components/ui/badge"

const highlights = [
  {
    icon: ShieldCheck,
    title: "Secure access",
    description:
      "Your account is protected so request details stay private and trusted.",
  },
  {
    icon: Users,
    title: "Connected community",
    description:
      "See and respond to donation requests from donors across all 64 districts.",
  },
  {
    icon: HeartPulse,
    title: "Save lives faster",
    description:
      "Manage your requests, update statuses, and coordinate donations in one place.",
  },
]

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>
}) {
  const params = await searchParams
  const callbackUrl = Array.isArray(params.callbackUrl)
    ? params.callbackUrl[0]
    : params.callbackUrl

  return (
    <div className="relative min-h-svh overflow-hidden bg-background">
      <Navbar />

      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 -left-32 size-[28rem] rounded-full bg-red-500/10 blur-3xl" />
        <div className="absolute top-1/3 -right-40 size-[26rem] rounded-full bg-rose-500/10 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-500/30 to-transparent" />
      </div>

      <main className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-12 lg:px-8 lg:py-16">
        <aside className="sticky top-28 hidden flex-col lg:flex">
          <Badge
            variant="secondary"
            className="w-fit rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-red-600 dark:text-red-300"
          >
            <HeartPulse className="size-3.5" />
            BloodCare community
          </Badge>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-balance xl:text-5xl">
            Welcome back to your{" "}
            <span className="bg-gradient-to-r from-rose-600 to-red-500 bg-clip-text text-transparent dark:from-rose-400 dark:to-red-300">
              life-saving
            </span>{" "}
            network.
          </h1>

          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            Sign in to continue supporting donors and recipients in your
            community.
          </p>

          <ul className="mt-8 space-y-4">
            {highlights.map((item) => (
              <li key={item.title} className="flex gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-red-500/15 bg-red-500/10 text-red-600 dark:text-red-300">
                  <item.icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-10 rounded-2xl border border-border/60 bg-card/60 p-5 shadow-sm backdrop-blur">
            <p className="text-sm font-semibold text-foreground">
              New to BloodCare?
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Create a free donor account in under a minute and start making a
              difference today.
            </p>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="size-3.5 text-emerald-500" />
              Free to join · No email verification needed
            </p>
          </div>
        </aside>

        <section className="flex flex-col gap-5">
          <LoginForm callbackUrl={callbackUrl} />
          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-red-600 underline-offset-4 hover:underline dark:text-red-400"
            >
              Sign up
            </Link>
          </p>
        </section>
      </main>
    </div>
  )
}
