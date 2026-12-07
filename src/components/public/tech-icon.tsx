import type { ReactNode } from "react";
import { Cpu } from "lucide-react";

interface TechBrandSpec {
  accent: string;
  render: (className?: string) => ReactNode;
}

const BRAND_REGISTRY: Record<string, TechBrandSpec> = {
  nextjs: {
    accent: "#F2F2F0",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M8.5 16V8.5L16.8 19.2"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 8.5V13.4"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  typescript: {
    accent: "#3178C6",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect
          x="2.5"
          y="2.5"
          width="19"
          height="19"
          rx="3"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M6.5 11.2H12M9.25 11.2V17.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M17.5 12.2C17.1 11.5 16.3 11.1 15.3 11.1C14.1 11.1 13.3 11.7 13.3 12.6C13.3 13.5 14 13.9 15.4 14.3C16.8 14.7 17.6 15.1 17.6 16.1C17.6 17 16.7 17.6 15.4 17.6C14.2 17.6 13.4 17.1 13 16.4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  javascript: {
    accent: "#F7DF1E",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect
          x="2.5"
          y="2.5"
          width="19"
          height="19"
          rx="3"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M10.5 11V16C10.5 17 9.8 17.6 8.8 17.6C8.1 17.6 7.5 17.3 7.2 16.8"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M17.5 12.2C17.1 11.5 16.3 11.1 15.3 11.1C14.1 11.1 13.3 11.7 13.3 12.6C13.3 13.5 14 13.9 15.4 14.3C16.8 14.7 17.6 15.1 17.6 16.1C17.6 17 16.7 17.6 15.4 17.6C14.2 17.6 13.4 17.1 13 16.4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  react: {
    accent: "#61DAFB",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="2.1" fill="currentColor" />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.1"
          stroke="currentColor"
          strokeWidth="1.45"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.1"
          transform="rotate(60 12 12)"
          stroke="currentColor"
          strokeWidth="1.45"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.1"
          transform="rotate(120 12 12)"
          stroke="currentColor"
          strokeWidth="1.45"
        />
      </svg>
    ),
  },
  tailwindcss: {
    accent: "#38BDF8",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 6C8.8 6 6.8 7.6 6 10.8C7.2 9.2 8.6 8.6 10.2 9C11.1 9.2 11.7 9.9 12.4 10.6C13.6 11.8 15 13.2 18 13.2C21.2 13.2 23.2 11.6 24 8.4C22.8 10 21.4 10.6 19.8 10.2C18.9 10 18.3 9.3 17.6 8.6C16.4 7.4 15 6 12 6ZM6 13.2C2.8 13.2 0.8 14.8 0 18C1.2 16.4 2.6 15.8 4.2 16.2C5.1 16.4 5.7 17.1 6.4 17.8C7.6 19 9 20.4 12 20.4C15.2 20.4 17.2 18.8 18 15.6C16.8 17.2 15.4 17.8 13.8 17.4C12.9 17.2 12.3 16.5 11.6 15.8C10.4 14.6 9 13.2 6 13.2Z" />
      </svg>
    ),
  },
  shadcn: {
    accent: "#F2F2F0",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M19 11L11 19M18 4L4 18"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  sass: {
    accent: "#CC6699",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M19 7.5C19 5.5 16.2 4 12.5 4C8.2 4 4.5 6.8 4.5 9.8C4.5 12.5 7.2 13.5 10.2 14.4C12.8 15.2 14.5 16.1 14.5 17.8C14.5 19.3 12.8 20.2 10.5 20.2C7.8 20.2 6 19 5.5 17.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="17.5" cy="17.5" r="2" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  framermotion: {
    accent: "#E14DFB",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M5 4H19L12 11H19L12 20V13H5L12 6H5V4Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  nodejs: {
    accent: "#5FA04E",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 2.4L20.2 7.1V16.6L12 21.3L3.8 16.6V7.1L12 2.4Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M9.2 14.6V9.4L14.8 14.6V9.4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  laravel: {
    accent: "#FF2D20",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M3.5 6.8L7.5 4.5L11.5 6.8V14.2L15.5 11.9L19.5 14.2V18.8L11.5 23L3.5 18.4V6.8Z"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinejoin="round"
        />
        <path
          d="M3.5 6.8L7.5 9.1L11.5 6.8M7.5 9.1V16.5L11.5 18.8M11.5 14.2L15.5 16.5L19.5 14.2M15.5 16.5V20.8"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  golang: {
    accent: "#00ADD8",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M2.5 9.5H6M2 12H5.5M3.5 14.5H6.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M12.8 9.2C12 8.4 10.7 8.4 9.7 9.4C8.5 10.6 8.3 12.9 9.4 14.3C10.4 15.6 12.3 15.5 13.4 14.1L13.7 12.4H11.4"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <ellipse
          cx="18.2"
          cy="12"
          rx="3.3"
          ry="3.6"
          stroke="currentColor"
          strokeWidth="1.7"
        />
      </svg>
    ),
  },
  prisma: {
    accent: "#6B8AFD",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4.5 16.8L10.8 3.6C11.1 2.9 12.1 2.9 12.4 3.6L19.4 17.4C19.7 18 19.4 18.7 18.7 18.9L10.3 21.3C9.9 21.4 9.4 21.3 9.1 21L4.7 17.7C4.4 17.5 4.3 17.1 4.5 16.8Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M11.6 3.5L9.8 21.2"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  drizzle: {
    accent: "#C5F74F",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M6.5 14L9.5 8M11 16L14 10M15.5 14L18.5 8M8.5 18L10.5 14"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  betterauth: {
    accent: "#C9A96E",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 2.8L19.5 5.8V11.8C19.5 16.3 16.3 19.9 12 21.4C7.7 19.9 4.5 16.3 4.5 11.8V5.8L12 2.8Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <rect
          x="9.2"
          y="10.8"
          width="5.6"
          height="4.4"
          rx="0.9"
          stroke="currentColor"
          strokeWidth="1.45"
        />
        <path
          d="M10.4 10.8V9.4C10.4 8.5 11.1 7.8 12 7.8C12.9 7.8 13.6 8.5 13.6 9.4V10.8"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  zod: {
    accent: "#5C85E6",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M6.5 4.5H17.5L21 9.5L12 20L3 9.5L6.5 4.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M9 9.2H15L9 14.5H15"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  zustand: {
    accent: "#E09F3E",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <circle cx="8" cy="7.5" r="2.2" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="16" cy="7.5" r="2.2" stroke="currentColor" strokeWidth="1.5" />
        <ellipse cx="12" cy="14" rx="6.5" ry="5.5" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="10" cy="13" r="0.8" fill="currentColor" />
        <circle cx="14" cy="13" r="0.8" fill="currentColor" />
        <path
          d="M10.6 16C11.4 16.6 12.6 16.6 13.4 16"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  postgresql: {
    accent: "#4E82E5",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M6.2 11.5C4.6 10.6 3.8 8.8 4.4 7C5 5.1 7 4.2 8.9 4.8C10 3.7 11.9 3.4 13.5 4.1C15.5 3.3 18.2 4.3 19.2 6.5C20.2 8.7 19.6 12 18 14.2C17.4 15 17 16.4 16.8 18.2C16.6 19.6 15.6 20.5 14.4 20.3C13.3 20.1 12.7 19 12.8 17.6L13 15.4"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9.5 15.2C8.3 14.8 7.5 13.6 7.5 12.1V9.6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="14.5" cy="9.2" r="0.9" fill="currentColor" />
      </svg>
    ),
  },
  mysql: {
    accent: "#4479A1",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <ellipse cx="12" cy="6" rx="7.5" ry="3" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M4.5 6V18C4.5 19.7 7.9 21 12 21C16.1 21 19.5 19.7 19.5 18V6"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M4.5 12C4.5 13.7 7.9 15 12 15C16.1 15 19.5 13.7 19.5 12"
          stroke="currentColor"
          strokeWidth="1.45"
        />
      </svg>
    ),
  },
  supabase: {
    accent: "#3ECF8E",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M13.5 21.1C12.9 21.8 11.7 21.4 11.7 20.4V13.4H5.3C4.4 13.4 3.9 12.3 4.5 11.6L10.5 2.9C11.1 2.2 12.3 2.6 12.3 3.6V10.6H18.7C19.6 10.6 20.1 11.7 19.5 12.4L13.5 21.1Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  redis: {
    accent: "#FF4438",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 4L20.5 8L12 12L3.5 8L12 4Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M3.5 12L12 16L20.5 12"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M3.5 16L12 20L20.5 16"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  playwright: {
    accent: "#2EAD33",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M3.2 8.2C3.2 6.8 6.4 5.5 9.2 6.2C11.4 6.8 12.5 8.1 12.2 10.5C11.8 13.8 9.7 16.8 7 16.5C4.5 16.2 3.2 12.2 3.2 8.2Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M11.6 9.5C12.2 7.4 15.3 6.3 18.2 7.2C20.5 7.9 21.2 9.4 20.7 12C20 15.6 17.5 18.8 14.5 18.2C12.2 17.7 11.1 14 11.6 9.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M14.2 13.8C15 14.7 16.6 14.8 17.5 14"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  vitest: {
    accent: "#FCC72B",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4.2 6.2L11.6 20.2C11.8 20.6 12.4 20.6 12.6 20.2L19.8 6.2C20 5.8 19.7 5.3 19.2 5.4L13.4 6.8L14.8 3.5L9.8 10.5H12.8L11.4 14.6L16.4 8.2"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  docker: {
    accent: "#2496ED",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M3 13.5H18.5C19.6 13.5 21 12.6 21.4 11.4C20.4 10.8 19.2 11 18.6 11.6C18.8 10.4 18.2 9.2 17.2 8.7C16.5 9.6 16.5 10.9 17 11.8H3C3 16.2 6.4 19 11 19C15.5 19 18.6 16.8 19.8 13.5"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="6" y="9" width="2.5" height="2.4" stroke="currentColor" strokeWidth="1.35" />
        <rect x="9.3" y="9" width="2.5" height="2.4" stroke="currentColor" strokeWidth="1.35" />
        <rect x="12.6" y="9" width="2.5" height="2.4" stroke="currentColor" strokeWidth="1.35" />
        <rect x="9.3" y="5.8" width="2.5" height="2.4" stroke="currentColor" strokeWidth="1.35" />
      </svg>
    ),
  },
  githubactions: {
    accent: "#2088FF",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M10 8.5L16 12L10 15.5V8.5Z"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  sentry: {
    accent: "#8A63FF",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 4L20.5 19H16.2C16.2 14.3 13.4 10.3 9.4 8.7"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 4L3.5 19H7.6C7.6 16.7 9.4 14.9 11.7 14.9"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  gsap: {
    accent: "#88CE02",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 2.8L14.2 8.9L20.5 9.2L15.6 13.2L17.2 19.5L12 15.9L6.8 19.5L8.4 13.2L3.5 9.2L9.8 8.9L12 2.8Z"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    ),
  },
  locomotive: {
    accent: "#C9A96E",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect
          x="7.5"
          y="2.8"
          width="9"
          height="18.4"
          rx="4.5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M12 7.2V11.2M9.8 14.8L12 17L14.2 14.8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  midtrans: {
    accent: "#38BDF8",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="4" y="6.5" width="4" height="11" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <rect x="10" y="3.5" width="4" height="17" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <rect x="16" y="6.5" width="4" height="11" rx="2" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  sap: {
    accent: "#0FAAFF",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M3 7H21L15.5 17H3V7Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 12H13"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  gemini: {
    accent: "#8AB4F8",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 2.5C12.8 8 16 11.2 21.5 12C16 12.8 12.8 16 12 21.5C11.2 16 8 12.8 2.5 12C8 11.2 11.2 8 12 2.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  strapi: {
    accent: "#6E6AFF",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4 10H10V4H19C19.6 4 20 4.4 20 5V14H14V20H8V14H4V10Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  php: {
    accent: "#777BB4",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <ellipse cx="12" cy="12" rx="10" ry="5.6" stroke="currentColor" strokeWidth="1.55" />
        <path
          d="M6.2 14.5L7.1 9.8H8.8C9.6 9.8 10 10.2 9.9 11C9.7 11.8 9.1 12.2 8.2 12.2H6.7M10.7 14.5L11.6 9.8M11.1 12H12.9M13.3 9.8L12.4 14.5M14.6 14.5L15.5 9.8H17.2C18 9.8 18.4 10.2 18.3 11C18.1 11.8 17.5 12.2 16.6 12.2H15.1"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  express: {
    accent: "#E4E4E7",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4 12.5H11.5C11.5 9.8 9.8 8 7.6 8C5.2 8 3.6 9.9 3.6 12.5C3.6 15.1 5.3 16.8 7.8 16.8C9.3 16.8 10.5 16.2 11.2 15.2"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14.2 8.5L20.4 16.5M20.4 8.5L14.2 16.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  aws: {
    accent: "#FF9900",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M4.5 15.5C8.5 18.5 15.2 18.5 19.8 15.2"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
        <path
          d="M18.2 14.3L20.4 14.9L19.6 17.1"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 12.2L7.4 6.5L9.3 12.2M6.2 10.4H8.6M10.8 6.8L12 12.2L13.3 7.8L14.6 12.2L15.8 6.8M19.5 7.6C19.1 7 18.4 6.7 17.7 6.8C17 6.9 16.6 7.4 16.7 8C16.8 8.7 17.6 9 18.4 9.3C19.3 9.6 19.8 10.1 19.7 11C19.6 11.8 18.9 12.3 17.9 12.3C17.1 12.3 16.5 11.9 16.2 11.4"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  vercel: {
    accent: "#F2F2F0",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 4L21.2 19.5H2.8L12 4Z" />
      </svg>
    ),
  },
  github: {
    accent: "#F2F2F0",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M9 19C4.5 20.4 4.5 16.5 2.7 16M15.3 21V17.4C15.4 16.3 15 15.3 14.2 14.5C17.3 14.2 20.5 13 20.5 7.7C20.5 6.3 20 5 19.1 4C19.5 3 19.5 1.8 19 0.8C19 0.8 17.8 0.5 15.2 2.2C13.1 1.6 10.9 1.6 8.8 2.2C6.2 0.5 5 0.8 5 0.8C4.5 1.8 4.5 3 4.9 4C4 5 3.5 6.3 3.5 7.7C3.5 13 6.7 14.2 9.8 14.5C9 15.3 8.7 16.3 8.8 17.4V21"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  mongodb: {
    accent: "#47A248",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 2.5C12 2.5 17.5 7.2 17.5 13.2C17.5 16.8 15 19.3 12 20.4C9 19.3 6.5 16.8 6.5 13.2C6.5 7.2 12 2.5 12 2.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M12 8.5V21.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  k6: {
    accent: "#7D64FF",
    render: (className) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M5 5.5V18.5M5 13L10.5 8M7.5 11L11.5 18.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M18.2 7.2C16.8 6.2 14.4 7.2 14 10.6C13.7 13.4 14 15.8 15 17.1C15.9 18.3 17.6 18.5 18.7 17.5C19.8 16.5 19.8 14.4 18.7 13.4C17.6 12.4 15.6 12.5 14.2 13.8"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
};

const ALIAS_MAP: Record<string, string> = {
  nextjs: "nextjs",
  next: "nextjs",
  typescript: "typescript",
  ts: "typescript",
  javascript: "javascript",
  js: "javascript",
  react: "react",
  reactjs: "react",
  tailwindcss: "tailwindcss",
  tailwind: "tailwindcss",
  shadcn: "shadcn",
  shadcnui: "shadcn",
  sass: "sass",
  scss: "sass",
  framermotion: "framermotion",
  framer: "framermotion",
  nodejs: "nodejs",
  node: "nodejs",
  laravel: "laravel",
  golang: "golang",
  go: "golang",
  prisma: "prisma",
  prismaorm: "prisma",
  drizzle: "drizzle",
  drizzleorm: "drizzle",
  betterauth: "betterauth",
  shield: "betterauth",
  zod: "zod",
  checkcircle: "zod",
  zustand: "zustand",
  postgresql: "postgresql",
  postgres: "postgresql",
  mysql: "mysql",
  sqlserver: "mysql",
  supabase: "supabase",
  redis: "redis",
  rediscache: "redis",
  bullmq: "redis",
  playwright: "playwright",
  testtube: "playwright",
  vitest: "vitest",
  flask: "vitest",
  docker: "docker",
  githubactions: "githubactions",
  cicd: "githubactions",
  sentry: "sentry",
  gsap: "gsap",
  sparkles: "gsap",
  locomotive: "locomotive",
  locomotivescroll: "locomotive",
  movevertical: "locomotive",
  midtrans: "midtrans",
  xendit: "midtrans",
  sap: "sap",
  sapintegration: "sap",
  gemini: "gemini",
  geminiapi: "gemini",
  strapi: "strapi",
  php: "php",
  express: "express",
  expressjs: "express",
  aws: "aws",
  amazonwebservices: "aws",
  vercel: "vercel",
  github: "github",
  mongodb: "mongodb",
  mongo: "mongodb",
  k6: "k6",
  grafanak6: "k6",
  grafana: "k6",
};

function normalizeKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function resolveTechBrand(
  name: string,
  iconKey?: string | null,
): TechBrandSpec {
  const byName = ALIAS_MAP[normalizeKey(name)];
  if (byName && BRAND_REGISTRY[byName]) {
    return BRAND_REGISTRY[byName];
  }

  if (iconKey) {
    const byIcon = ALIAS_MAP[normalizeKey(iconKey)];
    if (byIcon && BRAND_REGISTRY[byIcon]) {
      return BRAND_REGISTRY[byIcon];
    }
  }

  return {
    accent: "#C9A96E",
    render: (className) => <Cpu className={className} aria-hidden="true" />,
  };
}

export function TechIcon({
  name,
  iconKey,
  className = "h-5 w-5",
}: {
  name: string;
  iconKey?: string | null;
  className?: string;
}) {
  const spec = resolveTechBrand(name, iconKey);
  return <>{spec.render(className)}</>;
}
