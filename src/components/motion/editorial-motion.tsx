"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Editorial Cinematic GSAP Choreography wrapper for public pages.
 * - Uses useGSAP() with strict scope ref for clean React/Next.js unmounting.
 * - Uses gsap.matchMedia() to honor prefers-reduced-motion & desktop-only polish.
 * - Never traps content permanently at opacity: 0.
 */
export function EditorialMotionScope({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const scopeRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // General motion when user has NOT enabled reduced motion
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // 1. Hero smooth entrance (starts subtly visible so paint is never blank)
        const heroTargets = gsap.utils.toArray<HTMLElement>(
          '[data-motion="hero-headline"], [data-motion="hero-sub"], [data-motion="hero-cta"], [data-motion="hero-portrait"]',
        );
        if (heroTargets.length > 0) {
          gsap.fromTo(
            heroTargets,
            { y: 24, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.09,
              ease: "power3.out",
              clearProps: "transform",
            },
          );
        }

        // 2. About Manifesto scroll-scrubbed word highlight (0.25 -> 1, never 0)
        const manifestoEl = scopeRef.current?.querySelector<HTMLElement>(
          '[data-motion="manifesto"]',
        );
        const manifestoWords = manifestoEl
          ? gsap.utils.toArray<HTMLElement>(
              manifestoEl.querySelectorAll('[data-motion="manifesto-word"]'),
            )
          : [];

        if (manifestoEl && manifestoWords.length > 0) {
          gsap.fromTo(
            manifestoWords,
            { opacity: 0.24 },
            {
              opacity: 1,
              stagger: 0.06,
              ease: "none",
              scrollTrigger: {
                trigger: manifestoEl,
                start: "top 82%",
                end: "bottom 52%",
                scrub: 0.55,
              },
            },
          );
        }

        // 3. Experience Vertical Champagne Timeline Rail scaleY draw
        const rail = scopeRef.current?.querySelector<HTMLElement>(
          '[data-motion="timeline-rail"]',
        );
        const expSection = scopeRef.current?.querySelector<HTMLElement>(
          '[data-motion="experience"]',
        );
        if (rail && expSection) {
          gsap.fromTo(
            rail,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: expSection,
                start: "top 72%",
                end: "bottom 72%",
                scrub: 0.5,
              },
            },
          );
        }

        // 4. Editorial Row Staggers (trigger early at 92%, start at readable 0.35)
        const revealRows = gsap.utils.toArray<HTMLElement>(
          '[data-motion="reveal-row"]',
        );
        for (const row of revealRows) {
          gsap.fromTo(
            row,
            { y: 22, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: row,
                start: "top 92%",
                once: true,
              },
            },
          );
        }
      });

      // Desktop fine-pointer subtle magnetic CTA micro-interactions
      mm.add(
        "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const magnetics = gsap.utils.toArray<HTMLElement>(
            '[data-motion="magnetic"]',
          );
          const cleanups: Array<() => void> = [];

          for (const el of magnetics) {
            const xTo = gsap.quickTo(el, "x", {
              duration: 0.35,
              ease: "power3.out",
            });
            const yTo = gsap.quickTo(el, "y", {
              duration: 0.35,
              ease: "power3.out",
            });

            const onMove = (event: MouseEvent) => {
              const rect = el.getBoundingClientRect();
              const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.16;
              const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.22;
              xTo(Math.max(-10, Math.min(10, dx)));
              yTo(Math.max(-8, Math.min(8, dy)));
            };

            const onLeave = () => {
              xTo(0);
              yTo(0);
            };

            el.addEventListener("mousemove", onMove);
            el.addEventListener("mouseleave", onLeave);
            cleanups.push(() => {
              el.removeEventListener("mousemove", onMove);
              el.removeEventListener("mouseleave", onLeave);
            });
          }

          return () => {
            for (const fn of cleanups) fn();
          };
        },
      );

      return () => mm.revert();
    },
    { scope: scopeRef, dependencies: [pathname], revertOnUpdate: true },
  );

  return <div ref={scopeRef}>{children}</div>;
}
