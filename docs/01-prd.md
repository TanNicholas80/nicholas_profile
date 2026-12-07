# 01 — Product Requirements Document (PRD)

> **Project:** Nicholas — Personal Luxury Portfolio & CMS Platform  
> **Language:** Full English (Public Website & Admin CMS)  
> **Visual Direction:** Dark Obsidian Luxury · Editorial Cinematic (60fps)  
> **Primary Stack:** Next.js (App Router, TypeScript), Tailwind CSS v4, ShadCN UI, PostgreSQL + Prisma ORM, Supabase Storage, Better Auth, Tiptap, Zod, GSAP + Locomotive Scroll v5, Resend, Recharts, Vitest, Playwright

---

## 1. Product Vision & Goals

Build a distinctive, quietly luxurious, high-performance personal portfolio and self-hosted Content Management System (CMS) for **Nicholas** that:
1. **Commands executive first impressions** for international recruiters, founders, and high-value engineering clients through editorial Dark Obsidian craft and buttery 60fps scroll choreography.
2. **Eliminates code deployments for content updates** via a dedicated, secure Admin CMS supporting full CRUD across profile/bio, resume PDF attachment, projects (with rich Tiptap case studies), professional experience, education, skills, social links, and FAQs.
3. **Provides actionable visibility** directly inside the CMS Dashboard via built-in privacy-friendly first-party analytics (visitors, page views, top projects, resume downloads, contact conversions) and a structured Contact Inbox.

---

## 2. Target Personas

| Persona | Primary Objective | Key Flows |
| :--- | :--- | :--- |
| **Tech Recruiter / Hiring Manager** | Quickly verify Nicholas's seniority, engineering depth, work history, education, and grab the latest PDF resume. | Scan Hero → Experience & Education → Inspect 1–2 Project Case Studies → Click **Download Resume** → Reach out via Contact Form or LinkedIn. |
| **Founder / Freelance Client** | Assess taste, craft, execution quality, and availability for a high-stakes build. | Experience visual craft & motion → Browse Featured Works & live links → Read FAQ → Submit project inquiry via Contact Form. |
| **Nicholas (Site Owner / Admin)** | Update portfolio content effortlessly, replace CV PDF anytime, respond to inbound inquiries, and monitor traffic/engagement. | Sign in at `/login` → Monitor Dashboard KPIs & charts → Read/manage Contact Inbox → Create/edit/reorder Projects, Experience, Education, Skills, Socials, FAQ → Upload new Resume PDF. |

---

## 3. Functional Requirements — Public Portfolio (`(public)`)

All public pages render **server-side via Next.js React Server Components (RSC)** backed by PostgreSQL/Prisma with tag-based caching (`revalidateTag`) so visitors never see empty loading flashes and crawlers index complete HTML.

### 3.1 Global Chrome
- **Deterministic Curtain Intro:** Subtle, non-blocking ≤1.0s brand entrance reveal on first session load (skipped when `prefers-reduced-motion: reduce` is active).
- **Navigation Header:** Brand wordmark (`NICHOLAS.`), section anchor/page links (`Work`, `About`, `Experience`, `FAQ`, `Contact`), live local timezone indicator `( GMT+7 )` on desktop, quick **Resume** download trigger, and high-contrast `Let's Talk ↗` CTA. Responsive full-screen overlay menu drawer on mobile.
- **Footer:** Framed collaboration CTA card, 3-column structured navigation (`Index`, `Social`, `Direct Contact`), live availability status, edge-to-edge oversized brand watermark (`NICHOLAS.`), copyright notice, and smooth `Back to Top ↑` trigger.

### 3.2 Homepage Sections (`/`)
1. **Hero Section:** Architectural 1px hairline framed layout with availability badge (managed from CMS), monumental mixed-type headline, positioning bio, dual CTAs (**Download Resume** + **View Selected Work**), and editorial bottom metadata bar (`ROLE` | `LOCATION — FIG. 01` | `SCROLL ↓`).
2. **About Section:** Scroll-scrubbed editorial statement + rich bio content (from `SiteProfile` Tiptap JSON/HTML), monochrome portrait (`FIG. 02`), concise key facts (Location, Focus, Experience Years, Availability), and Resume Download button.
3. **Selected Projects Showcase:**
   - Displays featured, published projects ordered by `sortOrder`.
   - Desktop: GSAP ScrollTrigger pinned horizontal editorial track with live index counter (`01 / 04`), viewfinder frames, project category/year, tech stack pills, live URL / GitHub links, and `View Case Study ↗` CTA.
   - Mobile: Clean vertical editorial card stack.
   - Link to full archive (`/projects`).
4. **Professional Experience:** Vertical editorial timeline rail showing role, company (with optional link/logo), employment type, location, date range (`Present` if current), rich Tiptap achievements/highlights, and tech tags.
5. **Education History:** Structured hairline editorial rows/timeline showing institution, degree, field of study, period, optional GPA/honors, and description.
6. **Skills & Tech Stack:** Categorized filterable Skills Matrix (`All`, `Frontend`, `Backend`, `Database & Cloud`, `Tools & Motion`) plus a restrained infinite dark marquee of featured technologies.
7. **FAQ Section:** Crisp 1px hairline expandable accordion (accessible keyboard navigation, smooth height animation) answering common hiring/collaboration questions managed via CMS.
8. **Contact & Social Media Section:**
   - Validated Contact Form (`Name`, `Email`, `Subject`, `Message` + hidden anti-bot honeypot field).
   - Submitting persists to `ContactMessage`, triggers email notification to Nicholas + optional polished confirmation email to sender via **Resend**, records an `AnalyticsEvent (CONTACT_SUBMIT)`, and displays immediate feedback.
   - Direct email copy-to-clipboard button + Social Media links managed from CMS (clicking records `SOCIAL_CLICK`).

### 3.3 Dedicated Public Sub-Routes
- **`/projects`**: Complete searchable & category-filterable project archive.
- **`/projects/[slug]`**: Full Case Study view rendering cover visual, project metadata (`Year`, `Role`, `Category`, `Live URL`, `Repository`), sanitized rich **Tiptap** case study narrative, image gallery lightbox/stack, tech stack badges, and next-project navigation. Automatically records `PROJECT_VIEW` analytics event.
- **`/api/resume/download`**: Dedicated download endpoint that logs a `RESUME_DOWNLOAD` analytics event and serves/redirects cleanly to the active CV PDF stored in Supabase Storage with proper `Content-Disposition` filename.

---

## 4. Functional Requirements — Admin CMS Dashboard (`(admin)`)

Protected strictly by **Better Auth** session middleware + Server Action authorization checks. Public sign-up is **disabled** (single admin account seeded/configured exclusively for Nicholas).

### 4.1 Authentication (`/login`)
- Clean dark ShadCN login form (`Email` + `Password`) powered by Better Auth.
- Unauthenticated access to `/admin/*` immediately redirects to `/login`.
- Session sign-out button in CMS sidebar/header.

### 4.2 Analytics & Monitoring Dashboard (`/admin`)
- **Date Range Filter:** Last 7 days / 30 days / 90 days / All time.
- **KPI Summary Cards:**
  - Total Page Views & Unique Visitors (privacy-friendly daily `sessionHash`)
  - Contact Inquiries (with unread count badge)
  - Resume Downloads
  - Project Case Study Views
- **Interactive Charts (ShadCN Charts / Recharts):**
  - Traffic Trend Area/Line Chart (Page Views vs. Unique Visitors over time)
  - Event Conversion Breakdown Bar Chart (Project Views, Resume Downloads, Social Clicks, Contact Submissions)
- **Top Performing Projects Table** (ranked by views) & **Recent Contact Inquiries Preview**.

### 4.3 Contact Inbox (`/admin/messages`)
- Searchable, filterable TanStack Data Table (`All`, `Unread`, `Read`, `Replied`, `Archived`).
- Detail drawer/dialog displaying full sender name, email, subject, timestamp, and message.
- One-click actions: Mark as Read / Replied / Archived, copy email, `mailto:` quick reply, or delete.

### 4.4 Profile & Resume Management (`/admin/profile`)
- Edit display name, hero headline, subtitle, location, availability toggle & badge label, contact email, SEO meta title/description.
- **Rich Bio Editor** powered by **Tiptap** (headings, bold/italic, links, bullet lists, blockquotes).
- **Avatar Image Upload** to Supabase Storage (with preview & automatic cleanup of replaced file).
- **Attach CV / Resume PDF** upload to Supabase Storage (strict `.pdf` MIME + max size 5MB validation, preview metadata/filename/updated date, test download link, and replace/remove).

### 4.5 CRUD Modules (Standardized UX)
All CRUD modules support **Create**, **Read/List**, **Update**, **Delete (with confirmation dialog)**, **Visibility toggle (`isPublished` / `isVisible`)**, and **Drag-and-Drop ordering (`@dnd-kit`, updating `sortOrder`)**:
1. **CRUD Projects (`/admin/projects`):** Title, auto-generated editable unique `slug`, summary, rich **Tiptap** Case Study editor (supports inline image uploads to Supabase Storage), category, year, role, tech stack tags, Live URL, Repo URL, thumbnail upload, multi-image gallery upload, `featured` toggle, `isPublished` toggle, NDA flag (`isNda`).
2. **CRUD Professional Experience (`/admin/experience`):** Company name, role/title, employment type (`Full-time`, `Contract`, `Freelance`, `Internship`), location, start/end dates, `isCurrent` toggle, rich **Tiptap** description, tech tags, company URL, optional logo upload.
3. **CRUD Education (`/admin/education`):** Institution name, degree, field of study, start/end dates, `isCurrent` toggle, optional GPA/grade, description, optional institution logo upload.
4. **CRUD Skills (`/admin/skills`):** Skill name, category (`Frontend`, `Backend`, `Database & Cloud`, `DevOps & Tools`, `Design & Motion`), icon key (`lucide` / `simple-icons` slug or custom SVG URL), proficiency level (optional), `isFeatured` toggle (controls marquee inclusion).
5. **CRUD Social Media (`/admin/socials`):** Platform name, display label/handle, URL, icon identifier, `isVisible` toggle.
6. **CRUD FAQ (`/admin/faq`):** Question, rich/formatted Answer (Tiptap or clean markdown/text), optional category (`Hiring`, `Projects`, `Process`), `isPublished` toggle.

---

## 5. Non-Functional Requirements (NFRs)

| Category | Target Specification |
| :--- | :--- |
| **Performance** | Desktop Lighthouse Performance ≥ 90; CLS < 0.05; smooth 60fps scroll/animations; zero main-thread preloader freezes. |
| **Accessibility** | Full keyboard navigation, WCAG AA contrast on body & buttons, `prefers-reduced-motion` support disabling/simplifying GSAP scroll pins & smooth scroll, semantic landmarks. |
| **Security** | Better Auth HTTP-only cookies, server-side auth check on every admin Server Action & upload endpoint, Zod input validation on every boundary, XSS sanitization (`isomorphic-dompurify`) on all rendered Tiptap HTML, rate limiting + honeypot on public Contact & Analytics endpoints, strict file MIME & size validation on Supabase Storage uploads. |
| **SEO & Social Sharing** | Dynamic Metadata API on `/` and `/projects/[slug]`, dynamic OpenGraph image (`next/og`), auto-generated `sitemap.ts` and `robots.ts`, clean semantic URLs. |
| **Reliability & Testability** | Automated Vitest suite (unit + integration) and Playwright E2E suite covering both Public Visitor and Admin CMS critical journeys. |

---

## 6. Out of Scope (v1.0)
- Multi-tenant CMS or public user registration.
- Multi-language (i18n) content switching (locked to Full English for v1.0).
- Blog / newsletter subscription system (can be added cleanly in v2.0).
- Third-party live chat / AI bot widgets (explicitly excluded to protect Dark Obsidian Luxury aesthetics).
