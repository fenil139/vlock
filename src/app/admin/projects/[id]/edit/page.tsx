"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { Skeleton } from "@/components/ui/Feedback";

type ProjectJson = {
  id: string;
  title: string;
  slug: string;
  categoryId?: string | null;
  clientId?: string | null;
  location?: string | null;
  year?: number | null;
  area?: string | null;
  timelineText?: string | null;
  status?: string;
  progress?: number;
  published?: boolean;
  featured?: boolean;
  budget?: number | null;
  scope?: string | null;
  description?: string | null;
  concept?: string | null;
  heroImage?: string | null;
  coverImage?: string | null;
  floorPlanImage?: string | null;
  videoUrl?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
};

export default function EditProjectPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<{
    categories: Array<{ id: string; name: string }>;
    clients: Array<{ id: string; name: string }>;
    project: ProjectJson;
    images: Array<{ id: string; url: string; alt?: string; caption?: string; sortOrder?: number; isBefore?: boolean; isAfter?: boolean }>;
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params.id) return;
    Promise.all([
      fetch(`/api/admin/projects/${params.id}`, { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/admin/projects?pageSize=5").then((r) => r.json()),
      fetch("/api/admin/clients").then((r) => r.json()),
    ])
      .then(([p, list, c]) => {
        if (!p.project) throw new Error("Project not found");
        setData({
          project: p.project,
          images: p.images ?? [],
          categories: list.categories ?? [],
          clients: c.clients ?? [],
        });
      })
      .catch(() => setError("Could not load project."));
  }, [params.id]);

  return (
    <div className="p-5 sm:p-8">
      <Link href="/admin/projects" className="mb-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted hover:text-accent">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Projects
      </Link>
      <p className="eyebrow mb-2">Portfolio</p>
      <h1 className="serif-display text-4xl text-ink">Edit Project</h1>

      <div className="mt-8">
        {error && (
          <p role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p>
        )}
        {!data && !error && <Skeleton className="h-96 w-full" />}
        {data && (
          <ProjectForm
            initial={{
              title: data.project.title ?? "",
              slug: data.project.slug ?? "",
              categoryId: data.project.categoryId ?? "",
              clientId: data.project.clientId ?? "",
              location: data.project.location ?? "",
              year: data.project.year ? String(data.project.year) : "",
              area: data.project.area ?? "",
              timelineText: data.project.timelineText ?? "",
              status: data.project.status ?? "CONCEPT",
              progress: data.project.progress ?? 0,
              published: data.project.published ?? true,
              featured: data.project.featured ?? false,
              budget: data.project.budget ? String(data.project.budget) : "",
              scope: data.project.scope ?? "",
              description: data.project.description ?? "",
              concept: data.project.concept ?? "",
              heroImage: data.project.heroImage ?? "",
              coverImage: data.project.coverImage ?? "",
              floorPlanImage: data.project.floorPlanImage ?? "",
              videoUrl: data.project.videoUrl ?? "",
              seoTitle: data.project.seoTitle ?? "",
              seoDescription: data.project.seoDescription ?? "",
            }}
            categories={data.categories}
            clients={data.clients}
            existingGallery={data.images}
          />
        )}
      </div>
    </div>
  );
}
