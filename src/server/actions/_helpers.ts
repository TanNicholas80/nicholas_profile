import { Prisma } from "@prisma/client";
import { UnauthorizedError } from "@/lib/auth";
import { actionFail, type ActionResult } from "@/types/actions";

export function handleActionError<T = never>(
  error: unknown,
  fallbackMessage = "An unexpected error occurred.",
): ActionResult<T> {
  if (error instanceof UnauthorizedError) {
    return actionFail(error.message, "UNAUTHORIZED");
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return actionFail("A record with this unique value already exists.", "CONFLICT");
    }
    if (error.code === "P2025") {
      return actionFail("Record not found.", "NOT_FOUND");
    }
  }

  console.error("[server-action] error:", error);
  return actionFail(fallbackMessage, "INTERNAL_ERROR");
}

