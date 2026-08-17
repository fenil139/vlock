"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { Skeleton } from "@/components/ui/Feedback";

const EMPTY = {
  title: "",
  slug: "",
  categoryId: "",
  clientId: "",
  location: "",
  year: "",
  area: "",
  timelineText: "",
  status: "CONCEPT",
  progress: 0,
  published: true,
  featured: false,
  budget: "",
  scope: "",
  description: "",
  concept: "",
  heroImage: "",
  coverImage: "",
  floorPlanImage: "",
  videoUrl: "",
  seoTitle: "",
  seoDescription: "",
};

export default function NewProjectPage() {
  const [refs, setRefs] = useState<{ categories: Array<{ id: string; name: string }>; clients: Array<{ id: string; name: string }> } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/projects?pageSize=5").then((r) => r.json()),
      fetch("/api/admin/clients").then((r) => r.json()),
    ])
      .then(([p, c]) => setRefs({ categories: p.categories ?? [], clients: c.clients ?? [] }))
      .catch(() => setRefs({ categories: [], clients: [] }));
  }, []);

  return (
    <div className="p-5 sm:p-8">
      <Link href="/admin/projects" className="mb-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted hover:text-accent">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Projects
      </Link>
      <p className="eyebrow mb-2">Portfolio</p>
      <h1 className="serif-display text-4xl text-ink">New Project</h1>
      <p className="mt-2 text-sm text-ink-muted">Create a new project in the catalogue.</p>

      <div className="mt-8">
        {!refs ? (
          <Skeleton className="h-96 w-full" />
        ) : (
          <ProjectForm initial={EMPTY} categories={refs.categories} clients={refs.clients} />
        )}
      </div>
    </div>
  );
}
