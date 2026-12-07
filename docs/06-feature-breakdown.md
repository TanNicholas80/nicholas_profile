# 06 — Feature Breakdown & Atomic Task Backlog

> **Execution Strategy:** Build vertically in small, verifiable atomic tasks (1 task = 1 clear scope + Acceptance Criteria). Build **Foundation → Admin CMS → Public Portfolio (Static) → Motion Choreography → Automated QA → Production Deploy**.

---

## Epic 1 — Phase 2: Project Foundation & Infrastructure

- [x] **T-01 · Scaffold Next.js & Core Tooling**
  - Init Next.js App Router (TypeScript strict, Tailwind CSS v4, ESLint, `src/` directory), install ShadCN UI base setup, self-host `Clash Display` + `Satoshi` fonts (plus `Instrument Serif` & `JetBrains Mono` via `next/font/google`).
  - *AC:* `npm run dev` & `npm run build` succeed cleanly; zero broken font requests.
- [x] **T-02 · Environment Validation & Core Clients**
  - Create `src/env.ts` (`@t3-oss/env-nextjs` + Zod), `src/lib/prisma.ts`, `src/lib/supabase.ts`, `src/lib/resend.ts`, `src/lib/sanitize.ts`, `src/lib/cache-tags.ts`, `src/lib/utils.ts`.
  - *AC:* Missing required env vars throw descriptive errors at boot; unit tests for `sanitize.ts` & `utils.ts` pass.
- [x] **T-03 · Prisma Schema, Supabase Migrations, RLS Lockdown & Seed**
  - Implement `prisma/schema.prisma` from `docs/04-database-schema.md`, apply initial schema + Supabase RLS lockdown SQL migration + Storage buckets (`portfolio-media`, `resumes`) to Supabase Cloud (`ooqnmwihkqrwdyhgvrkq`), and build `prisma/seed.ts`.
  - *AC:* 13 tables with RLS enabled + 2 storage buckets live in Supabase Cloud; run `npm run db:seed` after filling DB password in `.env`.
- [x] **T-04 · Better Auth Setup & Single-Admin Protection**
  - Configure `src/lib/auth.ts`, `/api/auth/[...all]/route.ts`, `requireAdminSession()`, `src/middleware.ts`, and `(auth)/login/page.tsx`. Ensure public sign-up is disabled.
  - *AC:* Visiting `/admin` unauthenticated redirects to `/login`; signing in with seeded credentials opens `/admin`; sign-out clears session.
- [x] **T-05 · Testing Harness Setup (Vitest + Playwright)**
  - Configure `vitest.config.ts`, `@testing-library/react`, `playwright.config.ts`, and npm scripts (`test`, `test:watch`, `test:e2e`, `typecheck`).
  - *AC:* 12/12 Vitest unit tests pass & Playwright smoke spec configured.

---

## Epic 2 — Phase 3: Admin CMS Shell & Shared Primitives

- [x] **T-06 · Admin Layout Shell & Navigation**
  - Build `(admin)/layout.tsx` (server session check + native scroll only), responsive ShadCN Sidebar (`Dashboard`, `Messages`, `Profile & CV`, `Projects`, `Experience`, `Education`, `Skills`, `Socials`, `FAQ`), unread message counter badge, quick "View Live Site ↗" link, and Sign Out button.
  - *AC:* Mobile drawer + desktop sidebar render cleanly; zero smooth-scroll interference.
- [x] **T-07 · Shared CMS Building Blocks**
  - Build reusable `TiptapEditor` component (toolbar, link modal, optional image upload), `MediaUploader` (drag/drop upload to `/api/upload` with preview & remove), `SortableList` (`@dnd-kit`), and `DeleteConfirmDialog`.
  - *AC:* Uploading an image to Supabase Storage returns CDN URL + cleans up on delete; Tiptap outputs sanitized HTML.

---

## Epic 3 — Phase 3: CMS CRUD Modules (Vertical Slices)

- [x] **T-08 · Profile & Attach CV / Resume (`/admin/profile`)**
  - Form for headline, bio (Tiptap), availability status, coordinates, avatar upload, and PDF Resume upload/replace/remove + live download test button.
  - *AC:* Uploading PDF saves `resumeUrl/resumePath/resumeFileName`; replacing deletes old PDF in Supabase Storage; `profile` cache tag revalidated.
- [x] **T-09 · CRUD Projects (`/admin/projects`, `/new`, `/[id]`)**
  - Full table with featured/published toggles, drag-and-drop reorder, create/edit form with auto-slug, Tiptap case study editor, thumbnail + multi-image gallery upload, NDA toggle, and delete cleanup.
  - *AC:* Full create/edit/reorder/delete works; Vitest integration tests cover slug conflict & storage cleanup.
- [x] **T-10 · CRUD Professional Experience (`/admin/experience`)**
  - List + modal/sheet form with employment type enum, start/end dates + `isCurrent`, Tiptap description, tech tags, company logo upload, drag-and-drop reorder.
  - *AC:* Date validation enforces `endDate >= startDate`; mutations invalidate `experience` tag.
- [x] **T-11 · CRUD Education (`/admin/education`)**
  - List + modal/sheet form for institution, degree, field, dates + `isCurrent`, GPA, description, logo upload, drag-and-drop reorder.
  - *AC:* Full CRUD + reorder persists and invalidates `education` tag.
- [x] **T-12 · CRUD Skills (`/admin/skills`)**
  - Grouped/filterable table by `SkillCategory`, create/edit dialog with icon picker/key, `isFeatured` marquee toggle, drag-and-drop reorder.
  - *AC:* Full CRUD + reorder persists and invalidates `skills` tag.
- [x] **T-13 · CRUD Social Media & FAQ (`/admin/socials` & `/admin/faq`)**
  - Social Links CRUD (URL validation + visibility toggle + reorder) and FAQ CRUD (question + Tiptap answer + category + reorder).
  - *AC:* Invalid non-http/mailto URLs rejected; both invalidate their cache tags cleanly.

---

## Epic 4 — Phase 3: Contact Inbox & First-Party Analytics Dashboard

- [x] **T-14 · Contact Inbox (`/admin/messages`)**
  - TanStack Data Table with status filter tabs (`All`, `Unread`, `Read`, `Replied`, `Archived`), search, message detail sheet, status actions, `mailto:` quick reply, and delete.
  - *AC:* Marking a message `READ` updates sidebar unread badge immediately.
- [x] **T-15 · Analytics Tracking Pipeline & Resume Download Route**
  - Implement `/api/analytics/track` (bot filtering, rate limit, daily salted `sessionHash`), `/api/resume/download` (logs `RESUME_DOWNLOAD` + serves PDF), and lightweight client tracker hook for public pages.
  - *AC:* Visiting `/`, opening a project, clicking a social link, and downloading CV create accurate `AnalyticsEvent` rows without storing raw IPs.
- [x] **T-16 · Analytics Overview Dashboard (`/admin`)**
  - Server aggregators in `src/server/queries/analytics.ts` + date-range selector (`7d`, `30d`, `90d`, `all`), KPI cards, ShadCN/Recharts Area Chart (Views vs. Unique Visitors), Conversion Bar Chart, Top Projects table, and Recent Messages widget.
  - *AC:* Charts render gracefully with both zero data (empty state) and populated data; SQL uses indexed filters.

---

## Epic 5 — Phase 4: Dark Obsidian Luxury Public Portfolio (Static Excellence)

- [x] **T-17 · Public Layout, Tokens, Header & Monumental Footer**
  - Implement `globals.css` obsidian design tokens, SVG film grain layer, `(public)/layout.tsx` (RSC profile + socials), floating obsidian-glass Header with live `( GMT+7 )` clock & mobile full-screen menu drawer, and monumental `NICHOLAS.` watermark Footer.
  - *AC:* Pixel-crisp on 1440px and 390px; zero horizontal overflow; all links functional.
- [x] **T-18 · Hero & About Sections**
  - Build architectural hairline framed Hero (`+` corner crosshairs, availability badge, mixed Clash Display + Instrument Serif italic H1, Download Resume + View Work CTAs, bottom metadata rail) and About section (editorial manifesto, sanitized Tiptap bio, monochrome portrait `FIG. 02`, key facts).
  - *AC:* Instant SSR paint with zero empty flashes; Resume button links to `/api/resume/download`.
- [x] **T-19 · Selected Projects Showcase, Archive (`/projects`) & Case Study (`/projects/[slug]`)**
  - Build homepage Selected Works track (ready for desktop GSAP horizontal pin + responsive mobile stack, rolling odometer `DEV.001` badge, NDA/Case Study handling), `/projects` filterable archive, and `/projects/[slug]` rich sanitized Tiptap case study + gallery + dynamic SEO metadata.
  - *AC:* Un-published projects return `notFound()`; published case studies render cleanly with dynamic OpenGraph metadata.
- [x] **T-20 · Experience Timeline, Education Table, Skills Matrix & FAQ Accordion**
  - Build vertical obsidian Experience timeline rail with champagne nodes, crisp 1-line hairline Education rows, filterable Skills Matrix + restrained dark featured marquee, and accessible 1px hairline FAQ Accordion.
  - *AC:* All sections render live DB data from cached RSC queries; keyboard accessible accordion & tabs.
- [x] **T-21 · Public Contact Form + Resend Emails + Rate Limit**
  - Build split Contact section (React Hook Form + Zod + honeypot + Resend `@react-email` notification & auto-reply + direct email copy + tracked Social Media links).
  - *AC:* Valid submission saves to DB, triggers Resend, logs `CONTACT_SUBMIT`, and shows luxury confirmation state; spam honeypot silently blocked; rate limit returns clear error.

---

## Epic 6 — Phase 5: Motion Choreography (GSAP + Locomotive Scroll v5)

- [x] **T-22 · SmoothScrollProvider (Locomotive v5 + GSAP Sync)**
  - Implement `src/components/motion/SmoothScrollProvider.tsx` scoped strictly inside `(public)/layout.tsx`, synced with `ScrollTrigger`, auto-refreshing on pathname changes, and disabled when `prefers-reduced-motion: reduce`.
  - *AC:* Buttery 60fps scroll on desktop; native scroll preserved on mobile/reduced-motion and completely absent in `/admin`.
- [x] **T-23 · Hero Curtain Intro, Masked Text Reveals & About Scrub**
  - Implement ≤0.9s session-once curtain reveal, masked line-by-line Hero text reveal, hairline draw, and scroll-scrubbed About manifesto opacity (`0.22 → 1`).
  - *AC:* Zero blocking preloaders; zero blank `opacity: 0` traps on fast scroll.
- [x] **T-24 · Pinned Horizontal Selected Works & Micro-Interactions**
  - Add desktop-only (`gsap.matchMedia()`) vertical-to-horizontal pinned Selected Works showcase with live `01 / 04` counter, Experience timeline rail `scaleY` draw, rolling odometer hover indices, and subtle magnetic primary CTAs.
  - *AC:* Verified live in Chrome DevTools at 60fps across `1440px` and `390px` with zero CLS or stuck pins.

---

## Epic 7 — Phase 6 & 7: SEO, Full QA Suite & Deployment

- [x] **T-25 · SEO, Dynamic OG Image, Sitemap & Security Hardening**
  - Implement `src/app/opengraph-image.tsx`, `sitemap.ts`, `robots.ts`, `not-found.tsx`, security headers (`next.config.ts`), and final XSS/auth/rate-limit audit.
  - *AC:* Valid sitemap & OG preview; security headers & robots disallow `/admin` verified.
- [x] **T-26 · Complete Vitest & Playwright E2E Suite**
  - Author and pass all test suites defined in `docs/07-testing-plan.md`.
  - *AC:* `npm run typecheck && npm run lint && npm run test && npm run test:e2e` all pass 100% (25/25 Vitest, 13/13 Playwright E2E).
- [ ] **T-27 · Production Deployment (Vercel + Supabase + Resend)**
  - Configure production env vars, run `prisma migrate deploy`, verify Resend DNS domain, deploy to Vercel, and run production smoke verification.
  - *AC:* Live site + CMS + CV download + Contact email + Analytics verified end-to-end in production.
