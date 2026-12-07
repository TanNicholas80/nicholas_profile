---
name: quality-verification
description: >-
  Use this skill before completing any feature, epic, PR, or bug fix to run the
  project's mandatory typecheck, lint, Vitest, Playwright E2E, security, and
  Chrome DevTools visual/motion verification gates.
---

# Quality Verification Gate

Consult `docs/07-testing-plan.md` for full test scenarios and acceptance criteria.

## 1. Static & Automated Code Gates
Run all checks after finishing edits (fix every error before re-running):

```bash
npm run typecheck
npm run lint
npm run test
```

For phase completion, route changes, auth/CMS mutations, or pre-deployment checks, also run:

```bash
npm run build
npm run test:e2e
```

## 2. Security & Boundary Sanity Checklist
Before marking any backend or CMS change done, verify:
- [ ] Every admin Server Action & `/api/upload` starts with `await requireAdminSession()`.
- [ ] Public sign-up remains disabled in Better Auth.
- [ ] All user-supplied rich text (`bioHtml`, `contentHtml`, `descriptionHtml`, `answerHtml`) passes through `sanitizeRichText()` before saving and rendering.
- [ ] Public write endpoints (Contact Form, `/api/analytics/track`) enforce Zod validation and rate limiting.
- [ ] Every CMS mutation calls `revalidateTag(...)` for affected public cache tags.
- [ ] No secrets or service-role keys are exposed in `NEXT_PUBLIC_*` variables or client bundles.

## 3. Visual, Motion & Responsive Audit (UI Changes)
When modifying `(public)` or `(admin)` pages, verify in Chrome DevTools:
- [ ] **Desktop (`1440×900`) & Mobile (`390×844`):** Zero horizontal overflow, zero clipped text, crisp contrast.
- [ ] **Console & Network:** Zero console errors, zero uncaught page errors, zero `404` font/image requests.
- [ ] **No Blank Scroll Voids:** Scrolling rapidly from top to bottom reveals every section reliably (no element permanently trapped at `opacity: 0`).
- [ ] **Admin Scroll Isolation:** `/admin/*` uses native browser scroll with zero Locomotive Scroll / GSAP ScrollTrigger interference.
- [ ] **Reduced Motion:** Emulating `prefers-reduced-motion: reduce` keeps the entire portfolio readable and functional.
