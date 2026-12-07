import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession, UnauthorizedError } from "@/lib/auth";
import {
  ALLOWED_UPLOAD_FOLDERS,
  deleteStorageObjects,
  getSupabaseAdmin,
  isAllowedStoragePath,
  STORAGE_BUCKETS,
  type StorageBucket,
  validateUploadFile,
} from "@/lib/supabase";

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "application/pdf": "pdf",
};

const deleteBodySchema = z.object({
  bucket: z.enum([STORAGE_BUCKETS.media, STORAGE_BUCKETS.resumes]),
  path: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    await requireAdminSession();

    const formData = await request.formData();
    const rawFile = formData.get("file");
    const rawBucket = String(formData.get("bucket") ?? STORAGE_BUCKETS.media);
    const rawFolder = String(formData.get("folder") ?? "projects");

    if (!(rawFile instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No file was provided." },
        { status: 400 },
      );
    }

    if (
      rawBucket !== STORAGE_BUCKETS.media &&
      rawBucket !== STORAGE_BUCKETS.resumes
    ) {
      return NextResponse.json(
        { ok: false, error: "Invalid storage bucket." },
        { status: 400 },
      );
    }
    const bucket: StorageBucket = rawBucket;

    if (!ALLOWED_UPLOAD_FOLDERS.has(rawFolder)) {
      return NextResponse.json(
        { ok: false, error: "Invalid upload folder." },
        { status: 400 },
      );
    }

    const validation = validateUploadFile(
      { name: rawFile.name, type: rawFile.type, size: rawFile.size },
      bucket,
    );
    if (!validation.valid) {
      return NextResponse.json(
        { ok: false, error: validation.error ?? "Invalid file." },
        { status: 400 },
      );
    }

    const ext = EXTENSION_BY_MIME[rawFile.type] ?? "bin";
    const storagePath = `${rawFolder}/${Date.now()}-${randomUUID()}.${ext}`;
    const arrayBuffer = await rawFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const supabase = getSupabaseAdmin();
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(storagePath, buffer, {
        contentType: rawFile.type,
        cacheControl: bucket === STORAGE_BUCKETS.resumes ? "300" : "31536000",
        upsert: false,
      });

    if (uploadError) {
      console.error("[api/upload] Supabase upload error:", uploadError);
      return NextResponse.json(
        { ok: false, error: "Failed to upload file to storage." },
        { status: 500 },
      );
    }

    const { data: publicData } = supabase.storage
      .from(bucket)
      .getPublicUrl(storagePath);

    return NextResponse.json({
      ok: true,
      data: {
        url: publicData.publicUrl,
        path: storagePath,
        fileName: rawFile.name,
        sizeBytes: rawFile.size,
      },
    });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 401 },
      );
    }
    console.error("[api/upload] POST error:", error);
    return NextResponse.json(
      { ok: false, error: "Unexpected error during file upload." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await requireAdminSession();

    const body: unknown = await request.json();
    const parsed = deleteBodySchema.safeParse(body);
    if (!parsed.success || !isAllowedStoragePath(parsed.data.path)) {
      return NextResponse.json(
        { ok: false, error: "Invalid storage path." },
        { status: 400 },
      );
    }

    await deleteStorageObjects(parsed.data.bucket, [parsed.data.path]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 401 },
      );
    }
    console.error("[api/upload] DELETE error:", error);
    return NextResponse.json(
      { ok: false, error: "Unexpected error during file deletion." },
      { status: 500 },
    );
  }
}

