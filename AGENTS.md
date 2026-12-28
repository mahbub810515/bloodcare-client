# BloodCare Client

## Repo state
- Frontend for a blood-donation assignment: Next.js 16.5.3 App Router, React 19.3.1, strict TypeScript, Tailwind CSS v4 (`@tailwindcss/postcss`), `"type": "module"`.
- UI is shadcn `base-nova` built on Base UI (`@base-ui/react`), not Radix. `components.json` is authoritative (RSC, neutral base, lucide icons, `@/components`, `@/components/ui`, `@/lib`, `@/hooks` aliases). Add primitives with `npx shadcn@latest add <name>`.
- `cn` is the standalone `cn` package (clsx + tailwind-merge replacement), re-exported from `lib/utils.ts`; generated `components/ui/*` import it directly from `"cn"`.
- Tailwind v4 tokens live in `app/globals.css` (`@theme inline`, `:root`, `.dark`); there is no `tailwind.config.*`. Prettier sorts classes against that stylesheet and `cn`/`cva`.
- `@/*` resolves to repo root. Implemented so far: public home (`app/page.tsx` + `components/{navbar,banner,featured-section,contact-section,footer}.tsx`), `/login` and `/register` pages with client forms, Better Auth, ImgBB upload route, `data/{districts,upazilas}.json`, and the `/dashboard*` routes with protected APIs (`/api/users*`, `/api/donation-requests*`, `/api/stats`). No tests. Remaining assignment routes (`/search`, public `/donation-requests*`, `/funding`, chatbot) do not exist yet.
- Root layout has Geist fonts + `ThemeProvider` (next-themes, `d` hotkey toggles theme outside inputs) + `Toaster` (`components/ui/toast.tsx`). Toasts use `toast.add({ title, description })`.
- `CLAUDE.md` just contains `@AGENTS.md`.
- `.env*` is gitignored; a local `.env` exists. Env vars the code reads: `MONGODB_URI`, `IMGBB_API_KEY`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_BASE_URL`, `BETTER_AUTH_SERVER_URL`, and `NEXT_PUBLIC_BETTER_AUTH_URL` (auth client uses `NEXT_PUBLIC_BETTER_AUTH_URL ?? BETTER_AUTH_BASE_URL`). Never commit secrets.

## Auth & upload wiring
- `lib/auth.ts` (Better Auth + `@better-auth/mongo-adapter`, hardcoded DB name `"bloodcare"`, email+password enabled) adds user fields `role` (`["donor","volunteer","admin"]`, default `"donor"`), `status` (`["active","blocked"]`, default `"active"`, `input: false`, `required: false`), `bloodGroup` (default `"A+"`), `district`, `upazila`; the last three are `required: true`. Existing users missing `status` default to active in serializers. Handler is `app/api/auth/[...all]/route.ts` (`toNextJsHandler`).
- Client: `lib/auth-client.ts` exports `signIn`, `signUp`, `signOut`, `useSession` with `inferAdditionalFields<typeof auth>()`; forms use `authClient.signIn.email` / `signUp.email` and `router.refresh()` after auth changes.
- Avatar flow: `lib/imgbb.ts` `uploadToImgBB(file)` POSTs `FormData` field `image` to `/api/upload` and expects `{ imageUrl }`. `app/api/upload/route.ts` requires `IMGBB_API_KEY`, validates `image/*` <=5 MB, 60s timeout; returns 500 if key missing, 502 for upstream/timeout. ImgBB is called server-side, not from the browser.
- `config/db.ts` is a separate plain `MongoClient` helper (`getDb()`, cached client promise) not used by `lib/auth.ts`; dashboard APIs use it with collections `user`, `donationRequests`, and `funding` (stats sums `amount`, returns 0 if absent).
- Forms: `components/login-form.tsx` (known issue: `finally` always fires a failure toast) and `components/register-form.tsx` (selects use `data/districts.json` and `data/upazilas.json` joined by `district_id === district.id`, but store the `name` values; avatar preview is local before upload).

## Commands
- `npm run dev` / `npm run build` / `npm start`
- `npm run typecheck` -> `tsc --noEmit` (passes on baseline)
- `npm run lint` -> ESLint 10 flat config. Baseline fails with 2 pre-existing `react-hooks/set-state-in-effect` errors in generated files: `components/ui/carousel.tsx:98` and `hooks/use-mobile.ts:14`, plus warnings (e.g. unused `string` import in `lib/auth.ts`). Treat only new errors as regressions; don't fix unrelated generated files.
- `npm run format` -> Prettier on `**/*.{ts,tsx}` only (no semicolons, double quotes, 80 cols, es5 trailing commas, LF); JSON/CSS/MD are not covered.
- No test runner exists; verify with `npm run typecheck` and `npm run lint`.
- Use npm (`package-lock.json`); environment is Windows PowerShell.

## Next.js version quirk
- Installed Next.js 16.5.3 differs from older training knowledge. Read the local, version-matched docs in `node_modules/next/dist/docs/` before writing Next-specific code.
- `next dev` owns the two HTML-comment blocks at the bottom (`nextjs-agent-rules`, `nextjs-agent-upgrade`) and rewrites their contents. Keep project guidance outside them; do not put custom notes inside the markers.

## Assignment requirements (condensed brief)
- Roles: `donor` (default on registration), `volunteer`, `admin` (promoted from dashboard). User status: `active` (default) or `blocked`; blocked users cannot create donation requests. No email verification or forgot/reset password.
- Auth: BetterAuth + MongoDB adapter with JWT role-based protection on private APIs. All secrets/config via env vars. Avatar uploads use ImgBB.
- Public: `/` (navbar changes when logged in; banner buttons "Join as a donor" -> register and "Search Donors" -> search; featured section, contact form + phone, footer), `/login`, `/register` (email, name, avatar, blood group, district, upazila, password, confirm), `/search` (blood group + district + upazila; no donors shown until submitted), `/donation-requests` (pending requests only; View opens private details), plus chatbot access.
- Private: `/donation-requests/[id]` (all request info + Donate modal with readonly donor name/email; confirm changes `pending` -> `inprogress`), `/funding` (funding table + Give Fund via SSLCommerz/Stripe), and dashboard routes `/dashboard`, `/dashboard/profile`, `/dashboard/create-donation-request`, `/dashboard/my-donation-requests`, `/dashboard/all-users` (admin), `/dashboard/all-blood-donation-request` (admin/volunteer); Edit action opens an update-request page.
- Dashboard shell: responsive sidebar, no top navbar. `/dashboard/profile`: form read-only until Edit is clicked, then editable with Save; email is never editable; saving returns to read-only. `/dashboard`: welcome; donor sees own latest 3 requests (section hidden if none) + "view my all request"; admin/volunteer see stat cards (total users, total funding, total donation requests) and charts.
- Request form fields: requester name/email (readonly), recipient name, recipient district, recipient upazila, hospital name, full address line, blood group (`A+, A-, B+, B-, AB+, AB-, O+, O-`), donation date, donation time, request message; status is created as `pending` with no status input.
- Statuses: `pending`, `inprogress`, `done`, `canceled`. Request tables show recipient name, recipient location (district/upazila), date, time, blood group, status, donor name/email while `inprogress`, and Edit/Delete (confirm modal)/View actions, with pagination and status filter. Done/Cancel buttons are shown only while `inprogress` and hidden after transition.
- Permissions: donor manages only own requests (create/edit/delete/done/cancel); admin manages all requests and all users (block/unblock, make volunteer, make admin); volunteer sees all requests with filters but may only update status.
- District/upazila data comes from `nuhil/bangladesh-geocode`; it is vendored in `data/districts.json` (`{id,name}`) and `data/upazilas.json` (`{id,district_id,name}`), not installed as a package.
- Required extra: AI blood-donation chatbot (eligibility, preparation, process, aftercare) with a "consult a healthcare professional" disclaimer. Optional: framer-motion/AOS, PDF export of search results, daily/weekly/monthly request charts.
- UI brief: consistent heading/button styles, equal-height grid cards, readable spacing, responsive mobile/tablet/desktop, semantic light/dark tokens; use the new X logo (not old Twitter bird).
- Grading: at least 20 meaningful client commits (12 server) with descriptive messages; replace the template `README.md` (still the Next.js template) with project name, purpose, live URL, key features, and npm packages; no CORS/404/504 errors in production; no errors reloading any route; logged-in users must not be redirected to login when reloading private routes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
