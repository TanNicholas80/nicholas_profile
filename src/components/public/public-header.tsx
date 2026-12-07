"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDownToLine, ArrowUpRight, Menu, X } from "lucide-react";

interface PublicHeaderProps {
  brandMonogram: string;
  timezone: string;
  hasResume: boolean;
}

const NAV_LINKS = [
  { href: "/#about", label: "About" },
  { href: "/#work", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#skills", label: "Skills" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#contact", label: "Contact" },
] as const;

export function PublicHeader({
  brandMonogram,
  timezone,
  hasResume,
}: PublicHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [clockLabel, setClockLabel] = useState<string>("");

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date();
        const time = new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
          timeZone: timezone || "Asia/Jakarta",
        }).format(now);
        setClockLabel(time);
      } catch {
        setClockLabel("");
      }
    };

    updateClock();
    const timer = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(timer);
  }, [timezone]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#080808]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-12">
          {/* Left: Brand Wordmark */}
          <Link
            href="/"
            className="font-display text-sm font-medium tracking-[0.16em] text-alabaster transition-colors hover:text-champagne"
          >
            {brandMonogram}
          </Link>

          {/* Center: Floating Pill Nav (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 rounded-full border border-white/10 bg-[#111114]/90 px-2 py-1 lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-3.5 py-1.5 text-xs font-medium text-stone-muted transition-colors hover:bg-white/[0.07] hover:text-alabaster"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right: Live Clock + Resume + Primary CTA */}
          <div className="flex items-center gap-3">
            {clockLabel && (
              <span
                className="editorial-tag hidden text-stone-muted xl:inline"
                aria-label="Local time"
              >
                ( {clockLabel} )
              </span>
            )}

            {hasResume && (
              <a
                href="/api/resume/download"
                className="hidden items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-alabaster transition-colors hover:border-champagne/60 hover:text-champagne sm:inline-flex"
              >
                Resume
                <ArrowDownToLine className="h-3.5 w-3.5" />
              </a>
            )}

            <Link
              href="/#contact"
              data-motion="magnetic"
              className="hidden items-center gap-1.5 bg-alabaster px-4 py-2 text-xs font-medium text-obsidian transition-colors hover:bg-champagne sm:inline-flex"
            >
              Let&apos;s Talk
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-alabaster transition-colors hover:border-champagne/60 hover:text-champagne lg:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Editorial Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080808] p-6 lg:hidden">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <span className="font-display text-sm font-medium tracking-[0.16em]">
              {brandMonogram}
            </span>
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-alabaster"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="my-auto flex flex-col gap-2" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link, idx) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-baseline justify-between border-b border-white/[0.08] py-4 font-display text-3xl font-medium text-alabaster transition-colors hover:text-champagne"
              >
                <span>{link.label}</span>
                <span className="editorial-tag text-stone-muted">
                  / 0{idx + 1}
                </span>
              </Link>
            ))}
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
            {hasResume && (
              <a
                href="/api/resume/download"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2 border border-white/15 px-4 py-2.5 text-xs font-medium text-alabaster"
              >
                Download Resume
                <ArrowDownToLine className="h-3.5 w-3.5" />
              </a>
            )}
            <Link
              href="/#contact"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center gap-2 bg-alabaster px-5 py-2.5 text-xs font-medium text-obsidian"
            >
              Start a Conversation
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

