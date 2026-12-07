import "server-only";
import { prisma } from "@/lib/prisma";

export async function getAdminProfile() {
  return prisma.siteProfile.findUnique({
    where: { id: "singleton" },
  });
}

export async function getAdminProjects() {
  return prisma.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: {
      _count: {
        select: { analyticsEvents: true },
      },
    },
  });
}

export async function getAdminProjectById(id: string) {
  return prisma.project.findUnique({ where: { id } });
}

export async function getAdminExperiences() {
  return prisma.experience.findMany({
    orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
  });
}

export async function getAdminEducations() {
  return prisma.education.findMany({
    orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
  });
}

export async function getAdminSkills() {
  return prisma.skill.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getAdminSocialLinks() {
  return prisma.socialLink.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function getAdminFaqs() {
  return prisma.faq.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export async function getAdminMessages() {
  return prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });
}

