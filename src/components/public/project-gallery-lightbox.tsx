"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export interface LightboxImage {
  url: string;
  path: string;
  caption?: string;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

export function ProjectGalleryLightbox({
  images,
  projectTitle,
}: {
  images: LightboxImage[];
  projectTitle: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);

  const isOpen = activeIndex !== null;
  const current = activeIndex !== null ? images[activeIndex] : null;

  const openAt = (idx: number) => {
    setActiveIndex(idx);
    setZoom(1);
  };

  const close = useCallback(() => {
    setActiveIndex(null);
    setZoom(1);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + images.length) % images.length,
    );
    setZoom(1);
  }, [images.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % images.length,
    );
    setZoom(1);
  }, [images.length]);

  const zoomIn = useCallback(() => {
    setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(1);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft" && images.length > 1) showPrev();
      else if (e.key === "ArrowRight" && images.length > 1) showNext();
      else if (e.key === "+" || e.key === "=") zoomIn();
      else if (e.key === "-" || e.key === "_") zoomOut();
      else if (e.key === "0") resetZoom();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, images.length, close, showPrev, showNext, zoomIn, zoomOut, resetZoom]);

  return (
    <>
      {/* Interactive Gallery Grid */}
      <div className="grid gap-6 sm:grid-cols-2">
        {images.map((item, idx) => (
          <figure
            key={item.path}
            className="group overflow-hidden border border-white/10 bg-[#0D0D10] p-2 transition-colors duration-300 hover:border-champagne/45"
          >
            <button
              type="button"
              onClick={() => openAt(idx)}
              aria-label={`Inspect ${item.caption || `${projectTitle} screenshot ${idx + 1}`}`}
              className="relative block w-full cursor-zoom-in overflow-hidden bg-[#08080A] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.caption || `${projectTitle} screenshot ${idx + 1}`}
                className="aspect-video w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 border border-white/15 bg-[#080808]/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-alabaster opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                <Expand className="h-3 w-3 text-champagne" />
                Inspect
              </span>
            </button>

            {item.caption && (
              <figcaption className="px-2 pt-2.5 font-mono text-[11px] text-stone-muted">
                {item.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {/* Fullscreen Zoomable Lightbox Modal */}
      {isOpen && current && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.caption || `${projectTitle} gallery preview`}
          onClick={close}
          className="fixed inset-0 z-[100] flex flex-col bg-[#050506]/95 backdrop-blur-md"
        >
          {/* Top Control Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.09] bg-[#08080A]/90 px-4 py-3 sm:px-6"
          >
            <div className="flex items-center gap-3">
              <span className="editorial-tag text-champagne">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(images.length).padStart(2, "0")}
              </span>
              {current.caption && (
                <span className="hidden text-xs text-stone-muted sm:inline">
                  — {current.caption}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={zoomOut}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                title="Zoom out (-)"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/15 text-alabaster transition-colors hover:border-champagne/60 hover:text-champagne disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ZoomOut className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={resetZoom}
                aria-label="Reset zoom"
                title="Reset zoom (0)"
                className="inline-flex h-8 min-w-[58px] cursor-pointer items-center justify-center border border-white/15 px-2 font-mono text-[11px] tracking-[0.12em] text-alabaster transition-colors hover:border-champagne/60 hover:text-champagne"
              >
                {Math.round(zoom * 100)}%
              </button>

              <button
                type="button"
                onClick={zoomIn}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                title="Zoom in (+)"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/15 text-alabaster transition-colors hover:border-champagne/60 hover:text-champagne disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ZoomIn className="h-4 w-4" />
              </button>

              {zoom !== 1 && (
                <button
                  type="button"
                  onClick={resetZoom}
                  aria-label="Fit to screen"
                  title="Fit to screen (0)"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/15 text-stone-muted transition-colors hover:border-champagne/60 hover:text-champagne"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}

              <span className="mx-1.5 h-5 w-px bg-white/10" aria-hidden="true" />

              <button
                type="button"
                onClick={close}
                aria-label="Close gallery preview"
                title="Close (Esc)"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/15 text-alabaster transition-colors hover:border-champagne hover:bg-champagne hover:text-obsidian"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Zoomable Stage */}
          <div className="relative flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8">
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                aria-label="Previous image"
                className="fixed left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/15 bg-[#08080A]/85 text-alabaster backdrop-blur-sm transition-colors hover:border-champagne hover:text-champagne sm:left-6"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div
              onClick={(e) => {
                e.stopPropagation();
                setZoom((z) => (z === 1 ? 1.5 : 1));
              }}
              className="flex items-center justify-center transition-transform duration-300 ease-out"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: "center center",
                cursor: zoom > 1 ? "zoom-out" : "zoom-in",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={current.url}
                alt={current.caption || `${projectTitle} screenshot ${activeIndex + 1}`}
                className="max-h-[78vh] max-w-[90vw] border border-white/15 bg-[#0B0B0E] object-contain shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
              />
            </div>

            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label="Next image"
                className="fixed right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/15 bg-[#08080A]/85 text-alabaster backdrop-blur-sm transition-colors hover:border-champagne hover:text-champagne sm:right-6"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Mobile Caption + Keyboard Hint Strip */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#08080A]/90 px-4 py-2.5 text-center sm:px-6"
          >
            <p className="font-mono text-[11px] text-alabaster">
              {current.caption || `${projectTitle} — Preview ${activeIndex + 1}`}
            </p>
            <p className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-stone-muted sm:block">
              Click image to toggle zoom · +/- Zoom · ←/→ Navigate · Esc Close
            </p>
          </div>
        </div>
      )}
    </>
  );
}
