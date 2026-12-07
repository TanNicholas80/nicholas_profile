import { z } from "zod";
import { EmploymentType } from "@prisma/client";
import { safeUrlSchema } from "@/server/validators/common";

const dateField = z
  .string()
  .trim()
  .min(1, "Date is required.")
  .refine((val) => !Number.isNaN(Date.parse(val)), "Invalid date format.");

const optionalDateField = z
  .string()
  .trim()
  .optional()
  .nullable()
  .refine(
    (val) => !val || !Number.isNaN(Date.parse(val)),
    "Invalid date format.",
  );

export const experienceInputSchema = z
  .object({
    company: z.string().trim().min(2, "Company name is required.").max(120),
    role: z.string().trim().min(2, "Role title is required.").max(120),
    employmentType: z.nativeEnum(EmploymentType),
    location: z.string().trim().min(2, "Location is required.").max(120),
    startDate: dateField,
    endDate: optionalDateField,
    isCurrent: z.boolean(),
    descriptionHtml: z.string().trim().min(10, "Description is required.").max(20000),
    techTags: z.array(z.string().trim().min(1).max(40)).max(20),
    companyUrl: safeUrlSchema.optional().nullable(),
    logoUrl: safeUrlSchema.optional().nullable(),
    logoPath: z.string().trim().optional().nullable(),
    isPublished: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (!data.isCurrent && !data.endDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "End date is required unless this is your current role.",
      });
    }
    if (!data.isCurrent && data.endDate) {
      if (Date.parse(data.endDate) < Date.parse(data.startDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endDate"],
          message: "End date must be on or after start date.",
        });
      }
    }
  });

export type ExperienceInput = z.infer<typeof experienceInputSchema>;

export const educationInputSchema = z
  .object({
    institution: z.string().trim().min(2, "Institution name is required.").max(140),
    degree: z.string().trim().min(2, "Degree is required.").max(120),
    fieldOfStudy: z.string().trim().min(2, "Field of study is required.").max(140),
    location: z.string().trim().max(120).optional().nullable(),
    startDate: dateField,
    endDate: optionalDateField,
    isCurrent: z.boolean(),
    gpa: z.string().trim().max(32).optional().nullable(),
    description: z.string().trim().max(2000).optional().nullable(),
    logoUrl: safeUrlSchema.optional().nullable(),
    logoPath: z.string().trim().optional().nullable(),
    isPublished: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (!data.isCurrent && !data.endDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "End date is required unless currently enrolled.",
      });
    }
    if (!data.isCurrent && data.endDate) {
      if (Date.parse(data.endDate) < Date.parse(data.startDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endDate"],
          message: "End date must be on or after start date.",
        });
      }
    }
  });

export type EducationInput = z.infer<typeof educationInputSchema>;
