import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { materials } from "@/db/schema";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { Stagger, StaggerItem, SectionHeading } from "@/components/Motion";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Materials & Palette",
  description: `The tactile material library of ${SITE.fullName} — rare marble, stone, wood, metal, glass and fabric, sourced with provenance.`,
};

export default async function MaterialsPage() {
  const db = await getDb();
  const rows = await db.select().from(materials).orderBy(asc(materials.sortOrder));

  return (
    <main className="pt-[72px]">
      <header className="border-b border-line bg-surface-muted">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="eyebrow mb-4">Tactile Lab</p>
          <h1 className="serif-display text-5xl text-ink sm:text-6xl">Materials & Palette</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted">
            A curated library of rare stones, timbers, metals and textiles — sourced directly
            from quarries and ateliers, with full provenance.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        {rows.length === 0 ? (
          <p className="rounded-sm border border-dashed border-line bg-surface-muted/60 px-6 py-16 text-center text-sm text-ink-muted">
            The material library is being updated — please check back soon.
          </p>
        ) : (
          <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((m) => (
              <StaggerItem key={m.id}>
                <article className="group overflow-hidden rounded-sm border border-line-soft bg-surface shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-card">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <div className="h-full w-full transition-transform duration-700 group-hover:scale-[1.06]">
                      <ImageWithFallback src={m.image} alt={m.name} className="h-full w-full" />
                    </div>
                    <span className="absolute left-4 top-4 rounded-full bg-background/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink backdrop-blur">
                      {m.category}
                    </span>
                  </div>
                  <div className="p-6">
                    <p className="eyebrow !text-[10px]">Material</p>
                    <h2 className="serif-display mt-1.5 text-2xl text-ink">{m.name}</h2>
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">{m.description}</p>
                    <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line-soft pt-5 text-xs">
                      <div>
                        <dt className="uppercase tracking-wider text-ink-faint">Finish</dt>
                        <dd className="mt-0.5 font-medium text-ink">{m.finish ?? "—"}</dd>
                      </div>
                      <div>
                        <dt className="uppercase tracking-wider text-ink-faint">Colour</dt>
                        <dd className="mt-0.5 font-medium text-ink">{m.color ?? "—"}</dd>
                      </div>
                      <div>
                        <dt className="uppercase tracking-wider text-ink-faint">Texture</dt>
                        <dd className="mt-0.5 font-medium text-ink">{m.texture ?? "—"}</dd>
                      </div>
                      <div>
                        <dt className="uppercase tracking-wider text-ink-faint">Source</dt>
                        <dd className="mt-0.5 font-medium text-ink">{m.manufacturer ?? "—"}</dd>
                      </div>
                    </dl>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </main>
  );
}
