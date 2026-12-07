import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const { callbackUrl } = await searchParams;
  const safeCallback =
    callbackUrl && callbackUrl.startsWith("/admin") ? callbackUrl : "/admin";

  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <p className="editorial-tag text-champagne">( CMS ACCESS )</p>
        <h1 className="font-display text-3xl font-medium tracking-tight text-alabaster">
          NICHOLAS.
        </h1>
        <p className="text-sm text-muted-foreground">
          Sign in with your administrator credentials to manage portfolio content
          and analytics.
        </p>
      </div>

      <LoginForm callbackUrl={safeCallback} />

      <div className="text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-alabaster"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Portfolio
        </Link>
      </div>
    </div>
  );
}
