import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/cache-tags";

const PUBLIC_REVALIDATE_SECONDS =
  process.env.NODE_ENV === "development" ? 5 : 3600;

export const getPublicProfile = unstable_cache(
  async () => {
    return prisma.siteProfile.findUnique({ where: { id: "singleton" } });
  },
  ["public-profile"],
  { tags: [CACHE_TAGS.profile], revalidate: PUBLIC_REVALIDATE_SECONDS },
);

export const getPublicFeaturedProjects = unstable_cache(
  async () => {
    return prisma.project.findMany({
      where: { isPublished: true, featured: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
  },
  ["public-featured-projects"],
  { tags: [CACHE_TAGS.projects], revalidate: PUBLIC_REVALIDATE_SECONDS },
);

export const getPublicProjects = unstable_cache(
  async () => {
    return prisma.project.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
  },
  ["public-projects"],
  { tags: [CACHE_TAGS.projects], revalidate: PUBLIC_REVALIDATE_SECONDS },
);

export async function getPublicProjectBySlug(slug: string) {
  const fetcher = unstable_cache(
    async (projectSlug: string) => {
      return prisma.project.findFirst({
        where: { slug: projectSlug, isPublished: true },
      });
    },
    ["public-project-by-slug", slug],
    { tags: [CACHE_TAGS.projects], revalidate: PUBLIC_REVALIDATE_SECONDS },
  );
  return fetcher(slug);
}

export const getPublicExperiences = unstable_cache(
  async () => {
    return prisma.experience.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
    });
  },
  ["public-experiences"],
  { tags: [CACHE_TAGS.experience], revalidate: PUBLIC_REVALIDATE_SECONDS },
);

export const getPublicEducations = unstable_cache(
  async () => {
    return prisma.education.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
    });
  },
  ["public-educations"],
  { tags: [CACHE_TAGS.education], revalidate: PUBLIC_REVALIDATE_SECONDS },
);

export const getPublicSkills = unstable_cache(
  async () => {
    return prisma.skill.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
  },
  ["public-skills"],
  { tags: [CACHE_TAGS.skills], revalidate: PUBLIC_REVALIDATE_SECONDS },
);

export const getPublicSocialLinks = unstable_cache(
  async () => {
    return prisma.socialLink.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
  },
  ["public-socials"],
  { tags: [CACHE_TAGS.socials], revalidate: PUBLIC_REVALIDATE_SECONDS },
);

export const getPublicFaqs = unstable_cache(
  async () => {
    return prisma.faq.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
  },
  ["public-faqs"],
  { tags: [CACHE_TAGS.faq], revalidate: PUBLIC_REVALIDATE_SECONDS },
);

