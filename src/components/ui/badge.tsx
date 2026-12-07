import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "default" | "secondary" | "accent" | "outline" | "success" | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  default: "border-transparent bg-alabaster text-obsidian",
  secondary: "border-white/10 bg-white/8 text-alabaster",
  accent: "border-champagne/40 bg-champagne/12 text-champagne",
  outline: "border-white/15 bg-transparent text-stone-muted",
  success: "border-emerald-500/30 bg-emerald-500/12 text-emerald-300",
  danger: "border-red-500/30 bg-red-500/12 text-red-300",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeTone;
}

export function Badge({ className, variant = "secondary", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-tight",
        TONE_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}

