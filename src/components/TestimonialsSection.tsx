"use client";

import { useEffect, useState } from "react";
import { SectionHeading, Stagger, StaggerItem } from "@/components/Motion";
import { RatingStars } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Feedback";

type Testimonial = {
  id: string;
  clientName: string;
  role?: string | null;
  company?: string | null;
  text: string;
  rating: number;
  projectName?: string | null;
};

export function TestimonialsSection() {
  const [reviews, setReviews] = useState<Testimonial[] | null>(null);

  useEffect(() => {
    fetch("/api/testimonials?featured=true")
      .then((r) => r.json())
      .then((d) => setReviews(d.testimonials ?? []))
      .catch(() => setReviews([]));
  }, []);

  return (
    <section className="bg-surface-muted">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <SectionHeading
          eyebrow="Client Voices"
          title="What Our Clients Say"
          align="center"
        />

        {!reviews && (
          <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="card p-8">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="mt-4 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-5/6" />
                <Skeleton className="mt-6 h-3 w-40" />
              </div>
            ))}
          </div>
        )}

        {reviews && reviews.length > 0 && (
          <Stagger className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
            {reviews.map((r) => (
              <StaggerItem key={r.id}>
                <figure className="card flex h-full flex-col p-8">
                  <RatingStars rating={r.rating} />
                  <blockquote className="mt-5 flex-1">
                    <p className="serif-display text-xl leading-relaxed text-ink">&ldquo;{r.text}&rdquo;</p>
                  </blockquote>
                  <figcaption className="mt-7 border-t border-line-soft pt-5">
                    <p className="text-sm font-semibold text-ink">{r.clientName}</p>
                    <p className="text-xs text-ink-faint">
                      {r.role}{r.role && r.company ? " · " : ""}{r.company}
                      {r.projectName && <span className="mt-0.5 block text-accent">{r.projectName}</span>}
                    </p>
                  </figcaption>
                </figure>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
