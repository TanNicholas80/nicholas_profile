import type { ZodError } from "zod";

export type ActionErrorCode =
  | "UNAUTHORIZED"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "CONFLICT"
  | "INTERNAL_ERROR";

export type ActionResult<T = void> =
  | {
      ok: true;
      data: T;
      message?: string;
    }
  | {
      ok: false;
      error: string;
      code?: ActionErrorCode;
      fieldErrors?: Record<string, string[]>;
    };

export function actionOk<T>(data: T, message?: string): ActionResult<T> {
  return message ? { ok: true, data, message } : { ok: true, data };
}

export function actionFail<T = never>(
  error: string,
  code: ActionErrorCode = "INTERNAL_ERROR",
  fieldErrors?: Record<string, string[]>,
): ActionResult<T> {
  return fieldErrors ? { ok: false, error, code, fieldErrors } : { ok: false, error, code };
}

export function actionValidationFail<T = never>(
  zodError: ZodError,
  message = "Please review the highlighted fields and try again.",
): ActionResult<T> {
  const flattened = zodError.flatten().fieldErrors;
  const fieldErrors: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(flattened)) {
    if (value && value.length > 0) {
      fieldErrors[key] = value;
    }
  }
  return {
    ok: false,
    error: message,
    code: "VALIDATION_ERROR",
    fieldErrors,
  };
}
