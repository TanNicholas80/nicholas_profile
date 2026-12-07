"use server";

import { revalidatePath } from "next/cache";
import { MessageStatus } from "@prisma/client";
import { requireAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  actionOk,
  actionValidationFail,
  type ActionResult,
} from "@/types/actions";
import { updateMessageStatusSchema } from "@/server/validators/content";
import { handleActionError } from "@/server/actions/_helpers";

export async function updateMessageStatusAction(
  id: string,
  status: MessageStatus,
): Promise<ActionResult<{ id: string; status: MessageStatus }>> {
  try {
    await requireAdminSession();

    const parsed = updateMessageStatusSchema.safeParse({ id, status });
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const updated = await prisma.contactMessage.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status,
        ...(parsed.data.status === MessageStatus.REPLIED
          ? { repliedAt: new Date() }
          : {}),
      },
      select: { id: true, status: true },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/messages");
    return actionOk(updated, `Message marked as ${parsed.data.status.toLowerCase()}.`);
  } catch (error) {
    return handleActionError(error, "Failed to update message status.");
  }
}

export async function deleteMessageAction(
  id: string,
): Promise<ActionResult<{ deletedId: string }>> {
  try {
    await requireAdminSession();

    await prisma.contactMessage.delete({ where: { id } });

    revalidatePath("/admin");
    revalidatePath("/admin/messages");
    return actionOk({ deletedId: id }, "Message deleted.");
  } catch (error) {
    return handleActionError(error, "Failed to delete message.");
  }
}

