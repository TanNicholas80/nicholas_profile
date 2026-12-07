import { z } from "zod";

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(80),
  brandMonogram: z.string().trim().min(1, "Brand wordmark is required.").max(32),
  roleTitle: z.string().trim().min(2, "Role title is required.").max(100),
  heroHeadline: z.string().trim().min(4, "Hero headline is required.").max(160),
  heroAccentWord: z.string().trim().max(48).optional().nullable(),
  heroSubtitle: z.string().trim().min(10, "Hero subtitle is required.").max(400),
  aboutManifesto: z.string().trim().min(10, "About manifesto is required.").max(600),
  bioHtml: z.string().trim().min(10, "Bio content is required.").max(20000),
  location: z.string().trim().min(2, "Location is required.").max(100),
  timezone: z.string().trim().min(2, "Timezone is required.").max(64),
  coordinates: z.string().trim().max(64).optional().nullable(),
  yearsExperience: z.number().min(0).max(60),
  isAvailable: z.boolean(),
  availabilityLabel: z.string().trim().min(2).max(120),
  email: z.string().trim().email("Valid contact email is required."),
  avatarUrl: z.string().trim().url().optional().nullable().or(z.literal("")),
  avatarPath: z.string().trim().optional().nullable().or(z.literal("")),
  seoTitle: z.string().trim().max(120).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const updateResumeSchema = z.object({
  resumeUrl: z.string().url("Valid resume URL is required."),
  resumePath: z.string().min(1, "Resume storage path is required."),
  resumeFileName: z.string().trim().min(1).max(200),
  resumeSizeBytes: z.number().int().positive().max(5 * 1024 * 1024),
});

export type UpdateResumeInput = z.infer<typeof updateResumeSchema>;
