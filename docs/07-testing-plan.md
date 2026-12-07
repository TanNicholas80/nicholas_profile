# 07 — Testing & Quality Gate Matrix

> **Unit & Integration:** Vitest + `@testing-library/react`  
> **End-to-End (E2E):** Playwright (Chromium desktop `1440×900` & mobile `390×844`)  
> **Visual & Motion QA:** Chrome DevTools live audit (FPS, CLS, Console, Reduced Motion)

---

## 1. Testing Pyramid & Responsibilities

| Layer | Tool | Scope | Mocking Policy |
| :--- | :--- | :--- | :--- |
| **Unit Tests** | Vitest | Zod validators, Tiptap HTML sanitizer (`sanitize.ts`), `slugify`, `formatDateRange`, daily `sessionHash` generator, bot UA detector, analytics aggregation math | Pure functions — no external network/DB |
| **Integration Tests** | Vitest | Server Actions (`projects`, `experience`, `education`, `skills`, `socials`, `faq`, `profile`, `contact`), `requireAdminSession()` unauthorized rejection, cache tag invalidation calls, Resend trigger payloads | Mock Resend SDK, Supabase Storage client, `revalidateTag`, and Better Auth session helper; test against test DB or strict Prisma test double |
| **E2E Tests** | Playwright | Full browser user journeys across Public Portfolio (`(public)`), Auth (`/login`), and Admin CMS (`(admin)`), verifying live end-to-end DB persistence and public revalidation | Real Next.js server + test PostgreSQL database; mock/intercept Resend email delivery in E2E env |

---

## 2. Unit Test Matrix (`src/**/__tests__/*.test.ts`)

1. **`sanitize.test.ts`**
   - Preserves valid Tiptap HTML (`<p>`, `<h2>`, `<strong>`, `<em>`, `<a href="https://...">`, `<ul>`, `<li>`, `<blockquote>`, `<code>`, `<img>`).
   - Strips `<script>`, `onerror="..."`, `onclick="..."`, `<iframe>`, and `javascript:` `href` payloads.
2. **`validators.test.ts`**
   - Project schema rejects invalid slugs, malformed URLs, empty titles.
   - Experience & Education schemas reject `endDate < startDate` when `isCurrent === false`, and clear `endDate` when `isCurrent === true`.
   - Social Link schema accepts `https://` and `mailto:`, rejects `javascript:`.
   - Contact schema enforces message min/max length and handles honeypot field.
3. **`analytics.test.ts`**
   - `computeSessionHash` returns deterministic SHA-256 for same IP+UA+day, rotates next day, never exposes raw IP.
   - Bot User-Agent filter blocks `Googlebot`, `curl`, `HeadlessChrome` crawlers cleanly.
   - Date-range bucket generator fills zero-count days so Recharts line charts never break on sparse traffic.
4. **`upload-validation.test.ts`**
   - Enforces MIME whitelist (`image/jpeg|png|webp|avif`, `application/pdf`) and 5MB cap; rejects `.exe`, `.svg` XSS scripts, and oversized buffers.

---

## 3. Integration Test Matrix (`src/server/__tests__/*.integration.test.ts`)

1. **Auth Boundary Guard:** Every admin Server Action returns `{ ok: false, code: "UNAUTHORIZED" }` when `getSession()` is `null` or non-admin.
2. **Contact Submission Flow:** Valid submission inserts `ContactMessage`, invokes Resend notification email, inserts `AnalyticsEvent (CONTACT_SUBMIT)`. Filled honeypot returns neutral success without writing DB or calling Resend. Exceeding rate limit returns `{ ok: false, code: "RATE_LIMITED" }`.
3. **CMS CRUD & Revalidation:** Creating/updating/deleting a Project, Experience, Education, Skill, Social, or FAQ writes cleanly via Prisma, calls `revalidateTag` with the exact domain tag, and cleans up replaced/deleted Supabase Storage paths.
4. **Duplicate Project Slug:** Returns `{ ok: false, code: "CONFLICT", fieldErrors: { slug: [...] } }`.

---

## 4. Playwright E2E Test Matrix (`e2e/*.spec.ts`)

### 4.1 `e2e/public-portfolio.spec.ts`
- **Homepage Render & Navigation:** Loads `/` cleanly with zero console/page errors; Hero, About, Selected Works, Experience, Education, Skills, FAQ, Contact, and Footer are all visible (no stuck `opacity: 0` voids).
- **Project Case Study Navigation:** Clicking a Featured Project opens `/projects/[slug]`, renders sanitized Tiptap content, and returning to `/` keeps scroll functional.
- **Skills Filter & FAQ Accordion:** Filtering Skills by category updates displayed items; clicking an FAQ item expands its answer smoothly.
- **Resume Download Tracking:** Clicking `Download Resume` hits `/api/resume/download` (verified `200`/`302` PDF response) and increments resume download analytics.
- **Contact Form Submission:** Submitting valid inquiry shows confirmation toast/state and appears in Admin Inbox.
- **Reduced Motion & Mobile Viewport:** Re-verifies key flows at `390×844` and with `reducedMotion: 'reduce'`.

### 4.2 `e2e/admin-cms.spec.ts`
- **Auth Protection:** Visiting `/admin` logged out redirects to `/login`; invalid password shows error; valid seeded credentials sign into `/admin`.
- **Analytics Dashboard:** Renders KPI cards and Recharts containers without console errors; switching range (`7d` → `30d`) updates view.
- **End-to-End CRUD Propagation (Hero Flow):**
  1. Admin creates a new published & featured Project in `/admin/projects/new` (including Tiptap description).
  2. Navigate to public `/projects/[slug]` → verify new project renders live with exact content.
  3. Admin updates title → reload public page → verify revalidated immediately.
  4. Admin deletes test project → verify `/projects/[slug]` returns `404`.
- **Contact Inbox Lifecycle:** Admin opens newly submitted message in `/admin/messages`, marks it `REPLIED`, verifies badge updates, then cleans up test message.
- **Education / Experience / Skills / Socials / FAQ Smoke:** Create → verify on `/` → delete cleanup.

---

## 5. Mandatory Verification Gate Commands

Run before closing every major phase or PR:

```bash
npm run typecheck      # tsc --noEmit
npm run lint           # ESLint / Next lint
npm run test           # Vitest unit & integration suite
npm run build          # Next.js production build check
npm run test:e2e       # Playwright E2E suite (desktop + mobile)
```
