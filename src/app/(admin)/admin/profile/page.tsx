import type { Metadata } from "next";
import { getAdminProfile } from "@/server/queries/admin";
import { ProfileManager } from "@/components/admin/profile-manager";

export const metadata: Metadata = {
  title: "Profile & Resume",
};

export default async function AdminProfilePage() {
  const profile = await getAdminProfile();

  return (
    <div className="space-y-6">
      <div>
        <p className="editorial-tag text-champagne">( IDENTITY & CV )</p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight">
          Profile & Resume Attachment
        </h1>
        <p className="mt-1 text-sm text-stone-muted">
          Manage your public hero messaging, bio, portrait, availability badge,
          and downloadable CV PDF.
        </p>
      </div>

      <ProfileManager initialProfile={profile} />
    </div>
  );
}

