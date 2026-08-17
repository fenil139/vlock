"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SectionHeading, Stagger, StaggerItem } from "@/components/Motion";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { Skeleton } from "@/components/ui/Feedback";

type Service = {
  id: string;
  title: string;
  slug: string;
  shortDescription?: string | null;
  heroImage?: string | null;
};

export function ServicesSection() {
  const [services, setServices] = useState<Service[] | null>(null);

  useEffect(() => {
    fetch("/api/services")
      .then((r) => r.json())
      .then((d) => setServices((d.services ?? []).slice(0, 3)))
      .catch(() => setServices([]));
  }, []);

  return (
    <section className="bg-surface-muted">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Capabilities & Disciplines"
            title="Architectural & Interior Services"
            description="We reject formulaic template design. Every service is a white-glove architectural engagement tailored to the unique demands of private estates, luxury commercial headquarters and flagship hospitality sanctuaries."
          />
          <Link
            href="/services"
            className="group mb-1 inline-flex shrink-0 items-center gap-2 text-sm font-medium text-accent transition-colors hover:text-ink"
          >
            All Services <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>

        {!services && (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <Skeleton className="aspect-[16/10] w-full" />
                <div className="space-y-2 p-5">
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {services && services.length === 0 && (
          <p className="mt-12 text-sm text-ink-muted">Our services are being updated — please check back shortly.</p>
        )}

        {services && services.length > 0 && (
          <Stagger className="mt-12 grid gap-6 md:grid-cols-3">
            {services.map((s, i) => (
              <StaggerItem key={s.id}>
                <Link
                  href={`/services/${s.slug}`}
                  className="group block overflow-hidden rounded-sm border border-line-soft bg-surface shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-card"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <div className="transition-transform duration-700 group-hover:scale-[1.04]">
                      <ImageWithFallback src={s.heroImage} alt={s.title} className="h-full w-full" />
                    </div>
                    <span className="absolute left-4 top-4 text-xs font-semibold tracking-[0.25em] text-background/90">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="p-6">
                    <h3 className="serif-display text-2xl text-ink transition-colors group-hover:text-accent">{s.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">{s.shortDescription}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                      View Service <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
