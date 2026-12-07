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
import { socialInputSchema, type SocialInput } from "@/server/validators/content";
import { reorderSchema } from "@/server/validators/common";
import { handleActionError } from "@/server/actions/_helpers";

export async function createSocialAction(
  input: SocialInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = socialInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const last = await prisma.socialLink.findFirst({
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });

    const created = await prisma.socialLink.create({
      data: {
        platform: parsed.data.platform,
        label: parsed.data.label,
        url: parsed.data.url,
        iconKey: parsed.data.iconKey,
        isVisible: parsed.data.isVisible,
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
      select: { id: true },
    });

    revalidateTag(CACHE_TAGS.socials);
    revalidatePath("/");
    revalidatePath("/admin/socials");
    return actionOk(created, "Social link created.");
  } catch (error) {
    return handleActionError(error, "Failed to create social link.");
  }
}

export async function updateSocialAction(
  id: string,
  input: SocialInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = socialInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    await prisma.socialLink.update({
      where: { id },
      data: {
        platform: parsed.data.platform,
        label: parsed.data.label,
        url: parsed.data.url,
        iconKey: parsed.data.iconKey,
        isVisible: parsed.data.isVisible,
      },
    });

    revalidateTag(CACHE_TAGS.socials);
    revalidatePath("/");
    revalidatePath("/admin/socials");
    return actionOk({ id }, "Social link updated.");
  } catch (error) {
    return handleActionError(error, "Failed to update social link.");
  }
}

export async function deleteSocialAction(
  id: string,
): Promise<ActionResult<{ deletedId: string }>> {
  try {
    await requireAdminSession();

    await prisma.socialLink.delete({ where: { id } });

    revalidateTag(CACHE_TAGS.socials);
    revalidatePath("/");
    revalidatePath("/admin/socials");
    return actionOk({ deletedId: id }, "Social link deleted.");
  } catch (error) {
    return handleActionError(error, "Failed to delete social link.");
  }
}

export async function reorderSocialsAction(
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
        prisma.socialLink.update({ where: { id }, data: { sortOrder: index } }),
      ),
    );

    revalidateTag(CACHE_TAGS.socials);
    revalidatePath("/");
    revalidatePath("/admin/socials");
    return actionOk({ count: parsed.data.orderedIds.length }, "Social link order saved.");
  } catch (error) {
    return handleActionError(error, "Failed to reorder social links.");
  }
}

