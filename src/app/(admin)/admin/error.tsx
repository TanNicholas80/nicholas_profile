"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AdminError]", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="w-full max-w-md rounded-lg border border-white/12 bg-[#111114] p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-champagne/40 bg-champagne/10 text-champagne">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="editorial-tag mt-5 text-champagne">( CONNECTION NOTICE )</p>
        <h2 className="mt-2 font-display text-xl font-medium text-alabaster">
          Unable to load dashboard data
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-muted">
          A temporary database or network timeout occurred while contacting
          Supabase PostgreSQL. Please retry in a moment.
        </p>
        <div className="mt-6">
          <Button onClick={reset}>
            <RefreshCw className="h-4 w-4" />
            Retry Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
