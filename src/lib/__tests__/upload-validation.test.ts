import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  isAllowedStoragePath,
  MAX_UPLOAD_BYTES,
  STORAGE_BUCKETS,
  validateUploadFile,
} from "@/lib/supabase";

describe("upload validation & path safety", () => {
  it("accepts valid webp images and PDF resumes under 5MB", () => {
    expect(
      validateUploadFile(
        { name: "cover.webp", type: "image/webp", size: 512_000 },
        STORAGE_BUCKETS.media,
      ),
    ).toEqual({ valid: true });

    expect(
      validateUploadFile(
        { name: "nicholas-cv.pdf", type: "application/pdf", size: 1_024_000 },
        STORAGE_BUCKETS.resumes,
      ),
    ).toEqual({ valid: true });
  });

  it("rejects disallowed MIME types and oversized payloads", () => {
    expect(
      validateUploadFile(
        { name: "xss.svg", type: "image/svg+xml", size: 2_000 },
        STORAGE_BUCKETS.media,
      ).valid,
    ).toBe(false);

    expect(
      validateUploadFile(
        { name: "huge.pdf", type: "application/pdf", size: MAX_UPLOAD_BYTES + 1 },
        STORAGE_BUCKETS.resumes,
      ).valid,
    ).toBe(false);
  });

  it("prevents path traversal and unknown folder deletions", () => {
    expect(isAllowedStoragePath("projects/abc-123.webp")).toBe(true);
    expect(isAllowedStoragePath("resumes/cv-2026.pdf")).toBe(true);
    expect(isAllowedStoragePath("../secrets/key.txt")).toBe(false);
    expect(isAllowedStoragePath("/etc/passwd")).toBe(false);
    expect(isAllowedStoragePath("unknown/file.png")).toBe(false);
  });
});
