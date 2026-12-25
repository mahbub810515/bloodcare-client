import Link from "next/link"
import { CheckCircle2, HeartPulse, ShieldCheck, Users } from "lucide-react"

import { Navbar } from "@/components/navbar"
import { RegisterForm } from "@/components/register-form"
import { Badge } from "@/components/ui/badge"

const highlights = [
  {
    icon: ShieldCheck,
    title: "Verified community",
    description:
      "Every profile is reviewed so recipients can find trusted donors nearby.",
  },
  {
    icon: Users,
    title: "Local connections",
    description:
      "Match with people across all 64 districts and 497 upazilas of Bangladesh.",
  },
  {
    icon: HeartPulse,
    title: "Real impact",
    description:
      "One donation can help save up to three lives in your community.",
  },
]

export default function RegisterPage() {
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
            Become a donor
          </Badge>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-balance xl:text-5xl">
            Every drop is a{" "}
            <span className="bg-gradient-to-r from-rose-600 to-red-500 bg-clip-text text-transparent dark:from-rose-400 dark:to-red-300">
              second chance
            </span>{" "}
            at life.
          </h1>

          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            Join a growing network of donors ready to respond when their
            community needs them most.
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
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  64
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Districts
                </p>
              </div>
              <div className="border-x border-border/60">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  497
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Upazilas</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                  24/7
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Community
                </p>
              </div>
            </div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="size-3.5 text-emerald-500" />
              Free to join · No email verification needed
            </p>
          </div>
        </aside>

        <section className="flex flex-col gap-5">
          <RegisterForm />
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-red-600 underline-offset-4 hover:underline dark:text-red-400"
            >
              Login
            </Link>
          </p>
        </section>
      </main>
    </div>
  )
}
