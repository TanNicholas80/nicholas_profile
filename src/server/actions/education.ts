"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminSession } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { prisma } from "@/lib/prisma";
import { deleteStorageObjects, STORAGE_BUCKETS } from "@/lib/supabase";
import {
  actionFail,
  actionOk,
  actionValidationFail,
  type ActionResult,
} from "@/types/actions";
import {
  educationInputSchema,
  type EducationInput,
} from "@/server/validators/career";
import { parseOptionalUrl, reorderSchema } from "@/server/validators/common";
import { handleActionError } from "@/server/actions/_helpers";

export async function createEducationAction(
  input: EducationInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = educationInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const data = parsed.data;
    const last = await prisma.education.findFirst({
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });

    const created = await prisma.education.create({
      data: {
        institution: data.institution,
        degree: data.degree,
        fieldOfStudy: data.fieldOfStudy,
        location: data.location?.trim() || null,
        startDate: new Date(data.startDate),
        endDate: data.isCurrent || !data.endDate ? null : new Date(data.endDate),
        isCurrent: data.isCurrent,
        gpa: data.gpa?.trim() || null,
        description: data.description?.trim() || null,
        logoUrl: parseOptionalUrl(data.logoUrl),
        logoPath: data.logoPath?.trim() || null,
        isPublished: data.isPublished,
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
      select: { id: true },
    });

    revalidateTag(CACHE_TAGS.education);
    revalidatePath("/");
    revalidatePath("/admin/education");
    return actionOk(created, "Education entry added.");
  } catch (error) {
    return handleActionError(error, "Failed to create education entry.");
  }
}

export async function updateEducationAction(
  id: string,
  input: EducationInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = educationInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const existing = await prisma.education.findUnique({ where: { id } });
    if (!existing) {
      return actionFail("Education entry not found.", "NOT_FOUND");
    }

    const data = parsed.data;
    const nextLogoPath = data.logoPath?.trim() || null;

    await prisma.education.update({
      where: { id },
      data: {
        institution: data.institution,
        degree: data.degree,
        fieldOfStudy: data.fieldOfStudy,
        location: data.location?.trim() || null,
        startDate: new Date(data.startDate),
        endDate: data.isCurrent || !data.endDate ? null : new Date(data.endDate),
        isCurrent: data.isCurrent,
        gpa: data.gpa?.trim() || null,
        description: data.description?.trim() || null,
        logoUrl: parseOptionalUrl(data.logoUrl),
        logoPath: nextLogoPath,
        isPublished: data.isPublished,
      },
    });

    if (existing.logoPath && existing.logoPath !== nextLogoPath) {
      await deleteStorageObjects(STORAGE_BUCKETS.media, [existing.logoPath]);
    }

    revalidateTag(CACHE_TAGS.education);
    revalidatePath("/");
    revalidatePath("/admin/education");
    return actionOk({ id }, "Education updated.");
  } catch (error) {
    return handleActionError(error, "Failed to update education entry.");
  }
}

export async function deleteEducationAction(
  id: string,
): Promise<ActionResult<{ deletedId: string }>> {
  try {
    await requireAdminSession();

    const existing = await prisma.education.findUnique({ where: { id } });
    if (!existing) {
      return actionFail("Education entry not found.", "NOT_FOUND");
    }

    await prisma.education.delete({ where: { id } });
    if (existing.logoPath) {
      await deleteStorageObjects(STORAGE_BUCKETS.media, [existing.logoPath]);
    }

    revalidateTag(CACHE_TAGS.education);
    revalidatePath("/");
    revalidatePath("/admin/education");
    return actionOk({ deletedId: id }, "Education deleted.");
  } catch (error) {
    return handleActionError(error, "Failed to delete education entry.");
  }
}

export async function reorderEducationAction(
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
        prisma.education.update({ where: { id }, data: { sortOrder: index } }),
      ),
    );

    revalidateTag(CACHE_TAGS.education);
    revalidatePath("/");
    revalidatePath("/admin/education");
    return actionOk({ count: parsed.data.orderedIds.length }, "Education order saved.");
  } catch (error) {
    return handleActionError(error, "Failed to reorder education entries.");
  }
}

