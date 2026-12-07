import type { Metadata } from "next";
import {
  getPublicEducations,
  getPublicExperiences,
  getPublicFaqs,
  getPublicFeaturedProjects,
  getPublicProfile,
  getPublicProjects,
  getPublicSkills,
  getPublicSocialLinks,
} from "@/server/queries/public";
import { sanitizeRichText } from "@/lib/sanitize";
import { HeroSection } from "@/components/public/hero-section";
import { AboutSection } from "@/components/public/about-section";
import { SelectedWorksSection } from "@/components/public/selected-works-section";
import { ExperienceSection } from "@/components/public/experience-section";
import { EducationSection } from "@/components/public/education-section";
import { SkillsSection } from "@/components/public/skills-section";
import { FaqSection } from "@/components/public/faq-section";
import { ContactSection } from "@/components/public/contact-section";

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPublicProfile();
  return {
    title: {
      absolute:
        profile?.seoTitle ??
        "Nicholas — Full-Stack Engineer & Digital Architect",
    },
    description:
      profile?.seoDescription ??
      profile?.heroSubtitle ??
      "Personal portfolio and engineering case studies of Nicholas.",
  };
}

export default async function HomePage() {
  const [
    profile,
    featuredProjects,
    allProjects,
    experiences,
    educations,
    skills,
    socials,
    faqs,
  ] = await Promise.all([
    getPublicProfile(),
    getPublicFeaturedProjects(),
    getPublicProjects(),
    getPublicExperiences(),
    getPublicEducations(),
    getPublicSkills(),
    getPublicSocialLinks(),
    getPublicFaqs(),
  ]);

  const showcaseProjects =
    featuredProjects.length > 0 ? featuredProjects : allProjects.slice(0, 4);

  const sanitizedFaqs = faqs.map((faq) => ({
    id: faq.id,
    question: faq.question,
    safeAnswerHtml: sanitizeRichText(faq.answerHtml),
    category: faq.category,
  }));

  return (
    <main>
      <HeroSection profile={profile} />
      <AboutSection profile={profile} />
      <SelectedWorksSection
        projects={showcaseProjects}
        totalCount={allProjects.length}
      />
      <ExperienceSection experiences={experiences} />
      <EducationSection educations={educations} />
      <SkillsSection skills={skills} />
      <FaqSection faqs={sanitizedFaqs} />
      <ContactSection
        email={profile?.email ?? "tannicholas54@gmail.com"}
        location={profile?.location ?? "Surakarta, Indonesia"}
        socials={socials}
      />
    </main>
  );
}
