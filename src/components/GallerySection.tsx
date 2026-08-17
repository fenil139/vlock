"use client";

import { useMemo, useState } from "react";
import { Lightbox } from "@/components/Lightbox";
import { ImageWithFallback } from "@/components/ImageWithFallback";

type GImage = { id: string; url: string; alt?: string | null; caption?: string | null };

export function GallerySection({ images }: { images: GImage[] }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const ordered = useMemo(() => [...images].sort((a, b) => (a.id < b.id ? -1 : 1)), [images]);

  if (ordered.length === 0) {
    return (
      <p className="rounded-sm border border-dashed border-line bg-surface-muted/60 px-6 py-12 text-center text-sm text-ink-muted">
        Project imagery is being prepared.
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {ordered.map((img, i) => (
          <button
            key={img.id}
            onClick={() => setLightboxIndex(i)}
            className={`group relative block w-full overflow-hidden rounded-sm border border-line-soft bg-surface-muted text-left ${
              i === 0 ? "col-span-2 row-span-2 aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[420px]" : "aspect-[4/3]"
            }`}
            aria-label={`Open image: ${img.caption ?? img.alt ?? `Image ${i + 1}`}`}
          >
            <div className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]">
              <ImageWithFallback src={img.url} alt={img.alt ?? `Project image ${i + 1}`} className="h-full w-full" />
            </div>
            {img.caption && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent px-4 pb-3 pt-10 text-xs text-background opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                {img.caption}
              </span>
            )}
          </button>
        ))}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          images={ordered.map((i) => ({ url: i.url, alt: i.alt ?? undefined, caption: i.caption ?? undefined }))}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndex={setLightboxIndex}
        />
      )}
    </>
  );
}
