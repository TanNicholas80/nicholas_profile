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
  experienceInputSchema,
  type ExperienceInput,
} from "@/server/validators/career";
import { parseOptionalUrl, reorderSchema } from "@/server/validators/common";
import { handleActionError } from "@/server/actions/_helpers";

export async function createExperienceAction(
  input: ExperienceInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = experienceInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const data = parsed.data;
    const last = await prisma.experience.findFirst({
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });

    const created = await prisma.experience.create({
      data: {
        company: data.company,
        role: data.role,
        employmentType: data.employmentType,
        location: data.location,
        startDate: new Date(data.startDate),
        endDate: data.isCurrent || !data.endDate ? null : new Date(data.endDate),
        isCurrent: data.isCurrent,
        descriptionHtml: sanitizeRichText(data.descriptionHtml),
        techTags: data.techTags,
        companyUrl: parseOptionalUrl(data.companyUrl),
        logoUrl: parseOptionalUrl(data.logoUrl),
        logoPath: data.logoPath?.trim() || null,
        isPublished: data.isPublished,
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
      select: { id: true },
    });

    revalidateTag(CACHE_TAGS.experience);
    revalidatePath("/");
    revalidatePath("/admin/experience");
    return actionOk(created, "Experience entry added.");
  } catch (error) {
    return handleActionError(error, "Failed to create experience.");
  }
}

export async function updateExperienceAction(
  id: string,
  input: ExperienceInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = experienceInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const existing = await prisma.experience.findUnique({ where: { id } });
    if (!existing) {
      return actionFail("Experience entry not found.", "NOT_FOUND");
    }

    const data = parsed.data;
    const nextLogoPath = data.logoPath?.trim() || null;

    await prisma.experience.update({
      where: { id },
      data: {
        company: data.company,
        role: data.role,
        employmentType: data.employmentType,
        location: data.location,
        startDate: new Date(data.startDate),
        endDate: data.isCurrent || !data.endDate ? null : new Date(data.endDate),
        isCurrent: data.isCurrent,
        descriptionHtml: sanitizeRichText(data.descriptionHtml),
        techTags: data.techTags,
        companyUrl: parseOptionalUrl(data.companyUrl),
        logoUrl: parseOptionalUrl(data.logoUrl),
        logoPath: nextLogoPath,
        isPublished: data.isPublished,
      },
    });

    if (existing.logoPath && existing.logoPath !== nextLogoPath) {
      await deleteStorageObjects(STORAGE_BUCKETS.media, [existing.logoPath]);
    }

    revalidateTag(CACHE_TAGS.experience);
    revalidatePath("/");
    revalidatePath("/admin/experience");
    return actionOk({ id }, "Experience updated.");
  } catch (error) {
    return handleActionError(error, "Failed to update experience.");
  }
}

export async function deleteExperienceAction(
  id: string,
): Promise<ActionResult<{ deletedId: string }>> {
  try {
    await requireAdminSession();

    const existing = await prisma.experience.findUnique({ where: { id } });
    if (!existing) {
      return actionFail("Experience entry not found.", "NOT_FOUND");
    }

    await prisma.experience.delete({ where: { id } });
    if (existing.logoPath) {
      await deleteStorageObjects(STORAGE_BUCKETS.media, [existing.logoPath]);
    }

    revalidateTag(CACHE_TAGS.experience);
    revalidatePath("/");
    revalidatePath("/admin/experience");
    return actionOk({ deletedId: id }, "Experience deleted.");
  } catch (error) {
    return handleActionError(error, "Failed to delete experience.");
  }
}

export async function reorderExperienceAction(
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
        prisma.experience.update({ where: { id }, data: { sortOrder: index } }),
      ),
    );

    revalidateTag(CACHE_TAGS.experience);
    revalidatePath("/");
    revalidatePath("/admin/experience");
    return actionOk({ count: parsed.data.orderedIds.length }, "Experience order saved.");
  } catch (error) {
    return handleActionError(error, "Failed to reorder experience entries.");
  }
}

