"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const SESSION_KEY = "nicholas_obsidian_curtain_seen";

export function CurtainIntro({ brandMonogram }: { brandMonogram: string }) {
  const [visible, setVisible] = useState(false);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === "1";

    if (prefersReduced || alreadySeen) {
      return;
    }

    window.sessionStorage.setItem(SESSION_KEY, "1");
    setVisible(true);
  }, []);

  useEffect(() => {
    if (!visible || !overlayRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setVisible(false),
      });

      if (labelRef.current) {
        tl.fromTo(
          labelRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" },
          0,
        );
      }

      if (barRef.current) {
        tl.fromTo(
          barRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.42, ease: "power3.inOut" },
          0.08,
        );
      }

      tl.to(
        overlayRef.current,
        {
          yPercent: -100,
          duration: 0.45,
          ease: "power4.inOut",
        },
        0.48,
      );
    }, overlayRef);

    // Deterministic safety guard: never exceed 1.0s under any condition
    const failSafe = window.setTimeout(() => setVisible(false), 1000);

    return () => {
      window.clearTimeout(failSafe);
      ctx.revert();
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050506] px-6"
    >
      <div ref={labelRef} className="space-y-4 text-center">
        <p className="font-display text-2xl font-medium tracking-[0.22em] text-alabaster sm:text-3xl">
          {brandMonogram}
        </p>
        <div className="mx-auto h-px w-40 overflow-hidden bg-white/15">
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-champagne"
          />
        </div>
      </div>
    </div>
  );
}

