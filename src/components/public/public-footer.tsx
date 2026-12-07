"use client";

import Link from "next/link";
import { ArrowDownToLine, ArrowUp, ArrowUpRight } from "lucide-react";
import type { SocialLink } from "@prisma/client";
import { sendAnalyticsEvent } from "@/lib/analytics-client";
import { SocialIcon } from "@/components/public/social-icon";
import { useSmoothScroll } from "@/components/motion/smooth-scroll-provider";

interface PublicFooterProps {
  brandMonogram: string;
  fullName: string;
  email: string;
  location: string;
  isAvailable: boolean;
  availabilityLabel: string;
  hasResume: boolean;
  socials: SocialLink[];
}

export function PublicFooter({
  brandMonogram,
  fullName,
  email,
  location,
  isAvailable,
  availabilityLabel,
  hasResume,
  socials,
}: PublicFooterProps) {
  const { scrollTo } = useSmoothScroll();
  const scrollToTop = () => {
    scrollTo(0);
  };

  return (
    <footer className="relative border-t border-white/[0.09] bg-[#050506] pt-20 pb-10">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        {/* Framed Collaboration CTA Block */}
        <div className="relative overflow-hidden border border-white/10 bg-[#0C0C0F] px-6 py-12 text-center sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,169,110,0.09),transparent_60%)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 font-mono text-xs text-white/30"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 font-mono text-xs text-white/30"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 font-mono text-xs text-white/30"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 font-mono text-xs text-white/30"
          >
            +
          </span>

          <div className="relative z-10 mx-auto max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 border border-white/10 bg-[#080808] px-3 py-1.5 sm:px-3.5">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  isAvailable ? "bg-emerald-400" : "bg-stone-500"
                }`}
              />
              <span className="editorial-tag tracking-[0.12em] text-stone-muted sm:tracking-[0.2em]">
                {availabilityLabel}
              </span>
            </div>

            <h2 className="font-display text-[clamp(2rem,4.6vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.025em] text-alabaster">
              Let&apos;s build something{" "}
              <span className="font-serif italic font-normal text-champagne">
                enduring
              </span>{" "}
              together.
            </h2>

            <p className="text-sm leading-relaxed text-stone-muted sm:text-base">
              Available for full-time senior engineering roles, select product
              builds, and high-craft architectural consulting.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/#contact"
                data-motion="magnetic"
                className="group inline-flex items-stretch bg-alabaster text-obsidian transition-colors hover:bg-champagne"
              >
                <span className="px-5 py-3 text-xs font-medium uppercase tracking-[0.14em]">
                  Start a Project
                </span>
                <span className="flex items-center border-l border-obsidian/15 px-3.5">
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>

              {hasResume && (
                <a
                  href="/api/resume/download"
                  className="inline-flex items-center gap-2 border border-white/15 px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-alabaster transition-colors hover:border-champagne/60 hover:text-champagne"
                >
                  Download Resume
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* 3-Column Index */}
        <div className="mt-16 grid gap-10 border-t border-white/[0.09] pt-12 sm:grid-cols-3">
          <div>
            <p className="editorial-tag text-champagne">( SITE INDEX )</p>
            <ul className="mt-5 space-y-2.5 text-sm text-stone-muted">
              {[
                { href: "/#about", label: "About" },
                { href: "/#work", label: "Selected Works" },
                { href: "/projects", label: "Project Archive" },
                { href: "/#experience", label: "Experience" },
                { href: "/#education", label: "Education" },
                { href: "/#faq", label: "FAQ" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-alabaster"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="editorial-tag text-champagne">( SOCIAL CHANNELS )</p>
            <ul className="mt-5 space-y-2.5 text-sm text-stone-muted">
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target={social.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel={
                      social.url.startsWith("mailto:")
                        ? undefined
                        : "noopener noreferrer"
                    }
                    onClick={() =>
                      sendAnalyticsEvent({
                        eventType: "SOCIAL_CLICK",
                        path: "/",
                        targetLabel: social.platform,
                      })
                    }
                    className="inline-flex items-center gap-2 transition-colors hover:text-alabaster"
                  >
                    <SocialIcon iconKey={social.iconKey} className="h-3.5 w-3.5 text-champagne" />
                    <span>{social.platform}</span>
                    <span className="text-xs text-white/60">({social.label})</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="editorial-tag text-champagne">( DIRECT CONTACT )</p>
            <div className="mt-5 space-y-3 text-sm text-stone-muted">
              <a
                href={`mailto:${email}`}
                className="block font-medium text-alabaster transition-colors hover:text-champagne"
              >
                {email}
              </a>
              <p>{location}</p>
            </div>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Glowing Wordmark Artwork (SVG so a11y contrast skips art) */}
        <div
          aria-hidden="true"
          className="group relative mt-16 overflow-hidden border-y border-white/[0.08] py-6 select-none"
        >
          {/* Ambient Breathing Champagne Aura */}
          <div
            aria-hidden="true"
            className="footer-glow-aura pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_70%_at_50%_50%,rgba(201,169,110,0.20),transparent_72%)] transition-opacity duration-700 group-hover:opacity-100"
          />

          <svg
            viewBox="0 0 1200 180"
            role="presentation"
            aria-hidden="true"
            className="footer-wordmark-glow relative z-10 h-auto w-full overflow-visible transition-all duration-700"
          >
            <defs>
              <linearGradient
                id="nicholas-champagne-sheen"
                x1="-60%"
                y1="0%"
                x2="40%"
                y2="0%"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="rgba(242, 242, 240, 0.14)" />
                <stop offset="35%" stopColor="rgba(201, 169, 110, 0.42)" />
                <stop offset="50%" stopColor="rgba(255, 243, 214, 0.92)" />
                <stop offset="65%" stopColor="rgba(201, 169, 110, 0.42)" />
                <stop offset="100%" stopColor="rgba(242, 242, 240, 0.14)" />
                <animate
                  attributeName="x1"
                  from="-600"
                  to="1200"
                  dur="6.5s"
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="x2"
                  from="200"
                  to="2000"
                  dur="6.5s"
                  repeatCount="indefinite"
                />
              </linearGradient>

              <filter
                id="nicholas-soft-bloom"
                x="-15%"
                y="-30%"
                width="130%"
                height="160%"
              >
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Engraved Base Layer */}
            <text
              x="50%"
              y="142"
              textAnchor="middle"
              fill="rgba(242, 242, 240, 0.08)"
              stroke="rgba(201, 169, 110, 0.24)"
              strokeWidth="1.2"
              fontSize="168"
              fontWeight="500"
              letterSpacing="-6"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {brandMonogram}
            </text>

            {/* Sweeping Champagne Gold Glow Layer */}
            <text
              x="50%"
              y="142"
              textAnchor="middle"
              fill="url(#nicholas-champagne-sheen)"
              filter="url(#nicholas-soft-bloom)"
              fontSize="168"
              fontWeight="500"
              letterSpacing="-6"
              className="opacity-85 transition-opacity duration-500 group-hover:opacity-100"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {brandMonogram}
            </text>
          </svg>
        </div>

        {/* Bottom Copyright + Back to Top */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-muted">
          <p>
            © {new Date().getFullYear()} {fullName}. Crafted with Next.js,
            PostgreSQL &amp; GSAP.
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-stone-muted transition-colors hover:text-champagne"
          >
            Back to Top
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}

