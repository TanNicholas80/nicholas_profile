export const CACHE_TAGS = {
  profile: "profile",
  projects: "projects",
  experience: "experience",
  education: "education",
  skills: "skills",
  socials: "socials",
  faq: "faq",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
