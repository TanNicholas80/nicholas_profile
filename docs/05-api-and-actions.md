# 05 — Server Actions, API Routes & Validation Contracts

> **Validation:** Every boundary validates input via Zod schemas in `src/server/validators/`.  
> **Auth Rule:** Every Admin action and `/api/upload` calls `await requireAdminSession()` as line 1.

---

## 1. Standard Response Contract (`ActionResult<T>`)

All Server Actions in `src/server/actions/` MUST return this strict discriminated union so client forms handle field-level errors and toast messages consistently:

```ts
export type ActionResult<T = void> =
  | { ok: true; data: T; message?: string }
  | {
      ok: false;
      error: string;
      code?: "UNAUTHORIZED" | "VALIDATION_ERROR" | "NOT_FOUND" | "RATE_LIMITED" | "CONFLICT" | "INTERNAL_ERROR";
      fieldErrors?: Record<string, string[]>;
    };
```

---

## 2. Cache Tag Map (`src/lib/cache-tags.ts`)

| Tag Constant | Invalidated By | Consumed By |
| :--- | :--- | :--- |
| `profile` | `updateProfileAction`, `updateResumeAction`, `removeResumeAction` | Public Layout, Hero, About, Footer, Metadata |
| `projects` | `createProjectAction`, `updateProjectAction`, `deleteProjectAction`, `reorderProjectsAction` | Homepage Selected Works, `/projects`, `/projects/[slug]`, `sitemap.ts` |
| `experience` | `createExperienceAction`, `updateExperienceAction`, `deleteExperienceAction`, `reorderExperienceAction` | Homepage Experience Timeline |
| `education` | `createEducationAction`, `updateEducationAction`, `deleteEducationAction`, `reorderEducationAction` | Homepage Education History |
| `skills` | `createSkillAction`, `updateSkillAction`, `deleteSkillAction`, `reorderSkillsAction` | Homepage Skills Matrix & Marquee |
| `socials` | `createSocialAction`, `updateSocialAction`, `deleteSocialAction`, `reorderSocialsAction` | Header, Contact Section, Footer |
| `faq` | `createFaqAction`, `updateFaqAction`, `deleteFaqAction`, `reorderFaqsAction` | Homepage FAQ Accordion |

---

## 3. Public Server Actions & Route Handlers

| Endpoint / Action | Method / Type | Rate Limit | Input Contract (Zod) | Side Effects |
| :--- | :--- | :--- | :--- | :--- |
| `submitContactAction` | Server Action | 5 / hr / IP | `{ name, email, subject, message, website? (honeypot) }` | Save `ContactMessage`, send Resend notification + auto-reply, log `AnalyticsEvent (CONTACT_SUBMIT)` |
| `/api/analytics/track` | `POST` | 60 / min / IP | `{ eventType: "PAGE_VIEW" \| "PROJECT_VIEW" \| "SOCIAL_CLICK", path, projectId?, targetLabel?, referrer? }` | Filter bots, compute daily `sessionHash`, insert `AnalyticsEvent` |
| `/api/resume/download` | `GET` | 30 / min / IP | None (reads `SiteProfile.resumeUrl`) | Log `AnalyticsEvent (RESUME_DOWNLOAD)`, stream/redirect PDF with clean `Content-Disposition: attachment; filename="..."` |
| `/api/auth/[...all]` | `GET` / `POST` | Better Auth | Better Auth sign-in/sign-out/session endpoints | Sign-up disabled; session cookies only |

---

## 4. Admin Server Actions (`requireAdminSession()` Mandatory)

### 4.1 Profile & Resume (`src/server/actions/profile.ts`)
- `updateProfileAction(input)` — Updates `SiteProfile` fields, sanitizes `bioHtml`, invalidates `profile`.
- `updateResumeAction({ resumeUrl, resumePath, resumeFileName, resumeSizeBytes })` — Deletes previous `resumePath` from Supabase Storage, saves new metadata, invalidates `profile`.
- `removeResumeAction()` — Deletes stored PDF from Supabase Storage, clears resume fields, invalidates `profile`.

### 4.2 Projects (`src/server/actions/projects.ts`)
- `createProjectAction(input)` — Validates unique `slug` (returns `CONFLICT` if duplicate), sanitizes `contentHtml`, auto-assigns next `sortOrder`, invalidates `projects`.
- `updateProjectAction(id, input)` — Cleans up replaced thumbnail/removed gallery images in Supabase Storage, sanitizes `contentHtml`, invalidates `projects` + old/new `/projects/[slug]`.
- `deleteProjectAction(id)` — Deletes thumbnail & gallery files in Supabase Storage, deletes DB row, invalidates `projects`.
- `toggleProjectFlagsAction(id, { featured?, isPublished? })` — Quick switch from table.
- `reorderProjectsAction(orderedIds: string[])` — Transactional `sortOrder` update (`prisma.$transaction`).

### 4.3 Experience (`src/server/actions/experience.ts`)
- `createExperienceAction(input)` · `updateExperienceAction(id, input)` · `deleteExperienceAction(id)` · `reorderExperienceAction(orderedIds)`
- Validates `endDate >= startDate` unless `isCurrent === true` (in which case `endDate` is cleared to `null`). Sanitizes `descriptionHtml`. Invalidates `experience`.

### 4.4 Education (`src/server/actions/education.ts`)
- `createEducationAction(input)` · `updateEducationAction(id, input)` · `deleteEducationAction(id)` · `reorderEducationAction(orderedIds)`
- Same date-range validation (`isCurrent` vs `endDate`). Invalidates `education`.

### 4.5 Skills (`src/server/actions/skills.ts`)
- `createSkillAction(input)` · `updateSkillAction(id, input)` · `deleteSkillAction(id)` · `reorderSkillsAction(orderedIds)`
- Invalidates `skills`.

### 4.6 Social Links (`src/server/actions/socials.ts`)
- `createSocialAction(input)` · `updateSocialAction(id, input)` · `deleteSocialAction(id)` · `reorderSocialsAction(orderedIds)`
- Validates `url` starts with `https://`, `http://`, or `mailto:`. Invalidates `socials`.

### 4.7 FAQ (`src/server/actions/faq.ts`)
- `createFaqAction(input)` · `updateFaqAction(id, input)` · `deleteFaqAction(id)` · `reorderFaqsAction(orderedIds)`
- Sanitizes `answerHtml`. Invalidates `faq`.

### 4.8 Contact Messages (`src/server/actions/messages.ts`)
- `updateMessageStatusAction(id, status: MessageStatus)` — Sets `repliedAt` when marked `REPLIED`.
- `deleteMessageAction(id)` — Deletes message permanently.

### 4.9 Authenticated Media Upload Route (`/api/upload`)
- `POST /api/upload` (`multipart/form-data`: `file`, `bucket: "portfolio-media" | "resumes"`, `folder: "avatars" | "projects" | "logos" | "resumes"`):
  1. Verifies `requireAdminSession()`.
  2. Validates MIME type and size (≤ 5MB).
  3. Uploads buffer via Supabase service-role client with non-colliding UUID filename.
  4. Returns `{ ok: true, data: { url, path, fileName, sizeBytes } }`.
- `DELETE /api/upload` (`{ bucket, path }`):
  1. Verifies `requireAdminSession()`.
  2. Validates path belongs to an allowed folder prefix (prevents path traversal).
  3. Deletes object from Supabase Storage.
