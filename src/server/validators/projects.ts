import { z } from "zod";
import { galleryItemSchema, safeUrlSchema } from "@/server/validators/common";

export const projectInputSchema = z.object({
  title: z.string().trim().min(2, "Project title is required.").max(120),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(120)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens.",
    ),
  summary: z.string().trim().min(10, "Summary must be at least 10 characters.").max(400),
  contentHtml: z.string().trim().min(10, "Case study content is required.").max(60000),
  category: z.string().trim().min(2, "Category is required.").max(60),
  role: z.string().trim().min(2, "Role is required.").max(80),
  year: z
    .string()
    .trim()
    .regex(/^\d{4}(?:–\d{4}|-\d{4}|–Present|-Present)?$/, "Use a valid year (e.g. 2026)."),
  clientName: z.string().trim().max(100).optional().nullable(),
  thumbnailUrl: safeUrlSchema.optional().nullable(),
  thumbnailPath: z.string().trim().optional().nullable(),
  gallery: z.array(galleryItemSchema).max(12),
  techStack: z.array(z.string().trim().min(1).max(40)).max(24),
  liveUrl: safeUrlSchema.optional().nullable(),
  repoUrl: safeUrlSchema.optional().nullable(),
  isNda: z.boolean(),
  featured: z.boolean(),
  isPublished: z.boolean(),
});

export type ProjectInput = z.infer<typeof projectInputSchema>;

export const toggleProjectFlagsSchema = z.object({
  id: z.string().min(1),
  featured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});
