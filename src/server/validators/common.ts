import { z } from "zod";

export const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^https?:\/\/.+/i.test(val),
    "Must be a valid http:// or https:// URL.",
  );

export const safeSocialUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required.")
  .refine(
    (val) => /^(https?:\/\/|mailto:).+/i.test(val),
    "URL must start with https://, http://, or mailto:.",
  );

export const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1, "At least one item is required."),
});

export const galleryItemSchema = z.object({
  url: z.string().url("Valid image URL is required."),
  path: z.string().min(1, "Storage path is required."),
  caption: z.string().trim().max(160).optional(),
});

export type GalleryItem = z.infer<typeof galleryItemSchema>;

export function parseOptionalUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function parseTagsCsv(raw: string | string[]): string[] {
  if (Array.isArray(raw)) {
    return raw.map((t) => t.trim()).filter(Boolean);
  }
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}
