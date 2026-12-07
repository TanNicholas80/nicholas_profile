"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type LocomotiveScroll from "locomotive-scroll";
import "locomotive-scroll/locomotive-scroll.css";

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollContextValue {
  scrollTo: (target: number | string | HTMLElement) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: (target) => {
    if (typeof window === "undefined") return;
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    } else if (typeof target === "string") {
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  },
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const locoRef = useRef<LocomotiveScroll | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    let cancelled = false;
    let instance: LocomotiveScroll | null = null;
    let tickerFn: (() => void) | null = null;

    const mountLocomotive = async () => {
      const { default: LocomotiveScrollCtor } = await import("locomotive-scroll");
      if (cancelled) return;

      gsap.ticker.lagSmoothing(0);

      instance = new LocomotiveScrollCtor({
        lenisOptions: {
          duration: 1.1,
          smoothWheel: true,
          wheelMultiplier: 0.95,
          touchMultiplier: 1.4,
        },
        autoStart: true,
        scrollCallback: () => {
          ScrollTrigger.update();
        },
        initCustomTicker: (render) => {
          tickerFn = render;
          gsap.ticker.add(render);
        },
        destroyCustomTicker: (render) => {
          gsap.ticker.remove(render);
          if (tickerFn === render) tickerFn = null;
        },
      });

      locoRef.current = instance;
      ScrollTrigger.refresh();
    };

    void mountLocomotive();

    return () => {
      cancelled = true;
      if (tickerFn) {
        gsap.ticker.remove(tickerFn);
        tickerFn = null;
      }
      if (instance) {
        instance.destroy();
        instance = null;
      }
      locoRef.current = null;
    };
  }, []);

  // Synchronize ScrollTrigger & scroll position across Next.js route changes
  useEffect(() => {
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (!hash) {
      if (locoRef.current) {
        locoRef.current.scrollTo(0, { immediate: true });
      } else if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    }

    const timer = window.setTimeout(() => {
      locoRef.current?.resize();
      ScrollTrigger.refresh();
    }, 120);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  const scrollTo = useCallback((target: number | string | HTMLElement) => {
    if (locoRef.current) {
      locoRef.current.scrollTo(target, { duration: 1.1 });
      return;
    }
    if (typeof window === "undefined") return;
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    } else if (typeof target === "string") {
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ scrollTo }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

