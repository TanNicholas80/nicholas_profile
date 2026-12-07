"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminSession } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { prisma } from "@/lib/prisma";
import {
  actionOk,
  actionValidationFail,
  type ActionResult,
} from "@/types/actions";
import { skillInputSchema, type SkillInput } from "@/server/validators/content";
import { reorderSchema } from "@/server/validators/common";
import { handleActionError } from "@/server/actions/_helpers";

export async function createSkillAction(
  input: SkillInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = skillInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const last = await prisma.skill.findFirst({
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });

    const created = await prisma.skill.create({
      data: {
        name: parsed.data.name,
        category: parsed.data.category,
        iconKey: parsed.data.iconKey?.trim() || null,
        proficiency: parsed.data.proficiency ?? null,
        isFeatured: parsed.data.isFeatured,
        isVisible: parsed.data.isVisible,
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
      select: { id: true },
    });

    revalidateTag(CACHE_TAGS.skills);
    revalidatePath("/");
    revalidatePath("/admin/skills");
    return actionOk(created, "Skill created.");
  } catch (error) {
    return handleActionError(error, "Failed to create skill.");
  }
}

export async function updateSkillAction(
  id: string,
  input: SkillInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = skillInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    await prisma.skill.update({
      where: { id },
      data: {
        name: parsed.data.name,
        category: parsed.data.category,
        iconKey: parsed.data.iconKey?.trim() || null,
        proficiency: parsed.data.proficiency ?? null,
        isFeatured: parsed.data.isFeatured,
        isVisible: parsed.data.isVisible,
      },
    });

    revalidateTag(CACHE_TAGS.skills);
    revalidatePath("/");
    revalidatePath("/admin/skills");
    return actionOk({ id }, "Skill updated.");
  } catch (error) {
    return handleActionError(error, "Failed to update skill.");
  }
}

export async function deleteSkillAction(
  id: string,
): Promise<ActionResult<{ deletedId: string }>> {
  try {
    await requireAdminSession();

    await prisma.skill.delete({ where: { id } });

    revalidateTag(CACHE_TAGS.skills);
    revalidatePath("/");
    revalidatePath("/admin/skills");
    return actionOk({ deletedId: id }, "Skill deleted.");
  } catch (error) {
    return handleActionError(error, "Failed to delete skill.");
  }
}

export async function reorderSkillsAction(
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
        prisma.skill.update({ where: { id }, data: { sortOrder: index } }),
      ),
    );

    revalidateTag(CACHE_TAGS.skills);
    revalidatePath("/");
    revalidatePath("/admin/skills");
    return actionOk({ count: parsed.data.orderedIds.length }, "Skill order saved.");
  } catch (error) {
    return handleActionError(error, "Failed to reorder skills.");
  }
}

