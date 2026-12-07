"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminSession } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { prisma } from "@/lib/prisma";
import { sanitizeRichText } from "@/lib/sanitize";
import { deleteStorageObjects, STORAGE_BUCKETS } from "@/lib/supabase";
import {
  actionFail,
  actionOk,
  actionValidationFail,
  type ActionResult,
} from "@/types/actions";
import {
  projectInputSchema,
  toggleProjectFlagsSchema,
  type ProjectInput,
} from "@/server/validators/projects";
import {
  galleryItemSchema,
  parseOptionalUrl,
  reorderSchema,
} from "@/server/validators/common";
import { handleActionError } from "@/server/actions/_helpers";

function extractGalleryPaths(rawGallery: unknown): string[] {
  const parsed = galleryItemSchema.array().safeParse(rawGallery);
  if (!parsed.success) return [];
  return parsed.data.map((g) => g.path);
}

export async function createProjectAction(
  input: ProjectInput,
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    await requireAdminSession();

    const parsed = projectInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const data = parsed.data;
    const conflict = await prisma.project.findUnique({
      where: { slug: data.slug },
      select: { id: true },
    });
    if (conflict) {
      return actionFail("Slug is already used by another project.", "CONFLICT", {
        slug: ["This slug is already taken."],
      });
    }

    const lastProject = await prisma.project.findFirst({
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });

    const created = await prisma.project.create({
      data: {
        title: data.title,
        slug: data.slug,
        summary: data.summary,
        contentHtml: sanitizeRichText(data.contentHtml),
        category: data.category,
        role: data.role,
        year: data.year,
        clientName: data.clientName?.trim() || null,
        thumbnailUrl: parseOptionalUrl(data.thumbnailUrl),
        thumbnailPath: data.thumbnailPath?.trim() || null,
        gallery: data.gallery,
        techStack: data.techStack,
        liveUrl: parseOptionalUrl(data.liveUrl),
        repoUrl: parseOptionalUrl(data.repoUrl),
        isNda: data.isNda,
        featured: data.featured,
        isPublished: data.isPublished,
        sortOrder: (lastProject?.sortOrder ?? -1) + 1,
      },
      select: { id: true, slug: true },
    });

    revalidateTag(CACHE_TAGS.projects);
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    return actionOk(created, "Project created successfully.");
  } catch (error) {
    return handleActionError(error, "Failed to create project.");
  }
}

export async function updateProjectAction(
  id: string,
  input: ProjectInput,
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    await requireAdminSession();

    const parsed = projectInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      return actionFail("Project not found.", "NOT_FOUND");
    }

    const data = parsed.data;
    if (data.slug !== existing.slug) {
      const conflict = await prisma.project.findUnique({
        where: { slug: data.slug },
        select: { id: true },
      });
      if (conflict && conflict.id !== id) {
        return actionFail("Slug is already used by another project.", "CONFLICT", {
          slug: ["This slug is already taken."],
        });
      }
    }

    const nextThumbPath = data.thumbnailPath?.trim() || null;
    const oldGalleryPaths = extractGalleryPaths(existing.gallery);
    const nextGalleryPathSet = new Set(data.gallery.map((g) => g.path));

    const updated = await prisma.project.update({
      where: { id },
      data: {
        title: data.title,
        slug: data.slug,
        summary: data.summary,
        contentHtml: sanitizeRichText(data.contentHtml),
        category: data.category,
        role: data.role,
        year: data.year,
        clientName: data.clientName?.trim() || null,
        thumbnailUrl: parseOptionalUrl(data.thumbnailUrl),
        thumbnailPath: nextThumbPath,
        gallery: data.gallery,
        techStack: data.techStack,
        liveUrl: parseOptionalUrl(data.liveUrl),
        repoUrl: parseOptionalUrl(data.repoUrl),
        isNda: data.isNda,
        featured: data.featured,
        isPublished: data.isPublished,
      },
      select: { id: true, slug: true },
    });

    const stalePaths: string[] = [];
    if (existing.thumbnailPath && existing.thumbnailPath !== nextThumbPath) {
      stalePaths.push(existing.thumbnailPath);
    }
    for (const oldPath of oldGalleryPaths) {
      if (!nextGalleryPathSet.has(oldPath)) {
        stalePaths.push(oldPath);
      }
    }
    if (stalePaths.length > 0) {
      await deleteStorageObjects(STORAGE_BUCKETS.media, stalePaths);
    }

    revalidateTag(CACHE_TAGS.projects);
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${existing.slug}`);
    revalidatePath(`/projects/${updated.slug}`);
    revalidatePath("/admin/projects");
    return actionOk(updated, "Project updated successfully.");
  } catch (error) {
    return handleActionError(error, "Failed to update project.");
  }
}

export async function toggleProjectFlagsAction(input: {
  id: string;
  featured?: boolean;
  isPublished?: boolean;
}): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = toggleProjectFlagsSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const updated = await prisma.project.update({
      where: { id: parsed.data.id },
      data: {
        ...(parsed.data.featured !== undefined ? { featured: parsed.data.featured } : {}),
        ...(parsed.data.isPublished !== undefined
          ? { isPublished: parsed.data.isPublished }
          : {}),
      },
      select: { id: true, slug: true },
    });

    revalidateTag(CACHE_TAGS.projects);
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${updated.slug}`);
    revalidatePath("/admin/projects");
    return actionOk({ id: updated.id }, "Project status updated.");
  } catch (error) {
    return handleActionError(error, "Failed to update project status.");
  }
}

export async function deleteProjectAction(
  id: string,
): Promise<ActionResult<{ deletedId: string }>> {
  try {
    await requireAdminSession();

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      return actionFail("Project not found.", "NOT_FOUND");
    }

    await prisma.project.delete({ where: { id } });

    const pathsToClean = [
      existing.thumbnailPath,
      ...extractGalleryPaths(existing.gallery),
    ];
    await deleteStorageObjects(STORAGE_BUCKETS.media, pathsToClean);

    revalidateTag(CACHE_TAGS.projects);
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${existing.slug}`);
    revalidatePath("/admin/projects");
    return actionOk({ deletedId: id }, "Project deleted.");
  } catch (error) {
    return handleActionError(error, "Failed to delete project.");
  }
}

export async function reorderProjectsAction(
  orderedIds: string[],
): Promise<ActionResult<{ count: number }>> {
  try {
    await requireAdminSession();

    const parsed = reorderSchema.safeParse({ orderedIds });
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    await prisma.$transaction(
      parsed.data.orderedIds.map((id, index) =>
        prisma.project.update({
          where: { id },
          data: { sortOrder: index },
        }),
      ),
    );

    revalidateTag(CACHE_TAGS.projects);
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/admin/projects");
    return actionOk({ count: parsed.data.orderedIds.length }, "Project order saved.");
  } catch (error) {
    return handleActionError(error, "Failed to reorder projects.");
  }
}

