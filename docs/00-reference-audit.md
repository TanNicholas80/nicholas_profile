# 00 — Reference Website Visual & Technical Audit

> **Audit Date:** 2026-11-24  
> **Viewport:** 1440×900 Desktop (Chrome 157 live DevTools inspection + visual captures)  
> **Aligned Target:** **Dark Obsidian Luxury** · **Full English** · **Editorial Cinematic (60fps GSAP + Locomotive Scroll v5)** · **Supabase Cloud (PostgreSQL + Storage)**

---

## 1. Per-Site Audit Breakdown

### 1.1 `https://www.alvalens.my.id/#home` — Monochrome Full-Page Snap
- **Status:** `200 OK` · Next.js App Router + Tailwind CSS v4 + Framer Motion
- **Palette:** Monochrome Light (`#E5E7EB` / `#EAEAEA` canvas, `#000000` ink, `#6B7280` muted, `#374151` dark charcoal CTA surfaces, grayscale editorial portraits).
- **Typography:** `Jost` (display) + `Poppins` (body).
- **Layout & Navigation:** Full-viewport vertical snap across 4 slides (`#home`, `#about`, `#projects`, `#contact`) + multi-page `/about` and `/projects`. Minimal 2-bar hamburger menu + floating left-edge vertical section rail + bottom `SCROLL` hairline cue.
- **Standout Details:** Grayscale editorial photography discipline, offset double horizontal accent bars beneath titles, minimal floating section indicator rail.
- **Pitfalls to Avoid:** Third-party IntelliTicks chatbot widget popping up bottom-right disrupts quiet luxury; homepage hides real project cards behind an extra click.

### 1.2 `https://fiqri-ardiansyah.vercel.app/` — Heavy Preloader Stall (Anti-Pattern)
- **Status:** **Timed out (>20s)** & locked Chrome's main thread on a percentage preloader (`1%` → `2%`).
- **Key Takeaway:** **Critical anti-pattern.** Heavy asset/WebGL blocking preloaders ruin both perceived luxury and Core Web Vitals. Nicholas's preloader must be a **≤1.0s deterministic CSS/GSAP curtain** (or instant paint reveal) that never stalls on asset loading.

### 1.3 `https://adityasemara.com/` — Gold-Standard Dark Obsidian Swiss Editorial ⭐ *(Primary Visual Benchmark)*
- **Status:** `200 OK` · Next.js + Turbopack + Tailwind CSS v4 + **Lenis smooth scroll**
- **Palette:** Deep Obsidian `#080808`, Alabaster foreground `#F0F0F0`, subtle hairlines `rgba(255,255,255,0.10–0.15)`, crisp single accent split CTA (`[Label] [↗]`).
- **Typography:** Variable neo-grotesque **`Switzer Variable`** (`font-weight: 500` Medium at monumental `7.75rem` / `124px` uppercase — refined rather than clunky bold).
- **Layout & Navigation:** Minimal header with wordmark left, live location & ticking local timezone clock `( Jakarta, ID )` `( GMT+7, HH:MM )`, and `= ( Menu )` right opening a full-screen preview drawer. Flow: Monumental Hero → `(About Me)` statement + monochrome portrait → `/01`–`/04` interactive rows → staggered 2-col Selected Works → structured 3-column Footer + oversized watermark brand wordmark + `Back to Top`.
- **Standout Details:** `#080808` + `#F0F0F0` high-contrast discipline, Medium-weight monumental display typography, parenthetical Swiss indices `(About Me)` / `(04)`, slash-prefixed rows `/01`, live timezone telemetry, split square CTA + arrow button.
- **Pitfalls to Avoid:** Scroll-gated work imagery remaining blank before viewport entry.

### 1.4 `https://www.jesky.dev/` — Cyberpunk WebGL + Bilingual Editorial
- **Status:** `200 OK` (gated behind a blocking `70%` audio/music preloader requiring click). Next.js + MUI + Tailwind + Three.js.
- **Palette:** Pitch black `#000000`, `#FFFFFF`, neon cyan `#00E5FF` + magenta `#D946EF`.
- **Typography:** `Montserrat` (`900` display / `300-400` body).
- **Layout & Navigation:** Centered dark-glass floating pill navbar (`Projects | Profile | Contact`), vertical `Last Updated` edge rail, full-width enterprise project cards with structured metadata (`YEAR | LOCATION | ROLE`) and explicit **`VIEW CASE STUDY` vs. `UNDER NDA`** status handling, filterable 26-skill matrix (`ALL / FRONTEND / BACKEND / CLOUD / TOOLS`), structured career + education + certifications timeline, FAQ, Contact.
- **Standout Details:** Centered floating glass pill navbar; filterable categorized Skill Matrix; honest NDA/Case Study badge pattern; strong executive credibility density.
- **Pitfalls to Avoid:** Mandatory blocking preloader waiting for user click; global `user-select: none` preventing recruiters from copying email/text; mixing MUI + Tailwind.

### 1.5 `https://aafrzl.my.id/` — Architectural Frame + GSAP Editorial
- **Status:** `200 OK` · Next.js + Tailwind + **GSAP** + Sanity CMS
- **Palette:** Textured Obsidian `#111111` with subtle film grain noise, crisp `1px` perimeter architectural frames, contrasting white gallery band, back to `#0B0B0B` footer.
- **Typography:** **`Clash Display`** (`520`/`590` variable medium) at `clamp(3rem, 10vw, 10rem)`.
- **Layout & Navigation:** Full-viewport 1px hairline border frame enclosing Hero; stacked monumental typography left + pulsing availability indicator + portrait right; 2×2 architectural bordered Project cards with **rolling odometer digit indices (`DEV. 001`)**; ultra-clean hairline FAQ Accordion (`Any questions?`).
- **Standout Details:** 1px architectural perimeter hairlines; **Clash Display Medium** scale; rolling odometer project counters on hover; subtle film grain over dark obsidian; refined hairline FAQ accordion.
- **Pitfalls to Avoid:** Floating bottom-left AI widget colliding with the email link; copy typo (`"Avaible"`).

### 1.6 `https://radifa.my.id/` — Playful Neo-Brutalist Interactive
- **Status:** `200 OK` · Next.js App Router + Tailwind
- **Palette & Typography:** Playful light neo-brutalist (`#FFFFFF`, `#183153`, `#FFD43B`) with `Plus Jakarta Sans`.
- **Standout Details:** Subtle text scramble/decode micro-interaction (useful only when heavily restrained in monospace micro-labels).
- **Pitfalls to Avoid:** Emoji nav, doodle wallpaper, cartoon graphics, and pixel pets clash completely with Dark Obsidian Luxury.

### 1.7 `https://www.syfrsam.space/` — Volumetric Dark Obsidian Editorial ⭐ *(Strong Structural Benchmark)*
- **Status:** `200 OK` · Next.js + Turbopack + Tailwind + Supabase
- **Palette:** Obsidian `#050505` / `#080808` with diagonal grainy volumetric light rays, crisp `#FFFFFF` primary, zinc muted secondary, glowing accent pills.
- **Typography:** **`Clash Display Variable`** (`5.25rem`, `font-weight: 500`, `tracking-tight`, `leading-[1.04]`) paired with **`Satoshi Variable`** — a top-tier modern luxury pairing.
- **Layout & Navigation:** Centered floating glass pill nav + right CTA pill (`Let's Talk`). Flow: Status dot + dual-tone Clash Display Hero → infinite **Tech Stack icon marquee** → centered About manifesto (scroll-linked reveal) → Selected Works → vertical **Career Path timeline rail** with circular nodes and right-aligned dates → 1-line hairline Recognition/Education rows → centered obsidian framed CTA card → minimal footer.
- **Standout Details:** `Clash Display` + `Satoshi` pairing; diagonal volumetric grain atmosphere; super clean vertical Career Path rail; 1-line hairline tabular Education/Recognition layout; framed obsidian CTA card above footer.
- **Pitfalls to Avoid:** Client-side DB fetching flashing `"No projects found."` before hydration (**must use Next.js RSC with server-side Prisma + cache**); mixed Indonesian/English promo banner; floating chat FAB.

### 1.8 `https://farrelzv-red.vercel.app/` — Interactive 3D & Variable Text Pressure
- **Status:** `200 OK` (external Cloudinary font returned **`404`**, causing Times New Roman fallback). Next.js + Prismic + Three.js.
- **Palette:** Midnight slate `#0A0F1F` with soft radial top spotlight + subtle film grain + crisp inverted white `Contact Me ↗` CTA.
- **Standout Details:** Subtle film-grain + top-center ambient spotlight over deep dark canvas; ultra-minimal floating top bar.
- **Pitfalls to Avoid:** **Never load critical display fonts from third-party CDNs** (always self-host `.woff2` via `next/font/local` or `next/font/google`); mixed Indonesian modal on an English page.

### 1.9 `https://www.alieffauzan.com/` — Kinetic GSAP + Lenis Poster
- **Status:** `200 OK` · Next.js + Turbopack + **GSAP + Lenis** (`div#smooth-wrapper`, `html.lenis`)
- **Palette & Typography:** Warm cream `#FFE9CF` + espresso `#270F03` (`Anton` + `Work Sans`).
- **Standout Details:** Numbered `01`–`04` Experience & Education cards with role/date metadata; opposite-direction dual-row Tech Stack marquee; clean project status pills (`ACTIVE` / `COMPLETED`).
- **Pitfalls to Avoid:** Aggressive scroll-gating leaving empty vertical gaps before scroll triggers fire; brutalist cream poster styling does not fit Dark Obsidian Luxury.

### 1.10 `https://hi.oktaa.my.id/` — Editorial Italic Serif + Bold Sans Contrast
- **Status:** `200 OK` · Next.js + Turbopack + Tailwind v4 + Framer Motion
- **Palette:** Pitch Obsidian `#000000` Hero & Footer with soft warm radial ambient glow top-right.
- **Typography:** **`Playfair Display`** (expressive italic) + **`Outfit`** (geometric bold sans) + **`Lora`**.
- **Standout Details:** **Inline Italic Serif + Architectural Sans headline contrast** (e.g., *Crafting* DIGITAL SYSTEMS) — immediately communicates editorial luxury; warm ambient radial spotlight over deep obsidian; odometer project indices.
- **Pitfalls to Avoid:** Middle sections trapped at `opacity: 0` prior to scroll intersection, leaving an empty white void.

### 1.11 `https://idanabdll.me/` — Cinematic Editorial + Pinned Horizontal Gallery ⭐ *(Top Animation Benchmark)*
- **Status:** `200 OK` · Nuxt 3 + Tailwind + Supabase
- **Palette:** Deep Midnight Obsidian `#0A0B0F` / `#08090C` with subtle architectural dot-matrix overlay, corner crosshairs `+`, crisp `border-white/25` hairlines, monumental footer wordmark.
- **Typography:** **`Clash Display`** (`font-weight: 500`, `line-height: 0.9`, `-0.02em`) + **`Satoshi`** + ultra-tracked technical micro-labels (`11px`, `600`, `letter-spacing: 0.22em`, uppercase).
- **Layout & Navigation:** Hero framed with corner crosshairs (`+`), edition tag `(PORTFOLIO — 2026)`, rotating circular SVG scroll/availability badge, bottom hairline metadata bar (`ROLE` | `GPS COORDINATES — FIG. 01` | `SCROLL ↓`). Selected Works uses a **Vertical-to-Horizontal Scroll-Pinned Gallery** with live `01 / 04` counter and viewfinder corner brackets. Clean grouped **Experience & Education** section, dual tech marquee, edge-to-edge monumental footer wordmark.
- **Standout Details:** Corner crosshairs `+` & `FIG. 01` editorial photography captions; `.v3-tag` tracked technical micro-typography; **GSAP ScrollTrigger pinned horizontal Selected Work showcase** (desktop only) with `01 / 04` progress indicator; monumental full-bleed footer wordmark.
- **Pitfalls to Avoid:** Mixed Indonesian/English copy; playful sticker badges slightly diluting quiet luxury; sections trapped at `opacity: 0`.

---

## 2. Cross-Site Synthesis: Nicholas's Signature Blend

To build a portfolio that feels **genuinely unique, cohesive, and quietly luxurious** (rather than a patchwork of 11 templates), we synthesize the top structural, visual, and kinetic strengths into a single unified identity:

| Dimension | Synthesized Decision for Nicholas | Inspired By |
| :--- | :--- | :--- |
| **Canvas & Atmosphere** | Deep Obsidian `#080808` / `#0A0A0C`, elevated `#111114` surfaces, `1px` hairlines (`rgba(255,255,255,0.09)`), `2.5%` SVG film grain + subtle top-right volumetric ambient haze | `adityasemara`, `syfrsam`, `aafrzl`, `idanabdll` |
| **Luxury Accent** | Restrained **Warm Champagne Gold `#C9A96E`** (hover `#DFC28C`) + crisp Alabaster `#F2F2F0` primary ink & `#8E8E93` muted stone (zero loud neon clutter) | Editorial refinement over `adityasemara` & `hi.oktaa` |
| **Typography Trio** | **Display:** `Clash Display` (Medium `500`, tight tracking) · **Editorial Italic Accent:** `Instrument Serif` / `Playfair Display` (Italic on 1–2 hero/section anchor words) · **Body/UI:** `Satoshi` (or `Plus Jakarta Sans` / `Inter` fallback) · **Micro-Meta:** `JetBrains Mono` (`11px`, `0.20em` tracking) — **100% self-hosted / `next/font`** | `syfrsam`, `idanabdll`, `hi.oktaa`, `adityasemara` |
| **Header & Nav** | Minimal fixed obsidian-glass top bar: `NICHOLAS.` left · centered pill links (`Work`, `About`, `Experience`, `FAQ`, `Contact`) + live local clock `( GMT+7 )` on wide screens · right `Resume ↓` & `Let's Talk ↗` CTA + full-screen mobile menu drawer | `adityasemara`, `syfrsam`, `jesky` |
| **Hero Composition** | Architectural `1px` hairline framed viewport, corner crosshairs `+`, availability badge (`● AVAILABLE FOR SELECT PROJECTS`), monumental mixed-type headline, concise value proposition, dual CTA (`Download Resume` + `Explore Work`), bottom hairline metadata rail (`FULL-STACK ENGINEER` \| `FIG. 01 — 2026` \| `SCROLL ↓`) | `adityasemara`, `idanabdll`, `aafrzl`, `hi.oktaa` |
| **Projects Showcase** | **Desktop:** GSAP ScrollTrigger pinned horizontal gallery (`01 / 04` counter, viewfinder corner brackets, rolling odometer `DEV.001`, hover image parallax, `VIEW CASE STUDY ↗`) · **Mobile:** smooth vertical editorial stack · Plus dedicated `/projects` filterable archive & `/projects/[slug]` rich Tiptap case study page | `idanabdll`, `aafrzl`, `jesky`, `adityasemara` |
| **About, Experience & Education** | Scroll-scrubbed About manifesto (starts readable at `opacity: 0.25`, never `0`) + monochrome portrait (`FIG. 02`) → Vertical Career Timeline rail with circular gold nodes → Structured 1-line hairline Education table | `syfrsam`, `adityasemara`, `idanabdll` |
| **Skills, FAQ, Contact & Footer** | Categorized filterable Skills Matrix + subtle restrained dark marquee → Crisp `1px` hairline FAQ Accordion → Split obsidian Contact Form (Zod + Resend + Rate Limit) + direct social links → Framed CTA block + 3-column Footer + monumental `NICHOLAS.` watermark + `Back to Top ↑` | `jesky`, `aafrzl`, `syfrsam`, `adityasemara`, `idanabdll` |
| **Non-Negotiable Anti-Patterns Avoided** | Zero blocking WebGL/percentage preloaders · Zero `opacity: 0` blank voids · Zero client-side `"No projects found"` flashes (use RSC!) · Zero third-party font CDNs · Zero floating chat/AI widgets · Zero `user-select: none` · Zero mixed ID/EN copy | `fiqri-ardiansyah`, `jesky`, `farrelzv`, `alvalens`, `syfrsam`, `hi.oktaa` |
