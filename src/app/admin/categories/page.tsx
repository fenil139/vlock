"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { slugify } from "@/lib/utils";

type Category = { id: string; name: string; slug: string; sortOrder: number };

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Category[] | null>(null);
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/categories", { cache: "no-store" });
    const data = await res.json();
    setRows(data.categories ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (name.trim().length < 2) return toast("error", "Please enter a category name.");
    setBusy(true);
    const payload = { name: name.trim(), slug: slug || slugify(name), sortOrder: editing?.sortOrder ?? rows?.length ?? 0 };
    const res = editing
      ? await fetch(`/api/admin/categories?id=${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setBusy(false);
    if (res.ok) {
      toast("success", editing ? "Category updated." : "Category created.");
      setEditing(null);
      setCreating(false);
      load();
    } else {
      toast("error", "Could not save category.");
    }
  };

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Taxonomy</p>
          <h1 className="serif-display text-4xl text-ink">Project Categories</h1>
          <p className="mt-2 text-sm text-ink-muted">Categories used across the public portfolio and admin filtering.</p>
        </div>
        <Button onClick={() => { setCreating(true); setName(""); setSlug(""); }}>
          <Plus className="h-4 w-4" aria-hidden /> New Category
        </Button>
      </div>

      {!rows && <div className="mt-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>}

      {rows && rows.length === 0 && (
        <div className="mt-6"><EmptyState title="No categories yet" description="Create your first project category." /></div>
      )}

      {rows && rows.length > 0 && (
        <div className="card mt-6 overflow-hidden rounded-lg">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Slug</th>
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-surface-muted/50">
                  <td className="px-5 py-3.5 font-medium text-ink">{c.name}</td>
                  <td className="px-5 py-3.5 text-ink-faint">/{c.slug}</td>
                  <td className="px-5 py-3.5 text-ink-muted">{c.sortOrder}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditing(c); setName(c.name); setSlug(c.slug); }} aria-label={`Edit ${c.name}`}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleting(c)} aria-label={`Delete ${c.name}`}>
                        <Trash2 className="h-4 w-4 text-danger" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={creating || !!editing} onClose={() => { setCreating(false); setEditing(null); }} title={editing ? "Edit Category" : "New Category"} size="sm">
        <div className="space-y-4">
          <Field label="Name" required>
            <Input value={name} onChange={(e) => { setName(e.target.value); if (!editing) setSlug(slugify(e.target.value)); }} placeholder="Residential" />
          </Field>
          <Field label="Slug">
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="residential" />
          </Field>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => { setCreating(false); setEditing(null); }}>Cancel</Button>
            <Button onClick={save} loading={busy} disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          const res = await fetch(`/api/admin/categories?id=${deleting!.id}`, { method: "DELETE" });
          if (res.ok) { toast("success", "Category deleted."); setDeleting(null); load(); }
          else toast("error", "Could not delete category.");
        }}
        title="Delete category"
        message={`Delete the "${deleting?.name}" category? Projects in this category will become uncategorised.`}
      />
    </div>
  );
}
