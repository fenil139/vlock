"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { RatingStars } from "@/components/ui/Badge";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { formatDate } from "@/lib/utils";

type Review = {
  id: string;
  clientName: string;
  role?: string | null;
  company?: string | null;
  avatar?: string | null;
  text: string;
  rating: number;
  projectName?: string | null;
  featured: boolean;
  createdAt?: string | Date | null;
};

const EMPTY: Partial<Review> = { clientName: "", role: "", company: "", text: "", rating: 5, projectName: "", featured: true };

export default function AdminReviewsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Review[] | null>(null);
  const [editing, setEditing] = useState<Review | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Review | null>(null);
  const [form, setForm] = useState<Partial<Review>>(EMPTY);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/reviews", { cache: "no-store" });
    const data = await res.json();
    setRows(data.reviews ?? []);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setForm(EMPTY); setCreating(true); };
  const openEdit = (r: Review) => { setForm(r); setEditing(r); };

  const save = async () => {
    if ((form.clientName ?? "").trim().length < 2) return toast("error", "Client name is required.");
    if ((form.text ?? "").trim().length < 10) return toast("error", "Review text is required.");
    setBusy(true);
    const payload = { ...form, clientName: form.clientName!.trim(), rating: Number(form.rating ?? 5), featured: !!form.featured };
    const res = editing
      ? await fetch(`/api/admin/reviews?id=${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setBusy(false);
    if (res.ok) {
      toast("success", editing ? "Review updated." : "Review created — featured reviews appear on the homepage.");
      setEditing(null); setCreating(false); load();
    } else {
      toast("error", "Could not save review.");
    }
  };

  const toggleFeatured = async (r: Review) => {
    const res = await fetch(`/api/admin/reviews?id=${r.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ featured: !r.featured }) });
    if (res.ok) { toast("success", "Featured status updated."); load(); }
  };

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Client Voices</p>
          <h1 className="serif-display text-4xl text-ink">Reviews</h1>
          <p className="mt-2 text-sm text-ink-muted">Featured reviews are shown in the public testimonials section.</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" aria-hidden /> New Review</Button>
      </div>

      {!rows && <div className="mt-6 space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>}

      {rows && rows.length === 0 && <div className="mt-6"><EmptyState title="No reviews yet" description="Add a review to build the testimonials section." /></div>}

      {rows && rows.length > 0 && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {rows.map((r) => (
            <div key={r.id} className="card rounded-lg p-6">
              <div className="flex items-start justify-between gap-3">
                <RatingStars rating={r.rating} />
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => toggleFeatured(r)} aria-label={r.featured ? "Unfeature review" : "Feature review"}>
                    <Star className={`h-4 w-4 ${r.featured ? "fill-accent text-accent" : "text-ink-faint"}`} />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => openEdit(r)} aria-label={`Edit review by ${r.clientName}`}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleting(r)} aria-label={`Delete review by ${r.clientName}`}><Trash2 className="h-4 w-4 text-danger" /></Button>
                </div>
              </div>
              <p className="serif-display mt-4 text-lg leading-relaxed text-ink">&ldquo;{r.text}&rdquo;</p>
              <p className="mt-4 text-sm font-semibold text-ink">{r.clientName}</p>
              <p className="text-xs text-ink-faint">{r.role}{r.role && r.company ? " · " : ""}{r.company}{r.projectName ? ` · ${r.projectName}` : ""}</p>
              <p className="mt-2 text-[11px] text-ink-faint">{formatDate(r.createdAt)}</p>
            </div>
          ))}
        </div>
      )}

      <Modal open={creating || !!editing} onClose={() => { setCreating(false); setEditing(null); }} title={editing ? "Edit Review" : "New Review"} size="lg">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Client Name" required>
            <Input value={form.clientName ?? ""} onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))} placeholder="Ananya Shah" />
          </Field>
          <Field label="Rating" hint={`${form.rating ?? 5} out of 5`}>
            <input type="range" min={1} max={5} value={form.rating ?? 5} onChange={(e) => setForm((f) => ({ ...f, rating: Number(e.target.value) }))} className="mt-3 w-full accent-[#A88A5A]" aria-label="Rating" />
          </Field>
          <Field label="Role">
            <Input value={form.role ?? ""} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} placeholder="Homeowner" />
          </Field>
          <Field label="Company">
            <Input value={form.company ?? ""} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} placeholder="Company" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Review Text" required>
              <Textarea className="min-h-[120px]" value={form.text ?? ""} onChange={(e) => setForm((f) => ({ ...f, text: e.target.value }))} placeholder="What did the client say?" />
            </Field>
          </div>
          <Field label="Project Name">
            <Input value={form.projectName ?? ""} onChange={(e) => setForm((f) => ({ ...f, projectName: e.target.value }))} placeholder="Courtyard Villa, Thaltej" />
          </Field>
          <div className="flex items-end pb-1">
            <label className="inline-flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={!!form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} className="h-4 w-4 accent-[#A88A5A]" />
              Featured on homepage
            </label>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
          <Button variant="ghost" onClick={() => { setCreating(false); setEditing(null); }}>Cancel</Button>
          <Button onClick={save} loading={busy} disabled={busy}>{busy ? "Saving…" : "Save Review"}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        loading={busy}
        onConfirm={async () => {
          setBusy(true);
          const res = await fetch(`/api/admin/reviews?id=${deleting!.id}`, { method: "DELETE" });
          setBusy(false);
          if (res.ok) { toast("success", "Review deleted."); setDeleting(null); load(); }
          else toast("error", "Could not delete review.");
        }}
        title="Delete review"
        message={`Delete the review by "${deleting?.clientName}"?`}
      />
    </div>
  );
}
