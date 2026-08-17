"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, ArrowDown, ExternalLink, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";

type Featured = { id: string; title: string; slug: string; location?: string | null; year?: number | null; heroImage?: string | null; featuredOrder?: number | null; categoryName?: string | null };
type Available = { id: string; title: string; slug: string; featured: boolean };

/**
 * Featured Projects management: add / remove / reorder. Ordering is persisted
 * (featuredOrder) and the homepage retrieves projects dynamically.
 */
export default function AdminFeaturedProjectsPage() {
  const { toast } = useToast();
  const [featured, setFeatured] = useState<Featured[] | null>(null);
  const [available, setAvailable] = useState<Available[]>([]);
  const [deleting, setDeleting] = useState<Featured | null>(null);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  const load = useCallback(async () => {
    const [fRes, aRes] = await Promise.all([
      fetch("/api/admin/featured-projects", { cache: "no-store" }),
      fetch("/api/admin/projects?pageSize=100&featured=false", { cache: "no-store" }),
    ]);
    const f = await fRes.json();
    const a = await aRes.json();
    setFeatured((f.projects ?? []).sort((x: Featured, y: Featured) => (x.featuredOrder ?? 0) - (y.featuredOrder ?? 0)));
    setAvailable((a.projects ?? []).filter((p: Available) => !p.featured));
    setDirty(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const move = (index: number, dir: -1 | 1) => {
    if (!featured) return;
    const next = [...featured];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    setFeatured(next);
    setDirty(true);
  };

  const removeFromFeatured = (item: Featured) => {
    setFeatured((f) => f?.filter((x) => x.id !== item.id) ?? []);
    setDirty(true);
    setDeleting(null);
    toast("info", "Removed from featured. Save to persist.");
  };

  const addToFeatured = async (id: string) => {
    const res = await fetch(`/api/admin/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: true }),
    });
    if (res.ok) {
      toast("success", "Added to featured. Reorder and save to persist position.");
      load();
    } else {
      toast("error", "Could not add project.");
    }
  };

  const save = async () => {
    if (!featured) return;
    setBusy(true);
    const res = await fetch("/api/admin/featured-projects", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: featured.map((f) => f.id) }),
    });
    setBusy(false);
    if (res.ok) {
      toast("success", "Featured project order saved.");
      load();
    } else {
      toast("error", "Could not save order.");
    }
  };

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Homepage Curation</p>
          <h1 className="serif-display text-4xl text-ink">Featured Projects</h1>
          <p className="mt-2 max-w-xl text-sm text-ink-muted">
            The homepage retrieves these dynamically. Reorder with the arrows, then save. Changes are
            immediately reflected on the public site.
          </p>
        </div>
        <Button onClick={save} loading={busy} disabled={!dirty}>
          <Save className="h-4 w-4" aria-hidden /> Save Order
        </Button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <h2 className="eyebrow mb-4">Current Featured ({featured?.length ?? 0})</h2>
          {!featured && <Skeleton className="h-40 w-full" />}
          {featured && featured.length === 0 && (
            <EmptyState
              title="No featured projects yet"
              description="Add projects from the list on the right to feature them on the homepage."
            />
          )}
          {featured && featured.length > 0 && (
            <ul className="space-y-3">
              {featured.map((f, i) => (
                <li key={f.id} className="card flex items-center gap-4 rounded-lg p-4">
                  <span className="serif-display w-8 text-2xl text-accent">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{f.title}</p>
                    <p className="truncate text-xs text-ink-faint">
                      /{f.slug} · {f.categoryName ?? "Uncategorised"} {f.location ? `· ${f.location}` : ""}
                    </p>
                  </div>
                  <Link href={`/projects/${f.slug}`} target="_blank" title="Preview">
                    <Button variant="ghost" size="sm" aria-label="Preview project"><ExternalLink className="h-4 w-4" /></Button>
                  </Link>
                  <div className="flex flex-col gap-1">
                    <Button variant="ghost" size="sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => move(i, 1)} disabled={i === featured.length - 1} aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></Button>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setDeleting(f)} aria-label="Remove from featured">
                    <Trash2 className="h-4 w-4 text-danger" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-2">
          <h2 className="eyebrow mb-4">Add Projects</h2>
          <div className="card max-h-[70vh] overflow-y-auto rounded-lg p-2">
            {available.length === 0 && (
              <p className="p-4 text-sm text-ink-faint">No additional projects available.</p>
            )}
            {available.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 rounded-sm px-3 py-2.5 transition-colors hover:bg-surface-muted">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{p.title}</p>
                  <p className="truncate text-xs text-ink-faint">/{p.slug}</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => addToFeatured(p.id)} aria-label={`Feature ${p.title}`}>
                  <Plus className="h-3.5 w-3.5" aria-hidden /> Feature
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && removeFromFeatured(deleting)}
        title="Remove from featured"
        message={`Remove "${deleting?.title}" from the homepage featured section? The project itself will not be deleted.`}
        confirmLabel="Remove"
      />
    </div>
  );
}
