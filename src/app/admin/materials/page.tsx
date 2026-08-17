"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { ImageUploader } from "@/components/admin/ImageUploader";

type Material = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description?: string | null;
  image?: string | null;
  finish?: string | null;
  color?: string | null;
  texture?: string | null;
  manufacturer?: string | null;
  featured: boolean;
  sortOrder: number;
};

const CATEGORIES = ["Marble", "Stone", "Wood", "Metal", "Glass", "Fabric", "Tile", "Lighting", "Hardware", "Paint", "Other"];

const EMPTY: Partial<Material> = { name: "", category: "Other", description: "", image: "", finish: "", color: "", texture: "", manufacturer: "", featured: false, sortOrder: 0 };

export default function AdminMaterialsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Material[] | null>(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Material | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Material | null>(null);
  const [form, setForm] = useState<Partial<Material>>(EMPTY);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const sp = q ? `?q=${encodeURIComponent(q)}` : "";
    const res = await fetch(`/api/admin/materials${sp}`, { cache: "no-store" });
    const data = await res.json();
    setRows(data.materials ?? []);
  }, [q]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => { setForm(EMPTY); setCreating(true); };
  const openEdit = (m: Material) => { setForm(m); setEditing(m); };

  const save = async () => {
    if ((form.name ?? "").trim().length < 2) return toast("error", "Please enter a material name.");
    setBusy(true);
    const payload = { ...form, name: form.name!.trim(), featured: !!form.featured, sortOrder: Number(form.sortOrder ?? 0) };
    const res = editing
      ? await fetch(`/api/admin/materials?id=${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/materials", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setBusy(false);
    if (res.ok) {
      toast("success", editing ? "Material updated." : "Material created.");
      setEditing(null); setCreating(false); load();
    } else {
      toast("error", "Could not save material.");
    }
  };

  const toggleFeatured = async (m: Material) => {
    const res = await fetch(`/api/admin/materials?id=${m.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ featured: !m.featured }) });
    if (res.ok) { toast("success", "Featured status updated."); load(); }
  };

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Tactile Lab</p>
          <h1 className="serif-display text-4xl text-ink">Materials & Palette</h1>
          <p className="mt-2 text-sm text-ink-muted">Manage the material library shown on the public site.</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" aria-hidden /> New Material</Button>
      </div>

      <div className="relative mt-6 max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search materials…" className="pl-9" aria-label="Search materials" />
      </div>

      {!rows && <div className="mt-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>}

      {rows && rows.length === 0 && (
        <div className="mt-6"><EmptyState title="No materials found" description="Add a material to build the tactile library." action={<Button size="sm" onClick={openCreate}><Plus className="h-4 w-4" /> New Material</Button>} /></div>
      )}

      {rows && rows.length > 0 && (
        <div className="card mt-6 overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3 font-semibold">Material</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Finish</th>
                  <th className="px-5 py-3 font-semibold">Source</th>
                  <th className="px-5 py-3 font-semibold">Featured</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((m) => (
                  <tr key={m.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">{m.name}</p>
                      <p className="text-xs text-ink-faint">{m.description?.slice(0, 60) ?? ""}</p>
                    </td>
                    <td className="px-5 py-3.5"><span className="rounded-full bg-surface-deep px-2.5 py-1 text-xs text-ink-muted">{m.category}</span></td>
                    <td className="px-5 py-3.5 text-ink-muted">{m.finish ?? "—"}</td>
                    <td className="px-5 py-3.5 text-ink-muted">{m.manufacturer ?? "—"}</td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => toggleFeatured(m)} aria-label={m.featured ? "Unfeature material" : "Feature material"}>
                        <Star className={`h-4 w-4 ${m.featured ? "fill-accent text-accent" : "text-ink-faint"}`} />
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(m)} aria-label={`Edit ${m.name}`}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(m)} aria-label={`Delete ${m.name}`}><Trash2 className="h-4 w-4 text-danger" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={creating || !!editing} onClose={() => { setCreating(false); setEditing(null); }} title={editing ? "Edit Material" : "New Material"} size="lg">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Material Image">
              <ImageUploader value={form.image} onChange={(u) => setForm((f) => ({ ...f, image: u ?? "" }))} label="Material" />
            </Field>
          </div>
          <Field label="Material Name" required>
            <Input value={form.name ?? ""} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Rare Basalt & Marble" />
          </Field>
          <Field label="Category">
            <Select value={form.category ?? "Other"} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Finish">
            <Input value={form.finish ?? ""} onChange={(e) => setForm((f) => ({ ...f, finish: e.target.value }))} placeholder="Polished / Honed" />
          </Field>
          <Field label="Colour">
            <Input value={form.color ?? ""} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} placeholder="White, Grey" />
          </Field>
          <Field label="Texture">
            <Input value={form.texture ?? ""} onChange={(e) => setForm((f) => ({ ...f, texture: e.target.value }))} placeholder="Veined, Smooth" />
          </Field>
          <Field label="Manufacturer / Source">
            <Input value={form.manufacturer ?? ""} onChange={(e) => setForm((f) => ({ ...f, manufacturer: e.target.value }))} placeholder="Direct quarry — Italy" />
          </Field>
          <Field label="Sort Order">
            <Input type="number" value={form.sortOrder ?? 0} onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))} />
          </Field>
          <div className="flex items-end pb-1">
            <label className="inline-flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={!!form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} className="h-4 w-4 accent-[#A88A5A]" />
              Featured on homepage
            </label>
          </div>
          <div className="sm:col-span-2">
            <Field label="Description">
              <Textarea value={form.description ?? ""} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Material description…" />
            </Field>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
          <Button variant="ghost" onClick={() => { setCreating(false); setEditing(null); }}>Cancel</Button>
          <Button onClick={save} loading={busy} disabled={busy}>{busy ? "Saving…" : "Save Material"}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          const res = await fetch(`/api/admin/materials?id=${deleting!.id}`, { method: "DELETE" });
          if (res.ok) { toast("success", "Material deleted."); setDeleting(null); load(); }
          else toast("error", "Could not delete material.");
        }}
        title="Delete material"
        message={`Delete "${deleting?.name}" from the material library?`}
      />
    </div>
  );
}
