# AGENTS.md — Project Rules for Nicholas Portfolio & CMS

These rules are always active for every task in `c:\Percodingan\nicholas_profile`.

---

## 1. Locked Tech Stack & Project Identity
- **Product:** Personal Portfolio & Self-Hosted CMS for **Nicholas**.
- **Language:** **Full English** across all Public UI, CMS UI, metadata, emails, and validation messages. Never mix Indonesian/English strings in UI copy.
- **Visual Direction:** **Dark Obsidian Luxury** (`#080808` canvas, `#F2F2F0` alabaster ink, `#C9A96E` champagne accent) with **Editorial Cinematic 60fps** motion.
- **Core Stack:**
  - Next.js (App Router, TypeScript `strict: true`) + Tailwind CSS v4 + ShadCN UI
  - PostgreSQL (Supabase Cloud) + Prisma ORM
  - Better Auth (single-admin locked, Prisma adapter)
  - Supabase Storage (images & CV PDF)
  - Tiptap (rich text editor) + `isomorphic-dompurify` (HTML sanitization)
  - Zod + `react-hook-form` (`@hookform/resolvers`) + `@t3-oss/env-nextjs`
  - GSAP + `@gsap/react` (`useGSAP`) + Locomotive Scroll v5 (Lenis-powered)
  - Resend + `@react-email/components`
  - Recharts (ShadCN Charts) + `@tanstack/react-table` + `@dnd-kit/core` / `@dnd-kit/sortable`
  - Vitest + `@testing-library/react` (Unit & Integration) + Playwright (E2E)

---

## 2. Source of Truth Documentation
Always consult the relevant spec in `docs/` before implementing a feature:
- `docs/00-reference-audit.md` — Visual & animation benchmarks + anti-patterns from 11 reference sites
- `docs/01-prd.md` — Product requirements (Public Portfolio & Admin CMS)
- `docs/02-design-system.md` — Color tokens, typography, layout rules, and GSAP motion spec
- `docs/03-architecture.md` — Route Groups, caching, auth, storage, analytics, and security architecture
- `docs/04-database-schema.md` — ERD, Prisma schema, indexes, and Supabase Postgres rules
- `docs/05-api-and-actions.md` — Server Actions, Route Handlers, Zod schemas, and cache tags
- `docs/06-feature-breakdown.md` — Atomic task backlog and Acceptance Criteria
- `docs/07-testing-plan.md` — Vitest & Playwright test matrix

Available custom project skills in `.agents/skills/`:
- `nicholas-design-motion` — Use for any `(public)` UI component, styling, typography, or GSAP/Locomotive animation task.
- `cms-crud-blueprint` — Use when implementing or modifying any Admin CMS module, Server Action, form, or Prisma CRUD workflow.
- `quality-verification` — Use before marking any feature or task complete.

---

## 3. Non-Negotiable Architecture & Security Guardrails

### Route Groups & Smooth Scroll Isolation
1. Strictly separate **`src/app/(public)/`**, **`src/app/(admin)/`**, and **`src/app/(auth)/`**.
2. **NEVER** mount `SmoothScrollProvider` (Locomotive Scroll v5) or GSAP `ScrollTrigger` inside `(admin)` or `(auth)` layouts. Admin CMS must use native browser scroll.
3. Public portfolio pages MUST fetch data via **React Server Components (RSC)** with `unstable_cache` / `revalidateTag` — never fetch primary portfolio lists purely via client `useEffect` (prevents empty-state flashes).

### Security, Auth & Validation
4. **Public sign-up MUST remain disabled.** Only the seeded single-admin account can access `/admin/*`.
5. **Every admin Server Action and `/api/upload` route MUST call `requireAdminSession()`** as its first executable statement before touching Prisma or Supabase Storage. Middleware alone is not sufficient.
6. **Validate every external input with Zod** (Server Actions, API routes, query params, and env vars). Never trust client payloads.
7. **Sanitize all Tiptap HTML** with `sanitizeRichText()` (`isomorphic-dompurify`) before persisting AND before rendering via `dangerouslySetInnerHTML`.
8. **Validate file uploads server-side** (MIME type whitelist + size limits: images ≤ 5MB `image/jpeg|png|webp|avif`, CV PDF ≤ 5MB `application/pdf`). Delete superseded/orphaned files from Supabase Storage cleanly.
9. **Rate-limit public write endpoints** (`/api/analytics/track`, Contact Form Server Action) and include a honeypot anti-bot field on the Contact Form.

### Database & Caching
10. Never edit production tables ad-hoc; all schema changes go through `prisma/schema.prisma` + Prisma migrations.
11. Every CMS mutation MUST call `revalidateTag(...)` (and `revalidatePath` where appropriate) for the affected public cache tag(s) so updates appear immediately on the public site.
12. All analytics queries MUST use indexed columns (`eventType`, `createdAt`, `path`) and never store raw visitor IP addresses (hash with daily rotating salt).

### Motion & Visual Integrity
13. Self-host display/body fonts via `next/font/local` or `next/font/google`. Never hotlink external font CDNs.
14. Every GSAP animation in React MUST use `useGSAP()` from `@gsap/react` with a `scope` ref and `gsap.matchMedia()` for responsive/reduced-motion safety.
15. Never create blocking percentage preloaders (>1.0s), never trap sections permanently at `opacity: 0`, never apply global `user-select: none`, and never add third-party chat/AI widgets.

---

## 4. Coding Conventions & Definition of Done
- TypeScript `strict: true`; avoid `any` (use `unknown` + Zod narrowing).
- Shared domain logic lives under `src/lib/` and `src/server/` (`src/server/actions/`, `src/server/queries/`, `src/server/validators/`).
- All Server Actions return the standardized `ActionResult<T>` discriminated union (`{ ok: true, data }` | `{ ok: false, error, fieldErrors? }`).
- A task is NOT complete until:
  1. `npx tsc --noEmit` passes with 0 errors.
  2. Lint passes cleanly.
  3. Relevant Vitest unit/integration tests pass (and Playwright E2E passes for affected flows).
  4. UI changes are visually verified across desktop (`1440px`) and mobile (`390px`) with zero console errors.
