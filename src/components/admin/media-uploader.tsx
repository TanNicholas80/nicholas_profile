"use client";

import { useRef, useState } from "react";
import { FileText, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/utils";

export interface UploadedAsset {
  url: string;
  path: string;
  fileName: string;
  sizeBytes: number;
}

interface MediaUploaderProps {
  bucket: "portfolio-media" | "resumes";
  folder: "avatars" | "projects" | "logos" | "resumes";
  accept?: string;
  label?: string;
  currentUrl?: string | null;
  currentFileName?: string | null;
  currentSizeBytes?: number | null;
  onUploaded: (asset: UploadedAsset) => void;
  onRemove?: () => void;
}

export function MediaUploader({
  bucket,
  folder,
  accept = bucket === "resumes"
    ? "application/pdf"
    : "image/jpeg,image/png,image/webp,image/avif",
  label = bucket === "resumes" ? "Upload Resume PDF (max 5 MB)" : "Upload Image (max 5 MB)",
  currentUrl,
  currentFileName,
  currentSizeBytes,
  onUploaded,
  onRemove,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", bucket);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as {
        ok: boolean;
        data?: UploadedAsset;
        error?: string;
      };

      if (!res.ok || !json.ok || !json.data) {
        toast.error(json.error ?? "Upload failed.");
        return;
      }

      onUploaded(json.data);
      toast.success("File uploaded successfully.");
    } catch {
      toast.error("Network error during upload.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />

      {currentUrl ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-white/12 bg-[#0C0C0F] p-3">
          {bucket === "resumes" ? (
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-champagne/30 bg-champagne/10 text-champagne">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-alabaster">
                  {currentFileName || "Resume.pdf"}
                </p>
                {typeof currentSizeBytes === "number" && (
                  <p className="text-xs text-stone-muted">
                    {formatFileSize(currentSizeBytes)}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentUrl}
                alt={currentFileName ?? "Uploaded media preview"}
                className="h-16 w-24 rounded border border-white/10 object-cover"
              />
              <span className="text-xs text-stone-muted">Image uploaded</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <UploadCloud className="h-3.5 w-3.5" />
              )}
              Replace
            </Button>
            {onRemove && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-red-400 hover:bg-red-500/10 hover:text-red-300"
                onClick={onRemove}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </Button>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-white/15 bg-[#0C0C0F] px-4 py-6 text-center transition-colors hover:border-champagne/50 hover:bg-white/[0.02] disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin text-champagne" />
          ) : (
            <UploadCloud className="h-5 w-5 text-champagne" />
          )}
          <span className="text-xs font-medium text-alabaster">
            {uploading ? "Uploading to Supabase Storage..." : label}
          </span>
        </button>
      )}
    </div>
  );
}

