import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MessageStatus } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: {
    default: "Admin CMS",
    template: "%s | Nicholas CMS",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/login");
  }

  const unreadMessages = await prisma.contactMessage.count({
    where: { status: MessageStatus.UNREAD },
  });

  return (
    <AdminShell
      userEmail={session.user.email}
      unreadMessages={unreadMessages}
    >
      {children}
    </AdminShell>
  );
}
