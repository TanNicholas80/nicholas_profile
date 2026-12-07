import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/env";

export const STORAGE_BUCKETS = {
  media: "portfolio-media",
  resumes: "resumes",
} as const;

export type StorageBucket = (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS];

export const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export const ALLOWED_RESUME_MIMES = new Set(["application/pdf"]);

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_UPLOAD_FOLDERS = new Set([
  "avatars",
  "projects",
  "logos",
  "resumes",
]);

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (!cachedClient) {
    cachedClient = createClient(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );
  }
  return cachedClient;
}

export interface UploadValidationResult {
  valid: boolean;
  error?: string;
}

export function validateUploadFile(
  file: { type: string; size: number; name: string },
  bucket: StorageBucket,
): UploadValidationResult {
  if (file.size <= 0) {
    return { valid: false, error: "Uploaded file is empty." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { valid: false, error: "File exceeds the 5 MB maximum upload limit." };
  }

  const allowed =
    bucket === STORAGE_BUCKETS.resumes ? ALLOWED_RESUME_MIMES : ALLOWED_IMAGE_MIMES;

  if (!allowed.has(file.type)) {
    return {
      valid: false,
      error:
        bucket === STORAGE_BUCKETS.resumes
          ? "Only PDF files (.pdf) are allowed for resumes."
          : "Only JPEG, PNG, WebP, or AVIF images are allowed.",
    };
  }

  return { valid: true };
}

export function isAllowedStoragePath(storagePath: string): boolean {
  if (!storagePath || storagePath.includes("..") || storagePath.startsWith("/")) {
    return false;
  }
  const [folder] = storagePath.split("/");
  return Boolean(folder && ALLOWED_UPLOAD_FOLDERS.has(folder));
}

export async function deleteStorageObjects(
  bucket: StorageBucket,
  paths: Array<string | null | undefined>,
): Promise<void> {
  const validPaths = paths.filter(
    (p): p is string => typeof p === "string" && isAllowedStoragePath(p),
  );
  if (validPaths.length === 0) return;

  try {
    const supabase = getSupabaseAdmin();
    await supabase.storage.from(bucket).remove(validPaths);
  } catch (error) {
    console.error(`[supabase] Failed to clean up storage objects in ${bucket}:`, error);
  }
}
