"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { MilestoneTimeline, type Milestone } from "@/components/dashboard/MilestoneTimeline";
import { StatusBadge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Feedback";
import { ImageWithFallback } from "@/components/ImageWithFallback";

type ProjectDetail = {
  project: {
    id: string;
    title: string;
    location?: string | null;
    year?: number | null;
    area?: string | null;
    status: string;
    progress: number;
    description?: string | null;
    concept?: string | null;
    heroImage?: string | null;
    timelineText?: string | null;
  };
  milestones: Milestone[];
  images: Array<{ id: string; url: string; caption?: string | null }>;
};

export default function ClientProjectTimelinePage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<ProjectDetail | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/client/projects/${params.id}`, { cache: "no-store" });
      if (!res.ok) throw new Error("not found");
      setData(await res.json());
    } catch {
      setError("This project could not be found or you do not have access to it.");
    }
  }, [params.id]);

  useEffect(() => { load(); }, [load]);

  if (error) {
    return (
      <div className="p-5 sm:p-8">
        <p role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p>
        <Link href="/dashboard/projects" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to My Projects
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6 p-5 sm:p-8">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const { project } = data;

  return (
    <div className="p-5 sm:p-8">
      <Link href="/dashboard/projects" className="mb-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted hover:text-accent">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> My Projects
      </Link>

      <div className="card overflow-hidden rounded-lg">
        <div className="relative aspect-[16/6] min-h-[220px] w-full">
          <ImageWithFallback src={project.heroImage} alt={project.title} className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <p className="mb-2 inline-flex"><StatusBadge status={project.status} /></p>
            <h1 className="serif-display text-4xl text-background sm:text-5xl">{project.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-background/80">
              {project.location && (
                <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden /> {project.location}</span>
              )}
              {project.year && <span>{project.year}</span>}
              {project.area && <span>{project.area}</span>}
              {project.timelineText && <span>{project.timelineText}</span>}
            </div>
          </div>
        </div>
      </div>

      {project.description && (
        <div className="card mt-6 rounded-lg p-6">
          <h2 className="eyebrow mb-3">Project Overview</h2>
          <p className="leading-relaxed text-ink-muted">{project.description}</p>
        </div>
      )}

      <div className="card mt-6 rounded-lg p-6 sm:p-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow mb-2">Commission Milestones</p>
            <h2 className="serif-display text-3xl text-ink">Full Project Timeline</h2>
          </div>
          <p className="text-sm text-ink-faint">{data.milestones.length} phases · live status</p>
        </div>
        <MilestoneTimeline milestones={data.milestones} />
      </div>
    </div>
  );
}
