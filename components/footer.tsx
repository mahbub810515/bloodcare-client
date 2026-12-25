import Link from "next/link"
import { ArrowUpRight, Droplet, HeartPulse, Mail, Phone } from "lucide-react"

const quickLinks = [
  { label: "Find Donors", href: "/donors" },
  { label: "Donation Requests", href: "/donation-requests" },
  { label: "Funding", href: "/funding" },
  { label: "Contact Us", href: "/#contact" },
]

const accountLinks = [
  { label: "Login", href: "/login" },
  { label: "Create Account", href: "/register" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "My Profile", href: "/dashboard/profile" },
]

const contactNumber = "+880 1712-345678"
const contactHref = "tel:+8801712345678"

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-gradient-to-br from-[#210507] via-red-950 to-[#160405] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 right-1/4 size-[26rem] rounded-full bg-red-500/15 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 size-[24rem] rounded-full bg-rose-500/10 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-400/40 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1fr]">
          <div>
            <Link href="/" className="flex w-fit items-center gap-2.5">
              <span className="relative flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 via-red-500 to-red-700 text-white shadow-lg ring-1 shadow-red-950/40 ring-white/20">
                <Droplet className="size-5 fill-white/25" strokeWidth={2.25} />
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-lg font-bold tracking-tight">
                  Blood<span className="text-rose-300">Care</span>
                </span>
                <span className="mt-1 text-[10px] font-medium tracking-[0.2em] text-white/50 uppercase">
                  Donate · Save lives
                </span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              BloodCare connects blood donors with people who need help across
              Bangladesh, making it easier to find a match and give someone a
              second chance at life.
            </p>

            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 backdrop-blur-sm">
              <HeartPulse className="size-3.5 text-rose-300" />
              Built for donors, volunteers, and patients.
            </p>
          </div>

          <nav aria-label="Quick links">
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-white/65 transition-colors hover:text-rose-200"
                  >
                    {link.label}
                    <ArrowUpRight className="size-3.5 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Account links">
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Account
            </h3>
            <ul className="mt-4 space-y-3">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-white/65 transition-colors hover:text-rose-200"
                  >
                    {link.label}
                    <ArrowUpRight className="size-3.5 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-semibold tracking-wide text-white">
              Get in Touch
            </h3>
            <ul className="mt-4 space-y-4">
              <li>
                <a
                  href={contactHref}
                  className="group flex items-start gap-3 text-sm text-white/65 transition-colors hover:text-rose-200"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-rose-300 transition-colors group-hover:bg-red-500/20">
                    <Phone className="size-4" />
                  </span>
                  <span>
                    <span className="block text-[11px] font-medium tracking-[0.14em] text-white/45 uppercase">
                      Contact number
                    </span>
                    <span className="mt-0.5 block font-semibold text-white">
                      {contactNumber}
                    </span>
                  </span>
                </a>
              </li>
              <li>
                <Link
                  href="/#contact"
                  className="group flex items-start gap-3 text-sm text-white/65 transition-colors hover:text-rose-200"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-rose-300 transition-colors group-hover:bg-red-500/20">
                    <Mail className="size-4" />
                  </span>
                  <span>
                    <span className="block text-[11px] font-medium tracking-[0.14em] text-white/45 uppercase">
                      Online
                    </span>
                    <span className="mt-0.5 block font-semibold text-white">
                      Send us a message
                    </span>
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} BloodCare. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <HeartPulse className="size-3.5 text-rose-400" />
            Donate blood. Save lives.
          </p>
        </div>
      </div>
    </footer>
  )
}
