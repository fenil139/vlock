"use client";

import { useEffect, useState } from "react";
import { SectionHeading, Stagger, StaggerItem } from "@/components/Motion";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { Skeleton } from "@/components/ui/Feedback";

type Material = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  finish?: string | null;
  color?: string | null;
  texture?: string | null;
};

export function MaterialsSection() {
  const [materials, setMaterials] = useState<Material[] | null>(null);

  useEffect(() => {
    fetch("/api/materials?featured=true")
      .then((r) => r.json())
      .then((d) => setMaterials((d.materials ?? []).slice(0, 5)))
      .catch(() => setMaterials([]));
  }, []);

  return (
    <section className="bg-background">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <SectionHeading
          eyebrow="Tactile Lab"
          title="Materials & Palette Sourcing"
          description="A curated library of rare stones, timbers, metals and textiles — sourced directly from quarries and ateliers, with full provenance."
        />

        {!materials && (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[3/4] w-full" />
            ))}
          </div>
        )}

        {materials && materials.length > 0 && (
          <Stagger className="mt-12 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-5">
            {materials.map((m) => (
              <StaggerItem key={m.id}>
                <div className="group overflow-hidden rounded-sm border border-line-soft bg-surface shadow-soft">
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <div className="transition-transform duration-700 group-hover:scale-[1.06]">
                      <ImageWithFallback src={m.image} alt={m.name} className="h-full w-full" />
                    </div>
                    <div className="absolute inset-0 flex translate-y-2 flex-col justify-end bg-gradient-to-t from-ink/70 via-ink/20 to-transparent p-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      <p className="text-[11px] text-background/70">FINISH · {m.finish ?? "—"}</p>
                      <p className="text-[11px] text-background/70">TEXTURE · {m.texture ?? "—"}</p>
                      <p className="mt-1 text-[11px] text-background/80">{m.color ?? ""}</p>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="eyebrow mb-1.5 !text-[9px]">Material</p>
                    <h3 className="serif-display text-lg leading-tight text-ink">{m.name}</h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">{m.description}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
