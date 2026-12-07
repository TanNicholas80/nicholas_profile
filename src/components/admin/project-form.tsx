"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Project } from "@prisma/client";
import {
  createProjectAction,
  updateProjectAction,
} from "@/server/actions/projects";
import { projectInputSchema, type ProjectInput } from "@/server/validators/projects";
import {
  galleryItemSchema,
  parseTagsCsv,
  type GalleryItem,
} from "@/server/validators/common";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TiptapEditor } from "@/components/admin/tiptap-editor";
import { MediaUploader } from "@/components/admin/media-uploader";

interface ProjectFormProps {
  project?: Project | null;
}

export function ProjectForm({ project }: ProjectFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [slugLocked, setSlugLocked] = useState(Boolean(project));
  const [techInput, setTechInput] = useState((project?.techStack ?? []).join(", "));

  const initialGallery: GalleryItem[] = (() => {
    const parsed = galleryItemSchema.array().safeParse(project?.gallery ?? []);
    return parsed.success ? parsed.data : [];
  })();

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors },
  } = useForm<ProjectInput>({
    resolver: zodResolver(projectInputSchema),
    defaultValues: {
      title: project?.title ?? "",
      slug: project?.slug ?? "",
      summary: project?.summary ?? "",
      contentHtml:
        project?.contentHtml ??
        "<h2>Overview</h2><p>Describe the architecture, engineering tradeoffs, and measurable outcomes.</p>",
      category: project?.category ?? "Full-Stack Platform",
      role: project?.role ?? "Lead Full-Stack Engineer",
      year: project?.year ?? String(new Date().getFullYear()),
      clientName: project?.clientName ?? "",
      thumbnailUrl: project?.thumbnailUrl ?? "",
      thumbnailPath: project?.thumbnailPath ?? "",
      gallery: initialGallery,
      techStack: project?.techStack ?? [],
      liveUrl: project?.liveUrl ?? "",
      repoUrl: project?.repoUrl ?? "",
      isNda: project?.isNda ?? false,
      featured: project?.featured ?? true,
      isPublished: project?.isPublished ?? true,
    },
  });

  const thumbnailUrl = watch("thumbnailUrl");
  const gallery = watch("gallery");

  const onSubmit = (values: ProjectInput) => {
    const payload: ProjectInput = {
      ...values,
      techStack: parseTagsCsv(techInput),
    };

    startTransition(async () => {
      const result = project
        ? await updateProjectAction(project.id, payload)
        : await createProjectAction(payload);

      if (!result.ok) {
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            if (messages?.[0]) {
              setError(field as keyof ProjectInput, { message: messages[0] });
            }
          }
        }
        toast.error(result.error);
        return;
      }

      toast.success(result.message ?? "Project saved.");
      router.push("/admin/projects");
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button type="button" variant="ghost" size="sm" asChild>
          <Link href="/admin/projects">
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
        </Button>

        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {project ? "Save Changes" : "Publish Project"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Core Metadata</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="title">Project Title</Label>
            <Input
              id="title"
              {...register("title", {
                onChange: (e) => {
                  if (!slugLocked) {
                    setValue("slug", slugify(e.target.value), {
                      shouldValidate: true,
                    });
                  }
                },
              })}
            />
            {errors.title && (
              <p className="text-xs text-red-400">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">URL Slug</Label>
            <Input
              id="slug"
              {...register("slug", {
                onChange: () => setSlugLocked(true),
              })}
              placeholder="obsidian-commerce-engine"
            />
            {errors.slug && (
              <p className="text-xs text-red-400">{errors.slug.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input id="category" {...register("category")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Your Role</Label>
            <Input id="role" {...register("role")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="year">Year</Label>
            <Input id="year" placeholder="2026" {...register("year")} />
            {errors.year && (
              <p className="text-xs text-red-400">{errors.year.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="clientName">Client / Organization (optional)</Label>
            <Input id="clientName" {...register("clientName")} />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="summary">Short Editorial Summary</Label>
            <Textarea id="summary" rows={2} {...register("summary")} />
            {errors.summary && (
              <p className="text-xs text-red-400">{errors.summary.message}</p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="techStack">Tech Stack (comma-separated)</Label>
            <Input
              id="techStack"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              placeholder="Next.js, TypeScript, PostgreSQL, Prisma, GSAP"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="liveUrl">Live URL (optional)</Label>
            <Input id="liveUrl" placeholder="https://..." {...register("liveUrl")} />
            {errors.liveUrl && (
              <p className="text-xs text-red-400">{errors.liveUrl.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="repoUrl">Repository URL (optional)</Label>
            <Input id="repoUrl" placeholder="https://github.com/..." {...register("repoUrl")} />
            {errors.repoUrl && (
              <p className="text-xs text-red-400">{errors.repoUrl.message}</p>
            )}
          </div>

          <div className="grid gap-3 sm:col-span-2 sm:grid-cols-3">
            {(
              [
                { name: "featured", label: "Featured on Home" },
                { name: "isPublished", label: "Published Publicly" },
                { name: "isNda", label: "Under NDA Badge" },
              ] as const
            ).map((flag) => (
              <div
                key={flag.name}
                className="flex items-center justify-between rounded-md border border-white/10 bg-[#0C0C0F] px-3 py-2.5"
              >
                <span className="text-xs font-medium">{flag.label}</span>
                <Controller
                  control={control}
                  name={flag.name}
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cover Image & Gallery</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label>Cover Thumbnail (16:10 recommended)</Label>
            <MediaUploader
              bucket="portfolio-media"
              folder="projects"
              label="Upload Cover Thumbnail (JPEG, PNG, WebP, AVIF ≤ 5 MB)"
              currentUrl={thumbnailUrl || null}
              onUploaded={(asset) => {
                setValue("thumbnailUrl", asset.url, { shouldDirty: true });
                setValue("thumbnailPath", asset.path, { shouldDirty: true });
              }}
              onRemove={() => {
                setValue("thumbnailUrl", "", { shouldDirty: true });
                setValue("thumbnailPath", "", { shouldDirty: true });
              }}
            />
          </div>

          <div className="space-y-3">
            <Label>Case Study Gallery ({gallery.length}/12)</Label>
            {gallery.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-3">
                {gallery.map((item, idx) => (
                  <div
                    key={item.path}
                    className="relative overflow-hidden rounded-md border border-white/10 bg-[#0C0C0F]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.caption || `Gallery image ${idx + 1}`}
                      className="aspect-video w-full object-cover"
                    />
                    <button
                      type="button"
                      aria-label="Remove gallery image"
                      onClick={() =>
                        setValue(
                          "gallery",
                          gallery.filter((_, i) => i !== idx),
                          { shouldDirty: true },
                        )
                      }
                      className="absolute right-2 top-2 rounded bg-black/75 p-1 text-red-400 hover:bg-black"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {gallery.length < 12 && (
              <MediaUploader
                bucket="portfolio-media"
                folder="projects"
                label="Add Gallery Screenshot"
                onUploaded={(asset) => {
                  setValue(
                    "gallery",
                    [...gallery, { url: asset.url, path: asset.path, caption: "" }],
                    { shouldDirty: true },
                  );
                }}
              />
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Case Study Narrative (Tiptap Rich Text)</CardTitle>
        </CardHeader>
        <CardContent>
          <Controller
            control={control}
            name="contentHtml"
            render={({ field }) => (
              <TiptapEditor
                value={field.value}
                onChange={field.onChange}
                allowImages
                minHeightClass="min-h-[280px]"
                placeholder="Write the complete engineering case study..."
              />
            )}
          />
          {errors.contentHtml && (
            <p className="mt-2 text-xs text-red-400">{errors.contentHtml.message}</p>
          )}
        </CardContent>
      </Card>
    </form>
  );
}

