"use client";

import Link from "next/link";
import { ArrowDownToLine, ArrowUpRight, MapPin } from "lucide-react";
import { toast } from "sonner";
import type { SiteProfile } from "@prisma/client";

function renderMonumentalName(fullName: string) {
  const tokens = fullName.trim().split(/\s+/).filter(Boolean);
  if (tokens.length <= 1) {
    const single = tokens[0] ?? "Nicholas";
    return (
      <span className="block">
        {single}
        <span className="font-serif italic font-normal text-champagne">.</span>
      </span>
    );
  }

  const last = tokens[tokens.length - 1];
  const leading = tokens.slice(0, -1);

  return (
    <>
      {leading.map((word, idx) => (
        <span key={`${word}-${idx}`} className="block">
          {word}
        </span>
      ))}
      <span className="block font-serif italic font-normal text-champagne">
        {last}
      </span>
    </>
  );
}

export function HeroSection({ profile }: { profile: SiteProfile | null }) {
  const fullName = profile?.fullName ?? "Nicholas";
  const roleTitle = profile?.roleTitle ?? "Full-Stack Software Engineer";
  const introBio =
    profile?.heroSubtitle ??
    "Hi! I'm Nicholas, a Full-Stack Software Engineer building scalable, production-ready platforms and editorial 60fps web experiences — from resilient PostgreSQL architectures to refined interactive interfaces.";
  const location = profile?.location ?? "Surakarta, Indonesia";
  const yearsExperience = profile?.yearsExperience ?? 1.5;
  const isAvailable = profile?.isAvailable ?? true;
  const availabilityLabel =
    profile?.availabilityLabel ?? "Available for select engagements";
  const avatarUrl = profile?.avatarUrl ?? null;
  const hasResume = Boolean(profile?.resumeUrl);

  const handleMissingResume = () => {
    toast.info("Resume PDF has not been attached yet. Upload your CV in Admin CMS → Profile & CV.");
  };

  return (
    <section
      id="home"
      data-motion="hero"
      className="relative border-b border-white/[0.09]"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
        {/* Architectural 1px Perimeter Frame */}
        <div className="relative flex min-h-[calc(100svh-7.5rem)] flex-col justify-between border border-white/[0.09] bg-[#0A0A0D]/75 p-5 sm:p-9 lg:p-12">
          {/* Corner Crosshairs */}
          <span aria-hidden="true" className="pointer-events-none absolute -left-1.5 -top-2.5 font-mono text-xs text-white/40">+</span>
          <span aria-hidden="true" className="pointer-events-none absolute -right-1.5 -top-2.5 font-mono text-xs text-white/40">+</span>
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-2.5 -left-1.5 font-mono text-xs text-white/40">+</span>
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-2.5 -right-1.5 font-mono text-xs text-white/40">+</span>

          {/* Top Meta Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
            <div className="inline-flex items-center gap-2.5">
              <span className="relative flex h-2 w-2">
                {isAvailable && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                )}
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    isAvailable ? "bg-emerald-400" : "bg-stone-500"
                  }`}
                />
              </span>
              <span className="editorial-tag tracking-[0.14em] text-alabaster/85 sm:tracking-[0.2em]">
                {availabilityLabel}
              </span>
            </div>
          </div>

          {/* Center Asymmetric 12-Col Editorial Intro + Portrait */}
          <div className="my-auto grid items-center gap-10 py-10 sm:py-12 lg:grid-cols-12 lg:gap-12">
            {/* Left: Identity, Role, Concise Bio & Dual CTAs */}
            <div className="order-2 space-y-6 lg:order-1 lg:col-span-7">
              {/* Tracked Eyebrow Greeting */}
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-champagne" aria-hidden="true" />
                <span className="editorial-tag text-champagne">
                  HELLO, I&apos;M
                </span>
              </div>

              {/* Monumental Full Name */}
              <h1
                data-motion="hero-headline"
                className="font-display text-[clamp(3rem,7.2vw,6.25rem)] font-medium uppercase leading-[0.92] tracking-[-0.035em] text-alabaster"
              >
                {renderMonumentalName(fullName)}
              </h1>

              {/* Role Title + Offset Double Hairline Accent */}
              <div className="space-y-3 pt-1">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-alabaster/90 sm:text-sm">
                  {roleTitle}
                </p>
                <div className="space-y-1.5" aria-hidden="true">
                  <div className="h-px w-20 bg-champagne/80" />
                  <div className="ml-6 h-px w-14 bg-white/25" />
                </div>
              </div>

              {/* Short Personal Introduction */}
              <p
                data-motion="hero-sub"
                className="max-w-xl text-base leading-[1.75] text-stone-muted sm:text-[1.0625rem]"
              >
                {introBio}
              </p>

              {/* Dual Signature CTAs: Download CV & Contact Me */}
              <div
                data-motion="hero-cta"
                className="flex flex-wrap items-center gap-3.5 pt-2"
              >
                {hasResume ? (
                  <a
                    href="/api/resume/download"
                    data-motion="magnetic"
                    className="group inline-flex items-stretch bg-alabaster text-obsidian transition-colors hover:bg-champagne"
                  >
                    <span className="px-5 py-3.5 text-xs font-medium uppercase tracking-[0.15em]">
                      Download CV
                    </span>
                    <span className="flex items-center border-l border-obsidian/15 px-3.5">
                      <ArrowDownToLine className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                    </span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={handleMissingResume}
                    data-motion="magnetic"
                    className="group inline-flex cursor-pointer items-stretch bg-alabaster text-obsidian transition-colors hover:bg-champagne"
                  >
                    <span className="px-5 py-3.5 text-xs font-medium uppercase tracking-[0.15em]">
                      Download CV
                    </span>
                    <span className="flex items-center border-l border-obsidian/15 px-3.5">
                      <ArrowDownToLine className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                    </span>
                  </button>
                )}

                <Link
                  href="/#contact"
                  data-motion="magnetic"
                  className="group inline-flex items-stretch border border-white/20 bg-transparent text-alabaster transition-colors hover:border-champagne/70 hover:text-champagne"
                >
                  <span className="px-5 py-3.5 text-xs font-medium uppercase tracking-[0.15em]">
                    Contact Me
                  </span>
                  <span className="flex items-center border-l border-white/15 px-3.5 transition-colors group-hover:border-champagne/40">
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </div>
            </div>

            {/* Right: Editorial Framed Portrait Card */}
            <div
              data-motion="hero-portrait"
              className="order-1 mx-auto w-full max-w-[340px] sm:max-w-[380px] lg:order-2 lg:col-span-5 lg:max-w-none"
            >
              <div className="group relative">
                {/* Offset Architectural Champagne Backing Frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2.5 -right-2.5 inset-0 border border-champagne/25 transition-transform duration-500 group-hover:translate-x-1 group-hover:translate-y-1"
                />

                {/* Main Obsidian Museum Mat Frame */}
                <div className="relative overflow-hidden border border-white/15 bg-[#0D0D10] p-2.5">
                  {/* Viewfinder Corner Brackets */}
                  <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 z-20 h-3.5 w-3.5 border-l border-t border-white/50 transition-colors duration-300 group-hover:border-champagne" />
                  <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 z-20 h-3.5 w-3.5 border-r border-t border-white/50 transition-colors duration-300 group-hover:border-champagne" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-14 left-4 z-20 h-3.5 w-3.5 border-b border-l border-white/50 transition-colors duration-300 group-hover:border-champagne" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-14 right-4 z-20 h-3.5 w-3.5 border-b border-r border-white/50 transition-colors duration-300 group-hover:border-champagne" />

                  {/* Portrait Viewport (Arch-subtle luxury top corners) */}
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[2rem] bg-[#111114]">
                    {avatarUrl ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={avatarUrl}
                          alt={`${fullName} — ${roleTitle}`}
                          className="h-full w-full object-cover object-top grayscale contrast-[1.06] brightness-[0.92] transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:grayscale-0 group-hover:brightness-100"
                        />
                        {/* Editorial Obsidian Vignette blending portrait into dark luxury palette */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/85 via-transparent to-[#080808]/20 transition-opacity duration-500 group-hover:opacity-65"
                        />
                      </>
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(201,169,110,0.14),transparent_68%)] p-8 text-center">
                        <span className="font-display text-7xl font-medium tracking-[0.08em] text-white/15">
                          {fullName.slice(0, 1).toUpperCase()}.
                        </span>
                        <span className="editorial-tag mt-4 text-stone-muted">
                          PORTRAIT VIA CMS
                        </span>
                      </div>
                    )}

                    {/* Floating Subtle Experience Pill Inside Bottom Vignette */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between border border-white/12 bg-[#080808]/80 px-3 py-2 backdrop-blur-md">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-alabaster/90">
                        <MapPin className="h-3 w-3 text-champagne" />
                        {location}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-champagne">
                        {yearsExperience}+ YRS EXP
                      </span>
                    </div>
                  </div>

                  {/* Museum Caption Strip */}
                  <div className="mt-2.5 flex items-center justify-between px-1.5 py-0.5">
                    <span className="editorial-tag text-stone-muted">
                      FIG. 01 · PORTRAIT
                    </span>
                    <span className="editorial-tag text-alabaster/75">
                      HOVER FOR COLOR
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Editorial Metadata Rail */}
          <div className="flex items-center border-t border-white/[0.08] pt-4">
            <span className="editorial-tag text-alabaster/80">
              NEXT.JS · TYPESCRIPT · LARAVEL · GOLANG · POSTGRESQL · DOCKER
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
