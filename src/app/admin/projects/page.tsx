"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Eye, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { formatDate } from "@/lib/utils";

type Row = {
  id: string;
  title: string;
  slug: string;
  status: string;
  progress: number;
  featured: boolean;
  location?: string | null;
  year?: number | null;
  heroImage?: string | null;
  createdAt?: string | Date | null;
  categoryName?: string | null;
  clientName?: string | null;
};

export default function AdminProjectsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [featured, setFeatured] = useState("");
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const pageSize = 12;

  const load = useCallback(async () => {
    const sp = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (q) sp.set("q", q);
    if (status) sp.set("status", status);
    if (featured) sp.set("featured", featured);
    const res = await fetch(`/api/admin/projects?${sp}`, { cache: "no-store" });
    const data = await res.json();
    setRows(data.projects ?? []);
    setTotal(data.total ?? 0);
  }, [page, q, status, featured]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFeatured = async (row: Row) => {
    const res = await fetch(`/api/admin/projects/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !row.featured }),
    });
    if (res.ok) {
      toast("success", row.featured ? "Removed from featured projects." : "Marked as featured.");
      load();
    } else {
      toast("error", "Could not update featured status.");
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const res = await fetch(`/api/admin/projects/${deleting.id}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) {
      toast("success", "Project deleted.");
      setDeleting(null);
      load();
    } else {
      toast("error", "Could not delete project.");
    }
  };

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Portfolio</p>
          <h1 className="serif-display text-4xl text-ink">Projects</h1>
          <p className="mt-2 text-sm text-ink-muted">{total} projects in the catalogue.</p>
        </div>
        <Link href="/admin/projects/new">
          <Button>
            <Plus className="h-4 w-4" aria-hidden /> New Project
          </Button>
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search title or location…"
            className="w-64 pl-9"
            aria-label="Search projects"
          />
        </div>
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-44" aria-label="Filter by status">
          <option value="">All statuses</option>
          {["CONCEPT", "DESIGN", "APPROVED", "CONSTRUCTION", "FINISHING", "HANDED_OVER"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <Select value={featured} onChange={(e) => { setFeatured(e.target.value); setPage(1); }} className="w-44" aria-label="Filter by featured">
          <option value="">Featured: All</option>
          <option value="true">Featured only</option>
          <option value="false">Not featured</option>
        </Select>
      </div>

      {!rows && (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      )}

      {rows && rows.length === 0 && (
        <div className="mt-6">
          <EmptyState
            title="No projects found"
            description="Try adjusting your search, or create a new project."
            action={
              <Link href="/admin/projects/new">
                <Button size="sm"><Plus className="h-4 w-4" aria-hidden /> New Project</Button>
              </Link>
            }
          />
        </div>
      )}

      {rows && rows.length > 0 && (
        <div className="card mt-6 overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3 font-semibold">Project</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Progress</th>
                  <th className="px-5 py-3 font-semibold">Client</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-surface-muted/50">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{r.title}</p>
                      <p className="text-xs text-ink-faint">/{r.slug}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{r.categoryName ?? "—"}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={r.status} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-deep">
                          <div className="h-full rounded-full bg-accent" style={{ width: `${r.progress}%` }} />
                        </div>
                        <span className="text-xs text-ink-muted">{r.progress}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{r.clientName ?? "—"}</td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">{formatDate(r.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/projects/${r.slug}`} target="_blank" title="View on site">
                          <Button variant="ghost" size="sm" aria-label="View project"><Eye className="h-4 w-4" /></Button>
                        </Link>
                        <Link href={`/admin/projects/${r.id}/edit`} title="Edit">
                          <Button variant="ghost" size="sm" aria-label="Edit project"><Pencil className="h-4 w-4" /></Button>
                        </Link>
                        <Button variant="ghost" size="sm" onClick={() => toggleFeatured(r)} aria-label={r.featured ? "Unfeature project" : "Feature project"} title={r.featured ? "Remove from featured" : "Add to featured"}>
                          <Star className={`h-4 w-4 ${r.featured ? "fill-accent text-accent" : "text-ink-faint"}`} />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(r)} aria-label="Delete project">
                          <Trash2 className="h-4 w-4 text-danger" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-line px-5 py-3 text-xs text-ink-faint">
            <span>Showing {rows.length} of {total}</span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                <ArrowUpDown className="h-3.5 w-3.5 rotate-180" aria-hidden /> Prev
              </Button>
              <span>Page {page}</span>
              <Button variant="outline" size="sm" disabled={page * pageSize >= total} onClick={() => setPage((p) => p + 1)}>
                Next <ArrowUpDown className="h-3.5 w-3.5" aria-hidden />
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={busy}
        title="Delete project"
        message={`Are you sure you want to delete "${deleting?.title}"? This removes its gallery, milestones and references. This action cannot be undone.`}
      />
    </div>
  );
}
