import type { Metadata } from "next";
import { getAdminSocialLinks } from "@/server/queries/admin";
import { SocialsManager } from "@/components/admin/socials-manager";

export const metadata: Metadata = {
  title: "Social Media",
};

export default async function AdminSocialsPage() {
  const socials = await getAdminSocialLinks();

  return (
    <div className="space-y-6">
      <div>
        <p className="editorial-tag text-champagne">( CHANNELS )</p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight">
          Social Media Links
        </h1>
        <p className="mt-1 text-sm text-stone-muted">
          Manage external profiles shown in the header, contact section, and footer.
        </p>
      </div>
      <SocialsManager initialItems={socials} />
    </div>
  );
}

