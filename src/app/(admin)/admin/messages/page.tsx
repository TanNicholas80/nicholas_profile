import type { Metadata } from "next";
import { getAdminMessages } from "@/server/queries/admin";
import { MessagesManager } from "@/components/admin/messages-manager";

export const metadata: Metadata = {
  title: "Contact Inbox",
};

export default async function AdminMessagesPage() {
  const messages = await getAdminMessages();

  return (
    <div className="space-y-6">
      <div>
        <p className="editorial-tag text-champagne">( INBOUND LEADS )</p>
        <h1 className="mt-2 font-display text-2xl font-medium tracking-tight">
          Contact Inbox
        </h1>
        <p className="mt-1 text-sm text-stone-muted">
          Review incoming project inquiries, mark replies, or archive resolved
          threads.
        </p>
      </div>
      <MessagesManager initialMessages={messages} />
    </div>
  );
}

