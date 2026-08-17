"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProjectCard } from "@/components/ProjectCard";
import { Stagger, StaggerItem } from "@/components/Motion";
import { Skeleton } from "@/components/ui/Feedback";

type FeaturedProject = {
  id: string;
  slug: string;
  title: string;
  location?: string | null;
  year?: number | null;
  categoryName?: string | null;
  heroImage?: string | null;
  description?: string | null;
};

export function FeaturedProjects() {
  const [projects, setProjects] = useState<FeaturedProject[] | null>(null);
  const [active, setActive] = useState<string>("all");

  useEffect(() => {
    fetch("/api/projects?featured=true")
      .then((r) => r.json())
      .then((d) => setProjects(d.projects ?? []))
      .catch(() => setProjects([]));
  }, []);

  const categories = useCallback(() => {
    if (!projects) return ["all"];
    const set = new Set<string>(["all"]);
    projects.forEach((p) => p.categoryName && set.add(p.categoryName));
    return Array.from(set);
  }, [projects]);

  const visible = projects?.filter((p) => active === "all" || p.categoryName === active) ?? [];

  return (
    <section className="bg-surface">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-4">Portfolio of Architecture</p>
            <h2 className="serif-display text-4xl text-ink sm:text-5xl">Featured Projects</h2>
          </div>
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2 text-sm font-medium text-accent transition-colors hover:text-ink"
          >
            View All Studio Projects
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter featured projects by category">
          {categories().map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={active === c}
              onClick={() => setActive(c)}
              className={
                active === c
                  ? "rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-background transition-colors"
                  : "rounded-full border border-line px-4 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent"
              }
            >
              {c === "all" ? "All" : c}
            </button>
          ))}
        </div>

        {!projects && (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <Skeleton className="aspect-[4/3] w-full" />
                <div className="space-y-2 p-5">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {projects && visible.length === 0 && (
          <div className="mt-12 rounded-sm border border-dashed border-line bg-surface-muted/60 px-6 py-16 text-center">
            <h3 className="serif-display text-2xl text-ink">Featured projects are currently being curated.</h3>
            <p className="mx-auto mt-3 max-w-md text-sm text-ink-muted">
              Our studio is preparing a new selection of work. In the meantime, explore the full portfolio.
            </p>
            <Link href="/projects" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-ink">
              Browse all projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {projects && visible.length > 0 && (
          <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((p) => (
              <StaggerItem key={p.id}>
                <ProjectCard project={p} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
