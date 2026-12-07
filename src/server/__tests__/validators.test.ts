import { describe, expect, it } from "vitest";
import { EmploymentType, SkillCategory } from "@prisma/client";
import { projectInputSchema } from "@/server/validators/projects";
import {
  educationInputSchema,
  experienceInputSchema,
} from "@/server/validators/career";
import {
  contactFormSchema,
  skillInputSchema,
  socialInputSchema,
} from "@/server/validators/content";

describe("CMS Zod validators", () => {
  it("validates project slugs and years strictly", () => {
    const valid = projectInputSchema.safeParse({
      title: "Obsidian Engine",
      slug: "obsidian-engine",
      summary: "Luxury headless storefront built with Next.js and Prisma.",
      contentHtml: "<p>Full architecture case study details.</p>",
      category: "Full-Stack",
      role: "Lead Engineer",
      year: "2026",
      gallery: [],
      techStack: ["Next.js", "PostgreSQL"],
      isNda: false,
      featured: true,
      isPublished: true,
    });
    expect(valid.success).toBe(true);

    const badSlug = projectInputSchema.safeParse({
      title: "Obsidian Engine",
      slug: "Bad Slug With Spaces!",
      summary: "Luxury headless storefront built with Next.js and Prisma.",
      contentHtml: "<p>Full architecture case study details.</p>",
      category: "Full-Stack",
      role: "Lead Engineer",
      year: "2026",
      gallery: [],
      techStack: [],
      isNda: false,
      featured: false,
      isPublished: true,
    });
    expect(badSlug.success).toBe(false);
  });

  it("enforces experience and education date range invariants", () => {
    const invertedDates = experienceInputSchema.safeParse({
      company: "Acme Corp",
      role: "Engineer",
      employmentType: EmploymentType.FULL_TIME,
      location: "Jakarta",
      startDate: "2025-05-01",
      endDate: "2024-01-01",
      isCurrent: false,
      descriptionHtml: "<p>Built scalable APIs and frontend apps.</p>",
      techTags: [],
      isPublished: true,
    });
    expect(invertedDates.success).toBe(false);

    const currentRoleWithoutEndDate = experienceInputSchema.safeParse({
      company: "Acme Corp",
      role: "Senior Engineer",
      employmentType: EmploymentType.FULL_TIME,
      location: "Jakarta",
      startDate: "2025-05-01",
      endDate: "",
      isCurrent: true,
      descriptionHtml: "<p>Leading full-stack architecture.</p>",
      techTags: ["Next.js"],
      isPublished: true,
    });
    expect(currentRoleWithoutEndDate.success).toBe(true);

    const eduMissingEnd = educationInputSchema.safeParse({
      institution: "University",
      degree: "BSc",
      fieldOfStudy: "Computer Science",
      startDate: "2020-08-01",
      endDate: "",
      isCurrent: false,
      isPublished: true,
    });
    expect(eduMissingEnd.success).toBe(false);
  });

  it("blocks javascript: URLs on social links while allowing https and mailto", () => {
    expect(
      socialInputSchema.safeParse({
        platform: "GitHub",
        label: "@nicholas",
        url: "https://github.com/nicholas",
        iconKey: "github",
        isVisible: true,
      }).success,
    ).toBe(true);

    expect(
      socialInputSchema.safeParse({
        platform: "Email",
        label: "Email",
        url: "mailto:nicholas@example.com",
        iconKey: "mail",
        isVisible: true,
      }).success,
    ).toBe(true);

    expect(
      socialInputSchema.safeParse({
        platform: "Bad",
        label: "Bad",
        url: "javascript:alert(1)",
        iconKey: "globe",
        isVisible: true,
      }).success,
    ).toBe(false);
  });

  it("validates skills and contact form constraints", () => {
    expect(
      skillInputSchema.safeParse({
        name: "PostgreSQL",
        category: SkillCategory.DATABASE_CLOUD,
        proficiency: 92,
        isFeatured: true,
        isVisible: true,
      }).success,
    ).toBe(true);

    expect(
      contactFormSchema.safeParse({
        name: "Jane Doe",
        email: "jane@company.com",
        subject: "Principal Engineer Role",
        message: "We loved your portfolio and would like to schedule a call.",
        website: "",
      }).success,
    ).toBe(true);
  });
});
