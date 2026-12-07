"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  Inbox,
  Menu,
  Share2,
  Sparkles,
  UserCircle,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Badge } from "@/components/ui/badge";

interface AdminShellProps {
  userEmail: string;
  unreadMessages: number;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: BarChart3, exact: true },
  { href: "/admin/messages", label: "Messages", icon: Inbox, showUnread: true },
  { href: "/admin/profile", label: "Profile & CV", icon: UserCircle },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/experience", label: "Experience", icon: Briefcase },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/skills", label: "Skills", icon: Sparkles },
  { href: "/admin/socials", label: "Social Media", icon: Share2 },
  { href: "/admin/faq", label: "FAQ", icon: HelpCircle },
] as const;

export function AdminShell({
  userEmail,
  unreadMessages,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const navContent = (
    <nav className="flex flex-col gap-1 p-3" aria-label="CMS Navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href, "exact" in item ? item.exact : false);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={cn(
              "flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-white/10 font-medium text-alabaster"
                : "text-stone-muted hover:bg-white/5 hover:text-alabaster",
            )}
          >
            <span className="flex items-center gap-2.5">
              <Icon
                className={cn(
                  "h-4 w-4",
                  active ? "text-champagne" : "text-stone-muted",
                )}
              />
              {item.label}
            </span>
            {"showUnread" in item && item.showUnread && unreadMessages > 0 && (
              <Badge variant="accent" className="px-2 py-0 text-[11px]">
                {unreadMessages}
              </Badge>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#09090B] text-alabaster">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#0C0C0F] lg:flex">
        <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
          <Link
            href="/admin"
            className="font-display text-sm font-medium tracking-[0.14em] text-alabaster"
          >
            NICHOLAS.
          </Link>
          <span className="editorial-tag rounded border border-champagne/35 bg-champagne/10 px-2 py-1 text-champagne">
            CMS
          </span>
        </div>

        <div className="flex-1 overflow-y-auto">{navContent}</div>

        <div className="border-t border-white/10 p-4 space-y-3">
          <p className="truncate text-xs text-stone-muted" title={userEmail}>
            {userEmail}
          </p>
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs text-stone-muted transition-colors hover:text-champagne"
            >
              Live Site
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <SignOutButton />
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col border-r border-white/10 bg-[#0C0C0F]">
            <div className="flex h-14 items-center justify-between border-b border-white/10 px-4">
              <span className="font-display text-sm font-medium tracking-[0.14em]">
                NICHOLAS. CMS
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1.5 text-stone-muted hover:bg-white/10 hover:text-alabaster"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{navContent}</div>
            <div className="border-t border-white/10 p-4 flex items-center justify-between">
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1 text-xs text-stone-muted hover:text-champagne"
              >
                Live Site
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <SignOutButton />
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-[#09090B]/95 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setMobileOpen(true)}
            className="rounded-md p-2 text-stone-muted hover:bg-white/10 hover:text-alabaster"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-sm font-medium tracking-[0.14em]">
            NICHOLAS.
          </span>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs text-stone-muted hover:text-champagne"
          >
            Site
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-5 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

