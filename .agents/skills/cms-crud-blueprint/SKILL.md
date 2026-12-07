---
name: cms-crud-blueprint
description: >-
  Use this skill when creating, modifying, or debugging any Admin CMS module,
  Server Action, Zod validator, Prisma mutation, Tiptap editor, Supabase Storage
  upload, or drag-and-drop reorder flow under src/app/(admin)/ or src/server/.
---

# CMS CRUD Vertical Slice Blueprint

Consult `docs/04-database-schema.md` and `docs/05-api-and-actions.md` for exact model fields, cache tags, and contracts before modifying any CMS module.

## Mandatory Vertical Slice Order

Execute these 6 steps in sequence for every CMS domain (`profile`, `projects`, `experience`, `education`, `skills`, `socials`, `faq`, `messages`):

### Step 1 — Zod Schema (`src/server/validators/<domain>.ts`)
- Define create, update, and reorder Zod schemas shared between React Hook Form and Server Actions.
- Enforce domain invariants (e.g., `endDate >= startDate` unless `isCurrent === true`; URL protocol allowlist `https://|http://|mailto:`; unique slug formatting).

### Step 2 — Server Actions (`src/server/actions/<domain>.ts`)
- Add `"use server";` at top of file.
- **Line 1 of every action:** Call `await requireAdminSession()` — never rely solely on middleware.
- Validate inputs with `schema.safeParse(input)` and return standardized `ActionResult<T>` with `fieldErrors` on failure.
- Sanitize any rich-text HTML field via `sanitizeRichText()` (`isomorphic-dompurify`) before writing to Prisma.
- For reorder mutations, update `sortOrder` inside `prisma.$transaction(...)`.
- When replacing or deleting records with Supabase Storage assets (`*Path`), remove the superseded object(s) from Supabase Storage cleanly.
- Call `revalidateTag(CACHE_TAGS.<domain>)` (and `revalidatePath(...)` for dynamic slugs) immediately after commit.

### Step 3 — Server Read Queries (`src/server/queries/<domain>.ts`)
- Separate **Admin queries** (fresh, includes unpublished items & drafts, guarded by session) from **Public queries** (filtered to `isPublished: true`, ordered by `sortOrder`, wrapped in `unstable_cache` with matching `CACHE_TAGS`).

### Step 4 — Admin UI (`src/app/(admin)/admin/<domain>/`)
- Use ShadCN UI components (`Table`/`DataTable`, `Dialog`/`Sheet`, `Form`, `Switch`, `Badge`, `Button`, `Sonner` toasts) with native browser scroll only.
- Use shared `TiptapEditor` for rich HTML fields, `MediaUploader` for Supabase Storage files, `SortableList` (`@dnd-kit`) for drag-and-drop `sortOrder`, and `DeleteConfirmDialog` before destructive deletes.
- Surface server `fieldErrors` directly onto form fields and show clear toast feedback.

### Step 5 — Automated Tests (`src/server/__tests__/<domain>.test.ts`)
- Add Vitest tests covering:
  1. Unauthorized session rejection (`code: "UNAUTHORIZED"`).
  2. Zod validation rejection on malformed input.
  3. Successful create/update/reorder/delete + exact `revalidateTag` call + storage cleanup (when applicable).

### Step 6 — Verification
- Run `npm run typecheck`, `npm run lint`, and targeted `npx vitest run <test-file>` before moving to the next task.
