"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { ProgressBar } from "@/components/dashboard/ProgressBar";
import { StatusBadge } from "@/components/ui/Badge";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { ImageWithFallback } from "@/components/ImageWithFallback";

type Project = {
  id: string;
  title: string;
  slug: string;
  location?: string | null;
  status: string;
  progress: number;
  description?: string | null;
  heroImage?: string | null;
  timelineText?: string | null;
  categoryName?: string | null;
};

export default function ClientProjectsPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/client/projects", { cache: "no-store" });
    const data = await res.json();
    setProjects(data.projects ?? []);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="p-5 sm:p-8">
      <p className="eyebrow mb-2">Client Portal</p>
      <h1 className="serif-display text-4xl text-ink">My Projects & Timeline</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Select a project to view its full milestone timeline.
      </p>

      {!projects && (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-64 w-full" />)}
        </div>
      )}

      {projects && projects.length === 0 && (
        <div className="mt-8">
          <EmptyState
            title="No projects assigned to you yet"
            description="Once your project is set up in the studio system, it will appear here with its full timeline."
          />
        </div>
      )}

      {projects && projects.length > 0 && (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {projects.map((p) => (
            <Link
              key={p.id}
              href={`/dashboard/projects/${p.id}`}
              className="group card overflow-hidden rounded-lg transition-all duration-500 hover:-translate-y-1 hover:shadow-card"
            >
              <div className="relative aspect-[16/9] overflow-hidden">
                <div className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]">
                  <ImageWithFallback src={p.heroImage} alt={p.title} className="h-full w-full" />
                </div>
                <span className="absolute left-4 top-4"><StatusBadge status={p.status} /></span>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="serif-display text-2xl text-ink transition-colors group-hover:text-accent">{p.title}</h2>
                    {p.location && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-ink-faint">
                        <MapPin className="h-3 w-3" aria-hidden /> {p.location}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-4">
                  <ProgressBar value={p.progress} label="Overall progress" />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-ink-faint">{p.timelineText ?? p.categoryName ?? "VLOCK STUDIO"}</span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
                    View Full Timeline <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
