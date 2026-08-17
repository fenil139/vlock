"use client";

import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { cn } from "@/lib/utils";

type CardProject = {
  id: string;
  slug: string;
  title: string;
  location?: string | null;
  year?: number | null;
  categoryName?: string | null;
  heroImage?: string | null;
  coverImage?: string | null;
  description?: string | null;
};

export function ProjectCard({ project, className }: { project: CardProject; className?: string }) {
  if (!project?.slug) {
    return (
      <div className={cn("card overflow-hidden", className)}>
        <div className="flex h-64 items-center justify-center bg-surface-muted p-6 text-center">
          <p className="text-sm text-ink-muted">This project is being prepared for publication.</p>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={`/projects/${project.slug}`}
      className={cn(
        "group block overflow-hidden rounded-sm border border-line-soft bg-surface shadow-soft",
        "transition-all duration-500 hover:-translate-y-1 hover:shadow-card",
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <ImageWithFallback
          src={project.heroImage ?? project.coverImage}
          alt={project.title}
          className="h-full w-full"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
        {project.categoryName && (
          <span className="absolute left-4 top-4 rounded-full bg-background/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink backdrop-blur">
            {project.categoryName}
          </span>
        )}
        <span className="absolute bottom-4 right-4 inline-flex translate-y-2 items-center gap-2 rounded-full bg-background/85 px-3.5 py-1.5 text-xs font-semibold text-ink opacity-0 backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          View Project <ArrowRight className="h-3.5 w-3.5 text-accent" aria-hidden />
        </span>
      </div>
      <div className="p-5">
        <h3 className="serif-display text-xl text-ink transition-colors duration-300 group-hover:text-accent">
          {project.title}
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
          {project.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" aria-hidden />
              {project.location}
            </span>
          )}
          {project.year && <span>{project.year}</span>}
        </div>
      </div>
    </Link>
  );
}
