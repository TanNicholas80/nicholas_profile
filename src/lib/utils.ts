import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDateRange(
  startDate: Date | string,
  endDate?: Date | string | null,
  isCurrent = false,
): string {
  const start = typeof startDate === "string" ? new Date(startDate) : startDate;
  const startLabel = MONTH_YEAR_FORMATTER.format(start);

  if (isCurrent || !endDate) {
    return `${startLabel} — Present`;
  }

  const end = typeof endDate === "string" ? new Date(endDate) : endDate;
  return `${startLabel} — ${MONTH_YEAR_FORMATTER.format(end)}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
