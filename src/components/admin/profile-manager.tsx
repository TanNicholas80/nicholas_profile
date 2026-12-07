"use client";

import { useState, useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import type { SiteProfile } from "@prisma/client";
import {
  removeResumeAction,
  updateProfileAction,
  updateResumeAction,
} from "@/server/actions/profile";
import {
  updateProfileSchema,
  type UpdateProfileInput,
} from "@/server/validators/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TiptapEditor } from "@/components/admin/tiptap-editor";
import { MediaUploader, type UploadedAsset } from "@/components/admin/media-uploader";

interface ProfileManagerProps {
  initialProfile: SiteProfile | null;
}

export function ProfileManager({ initialProfile }: ProfileManagerProps) {
  const [isSaving, startSave] = useTransition();
  const [resumeState, setResumeState] = useState({
    url: initialProfile?.resumeUrl ?? null,
    path: initialProfile?.resumePath ?? null,
    fileName: initialProfile?.resumeFileName ?? null,
    sizeBytes: initialProfile?.resumeSizeBytes ?? null,
    updatedAt: initialProfile?.resumeUpdatedAt
      ? new Date(initialProfile.resumeUpdatedAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : null,
  });

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: initialProfile?.fullName ?? "Nicholas",
      brandMonogram: initialProfile?.brandMonogram ?? "NICHOLAS.",
      roleTitle: initialProfile?.roleTitle ?? "Full-Stack Software Engineer",
      heroHeadline:
        initialProfile?.heroHeadline ?? "Engineering enduring digital systems.",
      heroAccentWord: initialProfile?.heroAccentWord ?? "enduring",
      heroSubtitle:
        initialProfile?.heroSubtitle ??
        "Full-Stack Engineer specializing in Next.js, TypeScript, PostgreSQL, and cinematic web craftsmanship.",
      aboutManifesto:
        initialProfile?.aboutManifesto ??
        "I architect full-stack web products where resilient backend engineering meets quiet editorial precision.",
      bioHtml: initialProfile?.bioHtml ?? "<p>Tell visitors about your engineering craft.</p>",
      location: initialProfile?.location ?? "Jakarta, Indonesia",
      timezone: initialProfile?.timezone ?? "Asia/Jakarta",
      coordinates: initialProfile?.coordinates ?? "6.2088° S, 106.8456° E",
      yearsExperience: initialProfile?.yearsExperience ?? 4,
      isAvailable: initialProfile?.isAvailable ?? true,
      availabilityLabel:
        initialProfile?.availabilityLabel ?? "Available for select engagements",
      email: initialProfile?.email ?? "nicholas@example.com",
      avatarUrl: initialProfile?.avatarUrl ?? "",
      avatarPath: initialProfile?.avatarPath ?? "",
      seoTitle: initialProfile?.seoTitle ?? "",
      seoDescription: initialProfile?.seoDescription ?? "",
    },
  });

  const avatarUrl = watch("avatarUrl");

  const onSubmit = (values: UpdateProfileInput) => {
    startSave(async () => {
      const result = await updateProfileAction(values);
      if (!result.ok) {
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            if (messages?.[0]) {
              setError(field as keyof UpdateProfileInput, { message: messages[0] });
            }
          }
        }
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Profile updated.");
    });
  };

  const handleResumeUploaded = async (asset: UploadedAsset) => {
    const res = await updateResumeAction({
      resumeUrl: asset.url,
      resumePath: asset.path,
      resumeFileName: asset.fileName,
      resumeSizeBytes: asset.sizeBytes,
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setResumeState({
      url: asset.url,
      path: asset.path,
      fileName: asset.fileName,
      sizeBytes: asset.sizeBytes,
      updatedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    });
    toast.success("Resume PDF updated and published.");
  };

  const handleResumeRemoved = async () => {
    const res = await removeResumeAction();
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setResumeState({
      url: null,
      path: null,
      fileName: null,
      sizeBytes: null,
      updatedAt: null,
    });
    toast.success("Resume PDF removed.");
  };

  return (
    <div className="space-y-6">
      {/* Dedicated Resume PDF Attachment Card */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
          <div>
            <CardTitle>Attach CV / Resume (PDF)</CardTitle>
            <CardDescription>
              Uploaded PDF is served immediately via the public Download Resume
              CTA and tracked in Analytics.
              {resumeState.updatedAt && ` Last updated ${resumeState.updatedAt}.`}
            </CardDescription>
          </div>
          {resumeState.url && (
            <Button variant="outline" size="sm" asChild>
              <a href="/api/resume/download" target="_blank" rel="noopener noreferrer">
                <Download className="h-3.5 w-3.5" />
                Test Download
              </a>
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <MediaUploader
            bucket="resumes"
            folder="resumes"
            currentUrl={resumeState.url}
            currentFileName={resumeState.fileName}
            currentSizeBytes={resumeState.sizeBytes}
            onUploaded={(asset) => void handleResumeUploaded(asset)}
            onRemove={resumeState.url ? () => void handleResumeRemoved() : undefined}
          />
        </CardContent>
      </Card>

      {/* Main Profile Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Identity & Hero Messaging</CardTitle>
            <CardDescription>
              Controls the top wordmark, hero headline, availability pill, and
              metadata strip.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" {...register("fullName")} />
              {errors.fullName && (
                <p className="text-xs text-red-400">{errors.fullName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="brandMonogram">Brand Wordmark</Label>
              <Input id="brandMonogram" {...register("brandMonogram")} />
              {errors.brandMonogram && (
                <p className="text-xs text-red-400">{errors.brandMonogram.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="roleTitle">Role Title</Label>
              <Input id="roleTitle" {...register("roleTitle")} />
              {errors.roleTitle && (
                <p className="text-xs text-red-400">{errors.roleTitle.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Public Contact Email</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && (
                <p className="text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="heroHeadline">Hero Headline</Label>
              <Input id="heroHeadline" {...register("heroHeadline")} />
              {errors.heroHeadline && (
                <p className="text-xs text-red-400">{errors.heroHeadline.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="heroAccentWord">
                Italic Serif Accent Word (optional)
              </Label>
              <Input
                id="heroAccentWord"
                placeholder="e.g. enduring"
                {...register("heroAccentWord")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="yearsExperience">Years of Experience</Label>
              <Input
                id="yearsExperience"
                type="number"
                step="0.5"
                min={0}
                max={60}
                {...register("yearsExperience", { valueAsNumber: true })}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="heroSubtitle">Hero Subtitle</Label>
              <Textarea id="heroSubtitle" rows={2} {...register("heroSubtitle")} />
              {errors.heroSubtitle && (
                <p className="text-xs text-red-400">{errors.heroSubtitle.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" {...register("location")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="coordinates">Editorial Coordinates (optional)</Label>
              <Input
                id="coordinates"
                placeholder="6.2088° S, 106.8456° E"
                {...register("coordinates")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">IANA Timezone</Label>
              <Input id="timezone" placeholder="Asia/Jakarta" {...register("timezone")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="availabilityLabel">Availability Badge Text</Label>
              <Input id="availabilityLabel" {...register("availabilityLabel")} />
            </div>

            <div className="flex items-center justify-between rounded-md border border-white/10 bg-[#0C0C0F] px-4 py-3 sm:col-span-2">
              <div>
                <p className="text-sm font-medium">Available for New Opportunities</p>
                <p className="text-xs text-stone-muted">
                  Shows the live emerald availability indicator in the hero & footer.
                </p>
              </div>
              <Controller
                control={control}
                name="isAvailable"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>About Manifesto, Rich Bio & Portrait</CardTitle>
            <CardDescription>
              Displayed in the About section (FIG. 02 portrait + scroll-revealed
              manifesto).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="aboutManifesto">Large Editorial Manifesto</Label>
              <Textarea
                id="aboutManifesto"
                rows={3}
                {...register("aboutManifesto")}
              />
              {errors.aboutManifesto && (
                <p className="text-xs text-red-400">
                  {errors.aboutManifesto.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Detailed Bio (Tiptap Rich Text)</Label>
              <Controller
                control={control}
                name="bioHtml"
                render={({ field }) => (
                  <TiptapEditor
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Write your professional story..."
                  />
                )}
              />
              {errors.bioHtml && (
                <p className="text-xs text-red-400">{errors.bioHtml.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Portrait Image (FIG. 02)</Label>
              <MediaUploader
                bucket="portfolio-media"
                folder="avatars"
                label="Upload Portrait Photo (JPEG, PNG, WebP, AVIF ≤ 5 MB)"
                currentUrl={avatarUrl || null}
                onUploaded={(asset) => {
                  setValue("avatarUrl", asset.url, { shouldDirty: true });
                  setValue("avatarPath", asset.path, { shouldDirty: true });
                }}
                onRemove={() => {
                  setValue("avatarUrl", "", { shouldDirty: true });
                  setValue("avatarPath", "", { shouldDirty: true });
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SEO Metadata</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="seoTitle">SEO Meta Title</Label>
              <Input id="seoTitle" {...register("seoTitle")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="seoDescription">SEO Meta Description</Label>
              <Input id="seoDescription" {...register("seoDescription")} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSaving} size="lg">
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
