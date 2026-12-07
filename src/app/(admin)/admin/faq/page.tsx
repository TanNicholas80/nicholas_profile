import type { Metadata } from "next";
import { getAdminFaqs } from "@/server/queries/admin";
import { FaqManager } from "@/components/admin/faq-manager";

export const metadata: Metadata = {
  title: "FAQ",
};

export default async function AdminFaqPage() {
  const faqs = await getAdminFaqs();

  return (
    <div className="space-y-6">
      <div>
        <p className="editorial-tag text-champagne">( COMMON QUESTIONS )</p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight">
          Frequently Asked Questions
        </h1>
        <p className="mt-1 text-sm text-stone-muted">
          Curate clear answers for recruiters and prospective clients.
        </p>
      </div>
      <FaqManager initialItems={faqs} />
    </div>
  );
}

