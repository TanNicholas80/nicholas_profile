import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 text-center text-alabaster">
      <div className="max-w-lg border border-white/10 bg-[#0D0D10] p-10 sm:p-14">
        <p className="editorial-tag text-champagne">( ERROR — 404 )</p>
        <h1 className="mt-4 font-display text-4xl font-medium tracking-tight sm:text-5xl">
          Page not{" "}
          <span className="font-serif italic font-normal text-champagne">
            found
          </span>
          .
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-stone-muted">
          The page or case study you requested does not exist or has been
          unpublished.
        </p>
        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-alabaster px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-obsidian transition-colors hover:bg-champagne"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}

