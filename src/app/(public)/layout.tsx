import {
  getPublicProfile,
  getPublicSocialLinks,
} from "@/server/queries/public";
import { FilmGrainOverlay } from "@/components/public/film-grain";
import { PageViewTracker } from "@/components/public/analytics-tracker";
import { PublicHeader } from "@/components/public/public-header";
import { PublicFooter } from "@/components/public/public-footer";
import { SmoothScrollProvider } from "@/components/motion/smooth-scroll-provider";
import { CurtainIntro } from "@/components/motion/curtain-intro";
import { EditorialMotionScope } from "@/components/motion/editorial-motion";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profile, socials] = await Promise.all([
    getPublicProfile(),
    getPublicSocialLinks(),
  ]);

  const brandMonogram = profile?.brandMonogram ?? "NICHOLAS.";
  const fullName = profile?.fullName ?? "Nicholas";
  const email = profile?.email ?? "tannicholas54@gmail.com";
  const location = profile?.location ?? "Surakarta, Indonesia";
  const timezone = profile?.timezone ?? "Asia/Jakarta";
  const isAvailable = profile?.isAvailable ?? true;
  const availabilityLabel =
    profile?.availabilityLabel ?? "Available for select engagements";
  const hasResume = Boolean(profile?.resumeUrl);

  return (
    <SmoothScrollProvider>
      <div className="relative min-h-screen bg-obsidian text-alabaster">
        <CurtainIntro brandMonogram={brandMonogram} />

        {/* Subtle top-right champagne volumetric ambient haze */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,169,110,0.065),transparent_52%)]"
        />
        <FilmGrainOverlay />
        <PageViewTracker eventType="PAGE_VIEW" />

        <EditorialMotionScope>
          <div className="relative z-10 flex min-h-screen flex-col">
            <PublicHeader
              brandMonogram={brandMonogram}
              timezone={timezone}
              hasResume={hasResume}
            />
            <div className="flex-1 pt-16">{children}</div>
            <PublicFooter
              brandMonogram={brandMonogram}
              fullName={fullName}
              email={email}
              location={location}
              isAvailable={isAvailable}
              availabilityLabel={availabilityLabel}
              hasResume={hasResume}
              socials={socials}
            />
          </div>
        </EditorialMotionScope>
      </div>
    </SmoothScrollProvider>
  );
}
