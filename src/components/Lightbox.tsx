"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { ImageWithFallback } from "@/components/ImageWithFallback";

export type LightboxImage = { url: string; alt?: string; caption?: string };

export function Lightbox({
  images,
  index,
  onClose,
  onIndex,
}: {
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const image = images[index];

  const prev = useCallback(() => onIndex((index - 1 + images.length) % images.length), [index, images.length, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % images.length), [index, images.length, onIndex]);

  useEffect(() => {
    setLoaded(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [prev, next, onClose]);

  if (!image) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[140] flex flex-col bg-ink/95 backdrop-blur"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label="Project image gallery"
      >
        <div className="flex items-center justify-between px-5 py-4">
          <p className="text-sm text-background/80">
            {index + 1} <span className="text-background/40">/ {images.length}</span>
          </p>
          <button onClick={onClose} className="rounded p-2 text-background/80 transition hover:bg-white/10 hover:text-background" aria-label="Close gallery">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="relative flex flex-1 items-center justify-center px-4 pb-4 sm:px-16">
          <button
            onClick={prev}
            className="absolute left-3 z-10 rounded-full border border-white/15 p-2.5 text-background/80 transition hover:bg-white/10 sm:left-6"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <motion.div
            key={image.url}
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.33, 1, 0.68, 1] }}
            className="relative max-h-[78vh] w-full max-w-5xl"
          >
            {!loaded && <div className="absolute inset-0 animate-pulse bg-white/10" aria-hidden />}
            {/* eslint-disable-next-line @next/next/no-img-element -- dynamic lightbox images are intentionally unoptimized */}
            <img
              src={image.url}
              alt={image.alt ?? "Project image"}
              className="mx-auto max-h-[78vh] w-auto max-w-full rounded-sm object-contain shadow-lift"
              onLoad={() => setLoaded(true)}
            />
            {image.caption && (
              <p className="mt-4 text-center text-sm text-background/70">{image.caption}</p>
            )}
          </motion.div>

          <button
            onClick={next}
            className="absolute right-3 z-10 rounded-full border border-white/15 p-2.5 text-background/80 transition hover:bg-white/10 sm:right-6"
            aria-label="Next image"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
