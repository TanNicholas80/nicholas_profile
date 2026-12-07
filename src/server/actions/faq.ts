"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminSession } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { prisma } from "@/lib/prisma";
import { sanitizeRichText } from "@/lib/sanitize";
import {
  actionOk,
  actionValidationFail,
  type ActionResult,
} from "@/types/actions";
import { faqInputSchema, type FaqInput } from "@/server/validators/content";
import { reorderSchema } from "@/server/validators/common";
import { handleActionError } from "@/server/actions/_helpers";

export async function createFaqAction(
  input: FaqInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = faqInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const last = await prisma.faq.findFirst({
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });

    const created = await prisma.faq.create({
      data: {
        question: parsed.data.question,
        answerHtml: sanitizeRichText(parsed.data.answerHtml),
        category: parsed.data.category,
        isPublished: parsed.data.isPublished,
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
      select: { id: true },
    });

    revalidateTag(CACHE_TAGS.faq);
    revalidatePath("/");
    revalidatePath("/admin/faq");
    return actionOk(created, "FAQ item created.");
  } catch (error) {
    return handleActionError(error, "Failed to create FAQ.");
  }
}

export async function updateFaqAction(
  id: string,
  input: FaqInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = faqInputSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    await prisma.faq.update({
      where: { id },
      data: {
        question: parsed.data.question,
        answerHtml: sanitizeRichText(parsed.data.answerHtml),
        category: parsed.data.category,
        isPublished: parsed.data.isPublished,
      },
    });

    revalidateTag(CACHE_TAGS.faq);
    revalidatePath("/");
    revalidatePath("/admin/faq");
    return actionOk({ id }, "FAQ updated.");
  } catch (error) {
    return handleActionError(error, "Failed to update FAQ.");
  }
}

export async function deleteFaqAction(
  id: string,
): Promise<ActionResult<{ deletedId: string }>> {
  try {
    await requireAdminSession();

    await prisma.faq.delete({ where: { id } });

    revalidateTag(CACHE_TAGS.faq);
    revalidatePath("/");
    revalidatePath("/admin/faq");
    return actionOk({ deletedId: id }, "FAQ deleted.");
  } catch (error) {
    return handleActionError(error, "Failed to delete FAQ.");
  }
}

export async function reorderFaqsAction(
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
        prisma.faq.update({ where: { id }, data: { sortOrder: index } }),
      ),
    );

    revalidateTag(CACHE_TAGS.faq);
    revalidatePath("/");
    revalidatePath("/admin/faq");
    return actionOk({ count: parsed.data.orderedIds.length }, "FAQ order saved.");
  } catch (error) {
    return handleActionError(error, "Failed to reorder FAQs.");
  }
}

