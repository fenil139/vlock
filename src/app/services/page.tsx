import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getDb } from "@/lib/db";
import { services } from "@/db/schema";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { Stagger, StaggerItem } from "@/components/Motion";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description: `Architecture, interior design, turnkey construction, 3D visualisation and material curation services by ${SITE.fullName}, Ahmedabad.`,
};

export default async function ServicesPage() {
  const db = await getDb();
  const rows = await db.select().from(services).where(eq(services.published, true)).orderBy(asc(services.sortOrder));

  return (
    <main className="pt-[72px]">
      <header className="border-b border-line bg-surface-muted">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="eyebrow mb-4">Capabilities & Disciplines</p>
          <h1 className="serif-display text-5xl text-ink sm:text-6xl">Services</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted">
            We reject formulaic template design. Every engagement is a white-glove architectural
            process — from first concept to final handover.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        {rows.length === 0 ? (
          <p className="rounded-sm border border-dashed border-line bg-surface-muted/60 px-6 py-16 text-center text-sm text-ink-muted">
            Our services are being updated — please check back shortly.
          </p>
        ) : (
          <Stagger className="grid gap-8 md:grid-cols-2">
            {rows.map((s, i) => (
              <StaggerItem key={s.id}>
                <Link
                  href={`/services/${s.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-sm border border-line-soft bg-surface shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-card md:flex-row"
                >
                  <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:w-2/5">
                    <div className="h-full w-full transition-transform duration-700 group-hover:scale-[1.05]">
                      <ImageWithFallback src={s.heroImage} alt={s.title} className="h-full w-full" />
                    </div>
                    <span className="absolute left-4 top-4 rounded-full bg-background/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink backdrop-blur">
                      {s.category ?? "Studio"}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-xs font-semibold tracking-[0.25em] text-accent">{String(i + 1).padStart(2, "0")}</p>
                    <h2 className="serif-display mt-2 text-2xl text-ink transition-colors group-hover:text-accent">{s.title}</h2>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-muted">{s.shortDescription}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                      View Service <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}

        <div className="mt-16 flex flex-col items-center justify-between gap-6 rounded-sm border border-line bg-surface-muted/60 px-6 py-10 text-center sm:flex-row sm:text-left">
          <div>
            <h3 className="serif-display text-2xl text-ink">Not sure where to begin?</h3>
            <p className="mt-2 text-sm text-ink-muted">Book a consultation and we will map the right engagement for your project.</p>
          </div>
          <Link
            href="/consultation"
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-sm bg-ink px-7 text-sm font-medium text-background transition-colors hover:bg-accent"
          >
            Book a Consultation <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </main>
  );
}
