# 02 — Design System & Editorial Motion Specification

> **Aesthetic Identity:** Dark Obsidian Luxury · Swiss-Editorial Discipline  
> **Motion Philosophy:** Editorial Cinematic — Weighted, purposeful, 60fps GPU-composited (`transform` & `opacity` only), zero gimmicks.

---

## 1. Visual Separation: Public Portfolio vs. Admin CMS

| Surface | Route Group | Visual Tone | Scroll Engine |
| :--- | :--- | :--- | :--- |
| **Public Portfolio** | `(public)` | Dark Obsidian Luxury (`#080808`), editorial typography, architectural `1px` hairlines, film grain, GSAP choreography | **Locomotive Scroll v5** (Lenis) synced with GSAP `ScrollTrigger` |
| **Admin CMS & Auth** | `(admin)` & `(auth)` | Clean, high-density Dark ShadCN workspace (`#09090B` / `#121215`), fast utilitarian forms, tables, charts, zero theatrical animations | **Native browser scroll ONLY** (prevents Tiptap, Dialog, and Data Table glitches) |

---

## 2. Color Tokens (Public Dark Obsidian Palette)

Defined in `src/app/globals.css` using CSS custom properties (Tailwind CSS v4 `@theme` tokens):

```css
:root {
  /* Obsidian Surfaces */
  --bg-obsidian:        #080808;   /* Primary page canvas */
  --bg-obsidian-deep:   #050506;   /* Footer / preloader / inset well */
  --bg-surface:         #111114;   /* Elevated cards & panels */
  --bg-surface-hover:   #17171B;   /* Hover elevation */
  --bg-glass:           rgba(14, 14, 18, 0.72);

  /* Architectural Hairlines */
  --border-hairline:    rgba(255, 255, 255, 0.09);
  --border-strong:      rgba(255, 255, 255, 0.18);
  --border-accent:      rgba(201, 169, 110, 0.42);

  /* Typography Ink */
  --ink-primary:        #F2F2F0;   /* Warm Alabaster (WCAG AAA on #080808) */
  --ink-secondary:      #A1A1AA;   /* Refined Zinc-400 (WCAG AA+) */
  --ink-muted:          #6B6B73;   /* Micro-metadata / dividers */

  /* Signature Luxury Accent (Used Sparingly — <10% of viewport) */
  --accent-champagne:   #C9A96E;   /* Burnished Champagne Gold */
  --accent-champagne-hi:#DFC28C;   /* Hover highlight */
  --accent-glow:        rgba(201, 169, 110, 0.14);

  /* Semantic Status */
  --status-available:   #4ADE80;   /* Subtle pulsing availability dot */
  --status-danger:      #EF4444;
}
```

### Atmospheric Restraint Rules
- **SVG Film Grain Overlay:** Fixed pointer-events-none subtle fractal noise at `opacity: 0.028` over `(public)` background only.
- **Volumetric Ambient Haze:** One restrained soft radial gradient (`rgba(201, 169, 110, 0.06)` blending into `transparent`) positioned behind Hero top-right and CTA card — never competing with text contrast.
- **No Neon Soup:** Never introduce bright lime, electric cyan, or rainbow gradients onto `(public)` pages.

---

## 3. Typography System

**Strict Hosting Rule:** All fonts MUST be self-hosted via `next/font/local` (`.woff2` in `src/assets/fonts/`) or `next/font/google`. Never hotlink third-party CDN font URLs.

| Role | Font Family | Weights | Usage & Optical Rules |
| :--- | :--- | :--- | :--- |
| **Display (`--font-display`)** | **Clash Display** (self-hosted `.woff2`, fallback `Syne` via `next/font/google`) | `400`, `500`, `600` | Hero H1 & Section Titles. **Prefer Medium `500`** (avoid bulky `800`/`900`). Tight tracking `-0.025em`, `line-height: 0.94–1.05`. |
| **Editorial Accent (`--font-serif`)** | **Instrument Serif** (via `next/font/google`, fallback `Playfair Display`) | `400 Italic` | Used selectively on 1–2 expressive anchor words inside Display headlines (e.g., `Engineering` *`enduring`* `digital systems.`). |
| **Body & UI (`--font-sans`)** | **Satoshi** (self-hosted `.woff2`, fallback `Plus Jakarta Sans` via `next/font/google`) | `400`, `500`, `600` | Paragraphs, navigation, buttons, cards, case study prose, and Admin CMS. Clean `line-height: 1.65`. |
| **Technical Meta (`--font-mono`)** | **JetBrains Mono** (via `next/font/google`) | `400`, `500` | Eyebrow indices `(01)`, `FIG. 01`, odometer counters `DEV.001`, date ranges, live clock `( GMT+7 )`, tech tags. `11px–12px`, `letter-spacing: 0.18em`, uppercase. |

### Fluid Type Scale
- **Hero Monumental H1:** `clamp(2.75rem, 7.2vw, 6.75rem)` · `font-weight: 500` · `leading-[0.96]`
- **Section Heading H2:** `clamp(2rem, 4.5vw, 4rem)` · `font-weight: 500` · `leading-[1.04]`
- **Editorial Manifesto Lead:** `clamp(1.375rem, 2.5vw, 2.35rem)` · `font-weight: 400` · `leading-[1.3]`
- **Body Copy:** `1rem` (`16px`) – `1.0625rem` (`17px`), max measure `65ch`
- **Micro Tag (`.editorial-tag`):** `0.6875rem` (`11px`), uppercase, `tracking-[0.2em]`, `font-mono`

---

## 4. Layout, Grid & Architectural Ornaments

- **Max Container Width:** `1360px` (`max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12`).
- **Architectural Hairline Grid:** `1px solid var(--border-hairline)` full-bleed horizontal section separators and subtle `+` corner crosshairs (`12px × 12px`, `var(--ink-muted)`) framing the Hero and CTA containers.
- **Section Eyebrow Convention:** Every major section opens with a consistent Swiss index label:
  - `(01) ABOUT` · `(02) SELECTED WORKS` · `(03) EXPERIENCE` · `(04) EDUCATION` · `(05) CAPABILITIES & STACK` · `(06) FAQ` · `(07) CONTACT`
- **Signature CTA Component:**
  - **Primary Luxury CTA:** Split editorial button `[ Download Resume ] [ ↓ ]` or `[ Let's Talk ] [ ↗ ]` — crisp alabaster fill `#F2F2F0` with obsidian text `#080808`, transitioning smoothly to champagne accent `#C9A96E` on hover with diagonal arrow translation.
  - **Secondary Hairline CTA:** Transparent surface, `1px solid var(--border-strong)`, alabaster text, subtle surface fill on hover.
- **Editorial Image Frames:** Subtle grayscale-to-color hover reveal on monochrome portrait (`FIG. 02`), viewfinder corner ticks on project showcase thumbnails, `aspect-[16/10]` standardized project cover aspect ratio.

---

## 5. Motion Choreography Spec (GSAP + Locomotive Scroll v5)

### Core Engineering Rules (Zero Blank Voids · 60fps Guaranteed)
1. **Scoped exclusively inside `(public)`:** Wrap `(public)/layout.tsx` in `<SmoothScrollProvider>`. Never import Locomotive Scroll or GSAP ScrollTrigger inside `(admin)`.
2. **Mandatory `@gsap/react`:** Every animated component MUST use `useGSAP(() => { ... }, { scope: containerRef })` so all tweens and `ScrollTrigger` instances revert cleanly on route unmount.
3. **Never Trap Content at `opacity: 0`:**
   - Avoid hiding full sections at `opacity: 0` with late triggers.
   - Use `gsap.from(...)` with `ScrollTrigger` firing early (`start: 'top 90%'`, `once: true`) OR subtle `opacity: 0.25 → 1` scroll-scrubbing so content always remains discoverable even on fast scrolling or screenshot crawlers.
4. **Responsive via `gsap.matchMedia()`:**
   - Pinned horizontal showcases, custom parallax depth, and magnetic button offsets activate **only on `(min-width: 1024px) and (prefers-reduced-motion: no-preference)`**.
   - Touch/mobile viewports receive clean, native-feeling reveals with zero horizontal scroll hijacking.
5. **Respect `prefers-reduced-motion: reduce`:** Disable Locomotive smooth inertia, skip curtain intro, disable scroll pinning, and render immediate crisp opacity transitions (`duration: 0.15`).

### Section-by-Section Animation Blueprint

| Section | Motion Pattern | Timing & Easing |
| :--- | :--- | :--- |
| **Initial Curtain** | Minimal monogram `N.` fade + vertical clip-path curtain lift (`yPercent: -100`) once per browser session (`sessionStorage`) | `0.85s` total, `power4.inOut` — **never blocks >1.0s** |
| **Hero Entrance** | Masked line-by-line `translateY(105%) → 0` text reveal + hairline `scaleX(0 → 1)` draw + metadata fade | `0.9s`, stagger `0.08s`, `power3.out` |
| **About Manifesto** | Scroll-scrubbed word opacity highlight (`opacity: 0.22 → 1`) + subtle image scale parallax (`1.06 → 1.0`) | `scrub: 0.6`, `start: 'top 80%'`, `end: 'bottom 55%'` |
| **Selected Works (Desktop)** | GSAP `ScrollTrigger` pinned horizontal gallery track + live progress counter (`01 / 04`) + viewfinder hover scale + rolling odometer digits (`001`) | `pin: true`, `scrub: 1`, `anticipatePin: 1` (desktop `>=1024px` only) |
| **Experience Timeline** | Vertical champagne hairline rail draws downwards (`scaleY: 0 → 1`) as user scrolls past career nodes | `scrub: 0.5`, node reveal stagger `0.1s` |
| **Education & FAQ** | Crisp `1px` row stagger fade-up (`y: 20 → 0`) + smooth CSS grid-row / GSAP height accordion expand | `0.55s`, `power2.out` |
| **Skills Marquee** | Seamless dual-direction GPU `translateX` infinite ticker pausing smoothly on hover | CSS/GSAP `linear`, `will-change: transform` |
| **Route Transitions** | Run `ScrollTrigger.refresh()` on pathname change inside `SmoothScrollProvider`; scroll cleanly to top on route change | Immediate sync |
