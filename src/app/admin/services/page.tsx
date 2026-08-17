"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { slugify } from "@/lib/utils";

type Service = {
  id: string;
  title: string;
  slug: string;
  category?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  heroImage?: string | null;
  icon?: string | null;
  processSteps?: Array<{ title: string; description: string }>;
  deliverables?: string[];
  featured: boolean;
  sortOrder: number;
  published: boolean;
};

const EMPTY: Partial<Service> = {
  title: "",
  category: "Studio",
  shortDescription: "",
  description: "",
  heroImage: "",
  processSteps: [],
  deliverables: [],
  featured: true,
  sortOrder: 0,
  published: true,
};

export default function AdminServicesPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Service[] | null>(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Service | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Service | null>(null);
  const [form, setForm] = useState<Partial<Service>>(EMPTY);
  const [stepsText, setStepsText] = useState("");
  const [delivText, setDelivText] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const sp = q ? `?q=${encodeURIComponent(q)}` : "";
    const res = await fetch(`/api/admin/services${sp}`, { cache: "no-store" });
    const data = await res.json();
    setRows(data.services ?? []);
  }, [q]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setForm(EMPTY); setStepsText(""); setDelivText(""); setCreating(true); };
  const openEdit = (s: Service) => {
    setForm(s);
    setStepsText((s.processSteps ?? []).map((p) => `${p.title}::${p.description}`).join("\n"));
    setDelivText((s.deliverables ?? []).join("\n"));
    setEditing(s);
  };

  const parseSteps = () =>
    stepsText.split("\n").filter(Boolean).map((line) => {
      const [title, ...rest] = line.split("::");
      return { title: title.trim(), description: rest.join("::").trim() };
    });
  const parseDeliv = () => delivText.split("\n").filter(Boolean).map((d) => d.trim());

  const save = async () => {
    if ((form.title ?? "").trim().length < 2) return toast("error", "Please enter a service title.");
    setBusy(true);
    const payload = {
      ...form,
      title: form.title!.trim(),
      featured: !!form.featured,
      published: !!form.published,
      sortOrder: Number(form.sortOrder ?? 0),
      processSteps: parseSteps(),
      deliverables: parseDeliv(),
    };
    const res = editing
      ? await fetch(`/api/admin/services?id=${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/services", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setBusy(false);
    if (res.ok) {
      toast("success", editing ? "Service updated." : "Service created — it now appears on the public Services page.");
      setEditing(null); setCreating(false); load();
    } else {
      const d = await res.json().catch(() => ({}));
      toast("error", d.error ?? "Could not save service.");
    }
  };

  const togglePublished = async (s: Service) => {
    const res = await fetch(`/api/admin/services?id=${s.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ published: !s.published }) });
    if (res.ok) { toast("success", s.published ? "Service hidden from the public site." : "Service published."); load(); }
  };

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Capabilities</p>
          <h1 className="serif-display text-4xl text-ink">Services</h1>
          <p className="mt-2 text-sm text-ink-muted">Published services appear automatically on the public Services page.</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" aria-hidden /> New Service</Button>
      </div>

      <div className="relative mt-6 max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search services…" className="pl-9" aria-label="Search services" />
      </div>

      {!rows && <div className="mt-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>}

      {rows && rows.length === 0 && (
        <div className="mt-6"><EmptyState title="No services found" description="Create a service to show it on the public website." action={<Button size="sm" onClick={openCreate}><Plus className="h-4 w-4" /> New Service</Button>} /></div>
      )}

      {rows && rows.length > 0 && (
        <div className="card mt-6 overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3 font-semibold">Service</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Order</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((s) => (
                  <tr key={s.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">{s.title}</p>
                      <p className="text-xs text-ink-faint">/{s.slug}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{s.category ?? "—"}</td>
                    <td className="px-5 py-3.5 text-ink-muted">{s.sortOrder}</td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => togglePublished(s)} aria-label={s.published ? "Unpublish service" : "Publish service"}>
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${s.published ? "bg-ok-soft text-ok" : "bg-surface-deep text-ink-muted"}`}>
                          {s.published ? "Published" : "Hidden"}
                        </span>
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(s)} aria-label={`Edit ${s.title}`}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(s)} aria-label={`Delete ${s.title}`}><Trash2 className="h-4 w-4 text-danger" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={creating || !!editing} onClose={() => { setCreating(false); setEditing(null); }} title={editing ? "Edit Service" : "New Service"} size="xl">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Service Title" required>
            <Input value={form.title ?? ""} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Interior Architecture & Design" />
          </Field>
          <Field label="Category">
            <Input value={form.category ?? ""} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} placeholder="Interiors" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Hero Image">
              <ImageUploader value={form.heroImage} onChange={(u) => setForm((f) => ({ ...f, heroImage: u ?? "" }))} label="Hero" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Short Description">
              <Textarea className="min-h-[70px]" value={form.shortDescription ?? ""} onChange={(e) => setForm((f) => ({ ...f, shortDescription: e.target.value }))} placeholder="One-line summary shown on cards…" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Full Description">
              <Textarea className="min-h-[120px]" value={form.description ?? ""} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Full service description…" />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Process Steps" hint="One per line, format: Title::Description">
              <Textarea value={stepsText} onChange={(e) => setStepsText(e.target.value)} placeholder={"Brief & Audit::Detailed programme and site audit.\nConcept & Direction::Material and spatial direction."} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Deliverables" hint="One per line">
              <Textarea value={delivText} onChange={(e) => setDelivText(e.target.value)} placeholder={"Space planning\n3D visualisation\nSite supervision"} />
            </Field>
          </div>
          <Field label="Sort Order">
            <Input type="number" value={form.sortOrder ?? 0} onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))} />
          </Field>
          <div className="flex items-end gap-6 pb-1">
            <label className="inline-flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={!!form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} className="h-4 w-4 accent-[#A88A5A]" />
              Featured
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={!!form.published} onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))} className="h-4 w-4 accent-[#A88A5A]" />
              Published
            </label>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
          <Button variant="ghost" onClick={() => { setCreating(false); setEditing(null); }}>Cancel</Button>
          <Button onClick={save} loading={busy} disabled={busy}>{busy ? "Saving…" : "Save Service"}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          const res = await fetch(`/api/admin/services?id=${deleting!.id}`, { method: "DELETE" });
          if (res.ok) { toast("success", "Service deleted."); setDeleting(null); load(); }
          else toast("error", "Could not delete service.");
        }}
        title="Delete service"
        message={`Delete "${deleting?.title}"? It will be removed from the public Services page.`}
      />
    </div>
  );
}
