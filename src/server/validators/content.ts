import { z } from "zod";
import { AnalyticsEventType, MessageStatus, SkillCategory } from "@prisma/client";
import { safeSocialUrlSchema } from "@/server/validators/common";

export const skillInputSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required.").max(60),
  category: z.nativeEnum(SkillCategory),
  iconKey: z.string().trim().max(60).optional().nullable(),
  proficiency: z.number().int().min(1).max(100).optional().nullable(),
  isFeatured: z.boolean(),
  isVisible: z.boolean(),
});

export type SkillInput = z.infer<typeof skillInputSchema>;

export const socialInputSchema = z.object({
  platform: z.string().trim().min(2, "Platform name is required.").max(60),
  label: z.string().trim().min(1, "Display label is required.").max(80),
  url: safeSocialUrlSchema,
  iconKey: z.string().trim().min(1, "Icon key is required.").max(40),
  isVisible: z.boolean(),
});

export type SocialInput = z.infer<typeof socialInputSchema>;

export const faqInputSchema = z.object({
  question: z.string().trim().min(5, "Question must be at least 5 characters.").max(240),
  answerHtml: z.string().trim().min(5, "Answer is required.").max(10000),
  category: z.string().trim().min(2).max(50),
  isPublished: z.boolean(),
});

export type FaqInput = z.infer<typeof faqInputSchema>;

export const updateMessageStatusSchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(MessageStatus),
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters.").max(160),
  message: z
    .string()
    .trim()
    .min(15, "Message must be at least 15 characters.")
    .max(4000),
  website: z.string().max(200).optional(), // Anti-bot honeypot
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;

export const analyticsTrackSchema = z.object({
  eventType: z.enum([
    AnalyticsEventType.PAGE_VIEW,
    AnalyticsEventType.PROJECT_VIEW,
    AnalyticsEventType.SOCIAL_CLICK,
  ]),
  path: z.string().trim().min(1).max(300).startsWith("/"),
  projectId: z.string().trim().min(1).max(64).optional().nullable(),
  targetLabel: z.string().trim().max(120).optional().nullable(),
  referrer: z.string().trim().max(500).optional().nullable(),
});

export type AnalyticsTrackInput = z.infer<typeof analyticsTrackSchema>;
