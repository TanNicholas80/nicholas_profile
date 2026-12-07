---
name: nicholas-design-motion
description: >-
  Use this skill when building, styling, or animating any public-facing UI component
  under src/app/(public)/ or src/components/public/ or src/components/motion/ for
  Nicholas's portfolio. Enforces the Dark Obsidian Luxury design system, typography,
  and 60fps GSAP + Locomotive Scroll v5 choreography rules.
---

# Nicholas Design & Motion Skill

Consult `docs/02-design-system.md` and `docs/00-reference-audit.md` for full token definitions and benchmark details before editing public UI.

## 1. Visual Discipline (Dark Obsidian Luxury)
1. **Palette Restraint:** Use `#080808` obsidian canvas (`--bg-obsidian`), `#111114` elevated surface (`--bg-surface`), `rgba(255,255,255,0.09)` hairlines (`--border-hairline`), `#F2F2F0` alabaster ink, and **Warm Champagne Gold `#C9A96E`** sparingly (<10% viewport). Never add neon cyan/lime/rainbow glows or generic SaaS gradients.
2. **Typography Hierarchy:**
   - Display headings (`Clash Display` / `--font-display`) MUST use **Medium `500`** weight with tight tracking (`-0.025em`) and tight leading (`0.95–1.05`).
   - Pair 1–2 expressive anchor words inside key display headlines with **italic serif** (`Instrument Serif` / `--font-serif`).
   - Technical micro-labels (`(01)`, `FIG. 01`, `DEV.001`, dates) use `JetBrains Mono` at `11px`, uppercase, `tracking-[0.18em]`.
   - Never load fonts from third-party CDNs; use `next/font/local` or `next/font/google`.
3. **Architectural Polish:** Frame hero and major sections with crisp `1px` hairlines and subtle `+` corner crosshairs. Keep English copy sharp, concise, and free of mixed Indonesian strings.
4. **Hard Exclusions:** Never add floating chat/AI bot widgets, never apply global `user-select: none`, never flash `"No projects found"` from client-side fetching (fetch via cached RSC).

## 2. GSAP + Locomotive Scroll v5 Rules (60fps & Zero Blank Voids)
1. **Strict Route Isolation:** Smooth scrolling lives ONLY inside `src/app/(public)/layout.tsx`. Never mount `SmoothScrollProvider` inside `(admin)` or `(auth)`.
2. **Use `@gsap/react`:** Always wrap GSAP setup inside `useGSAP(() => { ... }, { scope: containerRef })` so tweens and `ScrollTrigger` instances revert cleanly on unmount.
3. **Responsive & Reduced-Motion Guard:** Gate desktop-heavy choreography (pinned horizontal Selected Works, parallax depth, magnetic buttons) with `gsap.matchMedia()`:
   ```ts
   const mm = gsap.matchMedia();
   mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
     // Pinned horizontal track & parallax
   });
   ```
4. **Never Trap Content Invisible:**
   - Never build blocking percentage preloaders (>1.0s). Keep any initial curtain deterministic (`<= 0.9s`, session-once).
   - Trigger reveal animations early (`start: "top 90%"`, `once: true`) or scrub from readable `opacity: 0.22` to `1` so fast scrolling never leaves blank gaps.
   - Animate GPU-composited properties (`transform`, `opacity`, `clip-path`) only — avoid animating `height`, `top`, `left`, or `filter: blur()` on large layers.
5. **Route Navigation Sync:** Call `ScrollTrigger.refresh()` after route transitions inside `SmoothScrollProvider`.

## 3. Verification Checklist
- Inspect desktop (`1440×900`) and mobile (`390×844`) layouts for zero horizontal overflow, legible contrast, and 60fps scrolling.
- Confirm `prefers-reduced-motion: reduce` disables smooth scroll inertia and scroll pins cleanly.
- Confirm zero console errors and zero `404` font or media requests.
