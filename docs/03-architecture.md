# 03 — System Architecture & Folder Structure

> **Runtime:** Next.js (App Router, TypeScript strict)  
> **Data & Media:** Supabase Cloud (PostgreSQL via Prisma ORM + Supabase Storage)  
> **Auth:** Better Auth (Single-Admin) · **Email:** Resend + React Email

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
    Visitor["Public Visitor / Recruiter"] --> NextPublic["Next.js RSC (public)\n+ Locomotive v5 + GSAP"]
    Admin["Nicholas (Admin)"] --> NextAdmin["Next.js (admin) CMS\nShadCN + Tiptap + Recharts"]

    NextPublic -->|Cached RSC Queries\nunstable_cache + Tags| Prisma["Prisma ORM\n(PgBouncer Pooler)"]
    NextPublic -->|POST Contact / Track\nZod + Rate Limit| Actions["Server Actions &\nAPI Route Handlers"]
    Actions --> Prisma
    Actions -->|Notification Email| Resend["Resend + React Email"]

    NextAdmin -->|requireAdminSession\n+ Zod + revalidateTag| Actions
    NextAdmin -->|Signed / Server Upload| Storage["Supabase Storage\n(portfolio-media, resumes)"]
    NextPublic -->|GET /api/resume/download\n+ Public CDN Images| Storage

    Prisma --> Postgres[("Supabase PostgreSQL\nRLS Locked for PostgREST")]
```

---

## 2. Project Directory Structure

```text
nicholas_profile/
├── AGENTS.md                           # Always-on Antigravity workspace rules
├── .agents/
│   └── skills/
│       ├── nicholas-design-motion/     # Dark Obsidian Luxury + GSAP/Locomotive v5 skill
│       ├── cms-crud-blueprint/         # Vertical slice CMS CRUD skill
│       └── quality-verification/       # Typecheck, test & visual QA gate skill
├── docs/                               # Persistent architecture & product context
├── prisma/
│   ├── schema.prisma                   # Database models, enums & indexes
│   ├── migrations/                     # Versioned SQL migrations (+ Supabase RLS lockdown)
│   └── seed.ts                         # Single admin user + realistic initial portfolio data
├── e2e/                                # Playwright E2E test suites
├── src/
│   ├── env.ts                          # @t3-oss/env-nextjs + Zod env validation
│   ├── middleware.ts                   # Fast redirect guard for /admin/* & /login
│   ├── assets/
│   │   └── fonts/                      # Self-hosted Clash Display & Satoshi .woff2 files
│   ├── app/
│   │   ├── globals.css                 # Tailwind v4 @theme tokens & obsidian utilities
│   │   ├── layout.tsx                  # Root layout (fonts, metadata, Toaster)
│   │   ├── robots.ts                   # SEO robots.txt
│   │   ├── sitemap.ts                  # Dynamic XML sitemap (includes /projects/[slug])
│   │   ├── opengraph-image.tsx         # Dynamic Dark Obsidian OG card (next/og)
│   │   ├── (public)/
│   │   │   ├── layout.tsx              # SmoothScrollProvider + PublicHeader + Footer + Grain
│   │   │   ├── page.tsx                # Homepage (RSC fetching cached data)
│   │   │   └── projects/
│   │   │       ├── page.tsx            # Filterable Project Archive
│   │   │       └── [slug]/page.tsx     # Rich Tiptap Case Study Detail
│   │   ├── (auth)/
│   │   │   ├── layout.tsx              # Minimal centered dark auth shell (native scroll)
│   │   │   └── login/page.tsx          # Better Auth sign-in page
│   │   ├── (admin)/
│   │   │   ├── layout.tsx              # Server session guard + ShadCN Sidebar (native scroll)
│   │   │   └── admin/
│   │   │       ├── page.tsx            # Analytics Overview & KPI Dashboard
│   │   │       ├── messages/page.tsx   # Contact Inbox
│   │   │       ├── profile/page.tsx    # Profile, Bio (Tiptap), Avatar & Attach CV PDF
│   │   │       ├── projects/           # List, Create (/new), Edit (/[id])
│   │   │       ├── experience/page.tsx # CRUD Professional Experience + Reorder
│   │   │       ├── education/page.tsx  # CRUD Education + Reorder
│   │   │       ├── skills/page.tsx     # CRUD Skills + Reorder
│   │   │       ├── socials/page.tsx    # CRUD Social Media + Reorder
│   │   │       └── faq/page.tsx        # CRUD FAQ + Reorder
│   │   └── api/
│   │       ├── auth/[...all]/route.ts  # Better Auth handler
│   │       ├── analytics/track/route.ts# First-party event beacon endpoint
│   │       ├── resume/download/route.ts# Track RESUME_DOWNLOAD + redirect/stream PDF
│   │       └── upload/route.ts         # Authenticated Supabase Storage upload & delete
│   ├── components/
│   │   ├── ui/                         # ShadCN UI primitives
│   │   ├── motion/                     # SmoothScrollProvider, TextReveal, CurtainIntro, MagneticButton
│   │   ├── public/                     # Hero, About, ProjectsTrack, Experience, Education, Skills, Faq, ContactForm, Footer
│   │   └── admin/                      # AdminSidebar, KpiCards, AnalyticsCharts, TiptapEditor, MediaUploader, SortableList
│   ├── emails/                         # React Email templates (ContactNotification, ContactAutoReply)
│   ├── lib/
│   │   ├── auth.ts                     # Better Auth server instance + requireAdminSession()
│   │   ├── auth-client.ts              # Better Auth React client
│   │   ├── prisma.ts                   # Singleton PrismaClient
│   │   ├── supabase.ts                 # Server-side Supabase Storage service-role client
│   │   ├── resend.ts                   # Resend email helper
│   │   ├── sanitize.ts                 # isomorphic-dompurify Tiptap HTML sanitizer
│   │   ├── rate-limit.ts               # Upstash Ratelimit (with safe local fallback)
│   │   ├── analytics-hash.ts           # Privacy-friendly daily salted sessionHash
│   │   ├── cache-tags.ts               # Centralized cache tag constants
│   │   └── utils.ts                    # cn(), slugify(), formatDateRange()
│   └── server/
│       ├── validators/                 # Shared Zod schemas per domain
│       ├── queries/                    # Cached RSC read queries & analytics aggregators
│       └── actions/                    # Mutating Server Actions returning ActionResult<T>
```

---

## 3. Caching & On-Demand Revalidation Strategy

To guarantee zero client-side loading flashes (`"No projects found"`) AND sub-100ms public page loads while reflecting CMS edits instantaneously:

- Every public read function in `src/server/queries/public.ts` wraps Prisma reads in `unstable_cache` (or Next.js `cacheTag`) keyed by domain tag:
  - `CACHE_TAGS.profile`, `CACHE_TAGS.projects`, `CACHE_TAGS.experience`, `CACHE_TAGS.education`, `CACHE_TAGS.skills`, `CACHE_TAGS.socials`, `CACHE_TAGS.faq`.
- Every CMS write action in `src/server/actions/*` calls `revalidateTag(tag)` immediately after Prisma commits (plus `revalidatePath('/projects/' + slug)` when a project slug changes).

---

## 4. Security Architecture

### 4.1 Authentication (Better Auth — Single-Admin Lockdown)
- Better Auth runs with the Prisma adapter and HTTP-only secure cookies.
- **Public registration disabled** (`disableSignUp: true` or blocked in Better Auth config after seeding Nicholas's admin account via `prisma/seed.ts`).
- **Defense in Depth:**
  1. `src/middleware.ts` checks session cookie presence for `/admin/:path*` → fast redirect to `/login`.
  2. `src/app/(admin)/layout.tsx` validates the real session server-side via `auth.api.getSession({ headers })` → redirects if invalid/expired.
  3. **Every admin Server Action and `/api/upload` calls `await requireAdminSession()`** before executing any DB/storage logic.

### 4.2 Supabase Storage Pipeline
- **Buckets:**
  - `portfolio-media` (public read, server-validated write via service-role key only) — avatars, project thumbnails, gallery images, Tiptap inline images, company logos.
  - `resumes` (public read or signed download via `/api/resume/download`, server-validated write via service-role key only) — Nicholas's CV PDF.
- **Validation:** Server checks magic bytes / MIME (`image/jpeg`, `image/png`, `image/webp`, `image/avif` ≤ 5MB; `application/pdf` ≤ 5MB), generates UUID path keys (`projects/<uuid>.webp`, `resumes/nicholas-resume-<timestamp>.pdf`), and deletes old storage objects whenever an asset is replaced or its DB record is deleted.

### 4.3 Supabase PostgreSQL PostgREST Lockdown
- Because Supabase automatically exposes the `public` schema over PostgREST, a dedicated Prisma migration enables **Row-Level Security (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`) on every application table** with **no public policies** for `anon` / `authenticated` roles. This guarantees zero accidental exposure via Supabase REST keys while Prisma operates safely via the server-side Postgres connection string.

### 4.4 Rich Text (Tiptap) XSS Safety
- Client uses Tiptap with an explicit extension allowlist (`StarterKit`, `Link`, `Image`, `Placeholder`, `Underline`, `Typography`).
- Server sanitizes HTML with `isomorphic-dompurify` (strict tag & attribute allowlist; strips `<script>`, `on*` handlers, `javascript:` URLs) **on write AND before render**.

### 4.5 Anti-Spam & Privacy-Friendly First-Party Analytics
- **Contact Form:** Zod validation + hidden honeypot field (`website` — silently discarded if filled) + rate limit (max **5 submissions / hour / IP hash** via Upstash Ratelimit, with in-memory fallback in local dev/test).
- **Analytics Tracker (`/api/analytics/track`):**
  - Lightweight `navigator.sendBeacon` / `fetch` client helper recording `PAGE_VIEW`, `PROJECT_VIEW`, `SOCIAL_CLICK`. (`RESUME_DOWNLOAD` and `CONTACT_SUBMIT` are logged directly server-side for 100% accuracy.)
  - Ignores `/admin/*`, `/login`, bots/crawlers (`User-Agent` filter), and DNT/invalid payloads.
  - Computes `sessionHash = SHA-256(ip + userAgent + YYYY-MM-DD + ANALYTICS_SALT)` — **zero raw IPs or cookies stored**, enabling accurate daily unique-visitor metrics without intrusive cookie banners.

---

## 5. Environment Variables (`src/env.ts`)

Validated at boot/build via `@t3-oss/env-nextjs` + Zod:
- **Database:** `DATABASE_URL` (Supabase PgBouncer pooler, port `6543`, `?pgbouncer=true`), `DIRECT_URL` (Supabase direct connection, port `5432`, for Prisma migrations)
- **Auth:** `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD` (seed only)
- **Supabase Storage:** `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
- **Email:** `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_RECEIVER_EMAIL`
- **Security & Analytics:** `ANALYTICS_SALT`, `UPSTASH_REDIS_REST_URL` (optional in local dev), `UPSTASH_REDIS_REST_TOKEN` (optional in local dev)
- **App:** `NEXT_PUBLIC_SITE_URL`
