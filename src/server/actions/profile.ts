"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminSession } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { prisma } from "@/lib/prisma";
import { sanitizeRichText } from "@/lib/sanitize";
import { deleteStorageObjects, STORAGE_BUCKETS } from "@/lib/supabase";
import { actionOk, actionValidationFail, type ActionResult } from "@/types/actions";
import {
  updateProfileSchema,
  updateResumeSchema,
  type UpdateProfileInput,
  type UpdateResumeInput,
} from "@/server/validators/profile";
import { parseOptionalUrl } from "@/server/validators/common";
import { handleActionError } from "@/server/actions/_helpers";

export async function updateProfileAction(
  input: UpdateProfileInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdminSession();

    const parsed = updateProfileSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const data = parsed.data;
    const existing = await prisma.siteProfile.findUnique({
      where: { id: "singleton" },
      select: { avatarPath: true },
    });

    const nextAvatarUrl = parseOptionalUrl(data.avatarUrl);
    const nextAvatarPath = data.avatarPath?.trim() || null;
    const cleanBio = sanitizeRichText(data.bioHtml);

    const updated = await prisma.siteProfile.upsert({
      where: { id: "singleton" },
      update: {
        fullName: data.fullName,
        brandMonogram: data.brandMonogram,
        roleTitle: data.roleTitle,
        heroHeadline: data.heroHeadline,
        heroAccentWord: data.heroAccentWord?.trim() || null,
        heroSubtitle: data.heroSubtitle,
        aboutManifesto: data.aboutManifesto,
        bioHtml: cleanBio,
        location: data.location,
        timezone: data.timezone,
        coordinates: data.coordinates?.trim() || null,
        yearsExperience: data.yearsExperience,
        isAvailable: data.isAvailable,
        availabilityLabel: data.availabilityLabel,
        email: data.email,
        avatarUrl: nextAvatarUrl,
        avatarPath: nextAvatarPath,
        seoTitle: data.seoTitle?.trim() || null,
        seoDescription: data.seoDescription?.trim() || null,
      },
      create: {
        id: "singleton",
        fullName: data.fullName,
        brandMonogram: data.brandMonogram,
        roleTitle: data.roleTitle,
        heroHeadline: data.heroHeadline,
        heroAccentWord: data.heroAccentWord?.trim() || null,
        heroSubtitle: data.heroSubtitle,
        aboutManifesto: data.aboutManifesto,
        bioHtml: cleanBio,
        location: data.location,
        timezone: data.timezone,
        coordinates: data.coordinates?.trim() || null,
        yearsExperience: data.yearsExperience,
        isAvailable: data.isAvailable,
        availabilityLabel: data.availabilityLabel,
        email: data.email,
        avatarUrl: nextAvatarUrl,
        avatarPath: nextAvatarPath,
        seoTitle: data.seoTitle?.trim() || null,
        seoDescription: data.seoDescription?.trim() || null,
      },
      select: { id: true },
    });

    if (existing?.avatarPath && existing.avatarPath !== nextAvatarPath) {
      await deleteStorageObjects(STORAGE_BUCKETS.media, [existing.avatarPath]);
    }

    revalidateTag(CACHE_TAGS.profile);
    revalidatePath("/");
    revalidatePath("/admin/profile");
    return actionOk({ id: updated.id }, "Profile updated successfully.");
  } catch (error) {
    return handleActionError(error, "Failed to update profile.");
  }
}

export async function updateResumeAction(
  input: UpdateResumeInput,
): Promise<ActionResult<{ resumeFileName: string }>> {
  try {
    await requireAdminSession();

    const parsed = updateResumeSchema.safeParse(input);
    if (!parsed.success) {
      return actionValidationFail(parsed.error);
    }

    const existing = await prisma.siteProfile.findUnique({
      where: { id: "singleton" },
      select: { resumePath: true },
    });

    await prisma.siteProfile.update({
      where: { id: "singleton" },
      data: {
        resumeUrl: parsed.data.resumeUrl,
        resumePath: parsed.data.resumePath,
        resumeFileName: parsed.data.resumeFileName,
        resumeSizeBytes: parsed.data.resumeSizeBytes,
        resumeUpdatedAt: new Date(),
      },
    });

    if (existing?.resumePath && existing.resumePath !== parsed.data.resumePath) {
      await deleteStorageObjects(STORAGE_BUCKETS.resumes, [existing.resumePath]);
    }

    revalidateTag(CACHE_TAGS.profile);
    revalidatePath("/");
    revalidatePath("/admin/profile");
    return actionOk(
      { resumeFileName: parsed.data.resumeFileName },
      "Resume attached successfully.",
    );
  } catch (error) {
    return handleActionError(error, "Failed to update resume.");
  }
}

export async function removeResumeAction(): Promise<ActionResult<{ removed: boolean }>> {
  try {
    await requireAdminSession();

    const existing = await prisma.siteProfile.findUnique({
      where: { id: "singleton" },
      select: { resumePath: true },
    });

    await prisma.siteProfile.update({
      where: { id: "singleton" },
      data: {
        resumeUrl: null,
        resumePath: null,
        resumeFileName: null,
        resumeSizeBytes: null,
        resumeUpdatedAt: null,
      },
    });

    if (existing?.resumePath) {
      await deleteStorageObjects(STORAGE_BUCKETS.resumes, [existing.resumePath]);
    }

    revalidateTag(CACHE_TAGS.profile);
    revalidatePath("/");
    revalidatePath("/admin/profile");
    return actionOk({ removed: true }, "Resume removed.");
  } catch (error) {
    return handleActionError(error, "Failed to remove resume.");
  }
}

