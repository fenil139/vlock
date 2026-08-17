"use client";

import { useMemo, useState } from "react";
import { ProjectCard } from "@/components/ProjectCard";
import { Stagger, StaggerItem } from "@/components/Motion";
import { EmptyState } from "@/components/ui/Feedback";

type Row = {
  id: string;
  slug: string;
  title: string;
  location?: string | null;
  year?: number | null;
  heroImage?: string | null;
  coverImage?: string | null;
  description?: string | null;
  categoryName?: string | null;
  categorySlug?: string | null;
};

export function ProjectsGrid({ projects, categories }: { projects: Row[]; categories: Array<{ id: string; name: string; slug: string }> }) {
  const [active, setActive] = useState("all");

  const visible = useMemo(
    () => (active === "all" ? projects : projects.filter((p) => p.categorySlug === active)),
    [projects, active]
  );

  return (
    <>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by category">
        <button
          role="tab"
          aria-selected={active === "all"}
          onClick={() => setActive("all")}
          className={
            active === "all"
              ? "rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-background"
              : "rounded-full border border-line px-4 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent"
          }
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={active === c.slug}
            onClick={() => setActive(c.slug)}
            className={
              active === c.slug
                ? "rounded-full bg-ink px-4 py-1.5 text-xs font-medium text-background"
                : "rounded-full border border-line px-4 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent"
            }
          >
            {c.name}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No projects have been published yet."
          description="Our studio is currently preparing new work. Please check back soon."
        />
      ) : (
        <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <StaggerItem key={p.id}>
              <ProjectCard project={p} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </>
  );
}
