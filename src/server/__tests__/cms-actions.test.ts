import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockRequireAdminSession,
  mockRevalidateTag,
  mockRevalidatePath,
  mockDeleteStorageObjects,
  mockPrisma,
} = vi.hoisted(() => ({
  mockRequireAdminSession: vi.fn(),
  mockRevalidateTag: vi.fn(),
  mockRevalidatePath: vi.fn(),
  mockDeleteStorageObjects: vi.fn(),
  mockPrisma: {
    project: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  revalidateTag: mockRevalidateTag,
  revalidatePath: mockRevalidatePath,
}));
vi.mock("@/lib/auth", async () => {
  class UnauthorizedError extends Error {
    readonly code = "UNAUTHORIZED" as const;
    constructor(msg = "Admin authentication required.") {
      super(msg);
    }
  }
  return {
    UnauthorizedError,
    requireAdminSession: mockRequireAdminSession,
  };
});
vi.mock("@/lib/prisma", () => ({ prisma: mockPrisma }));
vi.mock("@/lib/supabase", () => ({
  STORAGE_BUCKETS: { media: "portfolio-media", resumes: "resumes" },
  deleteStorageObjects: mockDeleteStorageObjects,
}));

import { UnauthorizedError } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import {
  createProjectAction,
  deleteProjectAction,
} from "@/server/actions/projects";

describe("CMS Server Actions security & lifecycle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects unauthenticated requests with UNAUTHORIZED before touching Prisma", async () => {
    mockRequireAdminSession.mockRejectedValueOnce(new UnauthorizedError());

    const res = await createProjectAction({
      title: "Unauthorized Attempt",
      slug: "unauthorized-attempt",
      summary: "Should never reach database.",
      contentHtml: "<p>Blocked</p>",
      category: "Test",
      role: "Dev",
      year: "2026",
      gallery: [],
      techStack: [],
      isNda: false,
      featured: false,
      isPublished: true,
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe("UNAUTHORIZED");
    }
    expect(mockPrisma.project.create).not.toHaveBeenCalled();
  });

  it("sanitizes Tiptap HTML, persists project, and invalidates projects cache tag", async () => {
    mockRequireAdminSession.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockPrisma.project.findUnique.mockResolvedValueOnce(null);
    mockPrisma.project.findFirst.mockResolvedValueOnce({ sortOrder: 2 });
    mockPrisma.project.create.mockResolvedValueOnce({
      id: "proj-1",
      slug: "clean-case-study",
    });

    const res = await createProjectAction({
      title: "Clean Case Study",
      slug: "clean-case-study",
      summary: "Verifies sanitization and cache invalidation cleanly.",
      contentHtml: '<p>Safe</p><script>alert("xss")</script>',
      category: "Platform",
      role: "Architect",
      year: "2026",
      gallery: [],
      techStack: ["Next.js"],
      isNda: false,
      featured: true,
      isPublished: true,
    });

    expect(res.ok).toBe(true);
    expect(mockPrisma.project.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          contentHtml: "<p>Safe</p>",
          sortOrder: 3,
        }),
      }),
    );
    expect(mockRevalidateTag).toHaveBeenCalledWith(CACHE_TAGS.projects);
  });

  it("returns CONFLICT when creating a project with duplicate slug", async () => {
    mockRequireAdminSession.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockPrisma.project.findUnique.mockResolvedValueOnce({ id: "existing-id" });

    const res = await createProjectAction({
      title: "Duplicate Slug",
      slug: "obsidian-commerce-engine",
      summary: "Testing duplicate slug conflict handling.",
      contentHtml: "<p>Content here.</p>",
      category: "Platform",
      role: "Engineer",
      year: "2026",
      gallery: [],
      techStack: [],
      isNda: false,
      featured: false,
      isPublished: true,
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe("CONFLICT");
      expect(res.fieldErrors?.slug).toBeDefined();
    }
  });

  it("cleans up Supabase Storage thumbnail & gallery objects on project deletion", async () => {
    mockRequireAdminSession.mockResolvedValueOnce({ user: { id: "admin-1" } });
    mockPrisma.project.findUnique.mockResolvedValueOnce({
      id: "proj-9",
      slug: "to-delete",
      thumbnailPath: "projects/thumb.webp",
      gallery: [{ url: "https://example.com/a.webp", path: "projects/a.webp" }],
    });
    mockPrisma.project.delete.mockResolvedValueOnce({ id: "proj-9" });

    const res = await deleteProjectAction("proj-9");

    expect(res.ok).toBe(true);
    expect(mockDeleteStorageObjects).toHaveBeenCalledWith("portfolio-media", [
      "projects/thumb.webp",
      "projects/a.webp",
    ]);
    expect(mockRevalidateTag).toHaveBeenCalledWith(CACHE_TAGS.projects);
  });
});

