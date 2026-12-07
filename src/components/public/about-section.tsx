import { ArrowDownToLine } from "lucide-react";
import type { SiteProfile } from "@prisma/client";
import { sanitizeRichText } from "@/lib/sanitize";

export function AboutSection({ profile }: { profile: SiteProfile | null }) {
  const manifesto =
    profile?.aboutManifesto ??
    "I architect full-stack web products where resilient backend engineering meets quiet editorial precision — built to load fast, scale cleanly, and leave a lasting impression.";
  const cleanBioHtml = sanitizeRichText(
    profile?.bioHtml ??
      "<p>Full-Stack Software Engineer focused on building enduring web applications, scalable PostgreSQL platforms, and fluid interactive interfaces.</p>",
  );
  const location = profile?.location ?? "Surakarta, Indonesia";
  const yearsExperience = profile?.yearsExperience ?? 1.5;
  const fullName = profile?.fullName ?? "Nicholas";
  const hasResume = Boolean(profile?.resumeUrl);

  return (
    <section
      id="about"
      data-motion="about"
      className="border-b border-white/[0.09] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="mb-12 flex items-center justify-between border-b border-white/[0.08] pb-4">
          <span className="editorial-tag text-champagne">(01) ABOUT</span>
          <span className="editorial-tag text-stone-muted">PROFILE &amp; CRAFT</span>
        </div>

        {/* Large Editorial Manifesto (readable at rest; scrubbed word-by-word in GSAP) */}
        <p
          data-motion="manifesto"
          aria-label={manifesto}
          className="max-w-5xl font-display text-[clamp(1.5rem,3.1vw,2.75rem)] font-normal leading-[1.22] tracking-[-0.02em] text-alabaster"
        >
          {manifesto.split(/\s+/).map((word, idx, arr) => (
            <span key={`${word}-${idx}`} data-motion="manifesto-word">
              {word}
              {idx < arr.length - 1 ? " " : ""}
            </span>
          ))}
        </p>

        <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left: Portrait Frame (FIG. 02) */}
          <div className="lg:col-span-5">
            <div className="group relative overflow-hidden border border-white/10 bg-[#111114] p-3">
              <div className="relative aspect-[4/4] w-full overflow-hidden bg-[#0C0C0F] sm:aspect-[5/5]">
                {profile?.avatarUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={profile.avatarUrl}
                    alt={`${fullName} portrait`}
                    className="h-full w-full object-cover object-top grayscale transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(201,169,110,0.12),transparent_70%)] p-8 text-center">
                    <span className="font-display text-6xl font-medium tracking-[0.1em] text-white/15">
                      {fullName.slice(0, 1).toUpperCase()}.
                    </span>
                    <span className="editorial-tag mt-4 text-stone-muted">
                      PORTRAIT VIA CMS
                    </span>
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between px-1">
                <span className="editorial-tag text-stone-muted">FIG. 02</span>
                <span className="editorial-tag text-alabaster/75">
                  {fullName.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Sanitized Tiptap Bio + Structured Fact Strip */}
          <div className="space-y-10 lg:col-span-7 lg:pl-6">
            <div
              className="obsidian-prose text-base sm:text-[1.0625rem]"
              dangerouslySetInnerHTML={{ __html: cleanBioHtml }}
            />

            <div className="grid grid-cols-1 gap-6 border-y border-white/[0.09] py-6 sm:grid-cols-3">
              <div>
                <p className="editorial-tag text-stone-muted">BASE</p>
                <p className="mt-2 text-sm font-medium text-alabaster">{location}</p>
              </div>
              <div>
                <p className="editorial-tag text-stone-muted">EXPERIENCE</p>
                <p className="mt-2 text-sm font-medium text-alabaster">
                  {yearsExperience}+ Years Shipping
                </p>
              </div>
              <div>
                <p className="editorial-tag text-stone-muted">FOCUS</p>
                <p className="mt-2 text-sm font-medium text-alabaster">
                  Full-Stack, Payments &amp; Enterprise APIs
                </p>
              </div>
            </div>

            {hasResume && (
              <div>
                <a
                  href="/api/resume/download"
                  className="inline-flex items-center gap-2.5 border border-champagne/45 bg-champagne/10 px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-champagne transition-colors hover:bg-champagne hover:text-obsidian"
                >
                  Download Full Resume (PDF)
                  <ArrowDownToLine className="h-4 w-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

