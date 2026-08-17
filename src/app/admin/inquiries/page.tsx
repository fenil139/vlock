"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Search, Trash2, UserCheck } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/Badge";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { formatDateTime } from "@/lib/utils";

type Inquiry = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  projectType?: string | null;
  location?: string | null;
  propertySize?: string | null;
  budget?: string | null;
  timeline?: string | null;
  requirements?: string | null;
  message?: string | null;
  status: string;
  assignedTo?: string | null;
  notes?: string | null;
  createdAt?: string | Date | null;
};

export default function AdminInquiriesPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState<"construction" | "consultation">("construction");
  const [rows, setRows] = useState<Inquiry[] | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [viewing, setViewing] = useState<Inquiry | null>(null);
  const [deleting, setDeleting] = useState<Inquiry | null>(null);
  const [busy, setBusy] = useState(false);
  const [editStatus, setEditStatus] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const load = useCallback(async () => {
    const sp = new URLSearchParams({ type: tab });
    if (q) sp.set("q", q);
    if (statusFilter) sp.set("status", statusFilter);
    const res = await fetch(`/api/admin/inquiries?${sp}`, { cache: "no-store" });
    const data = await res.json();
    setRows(data.inquiries ?? []);
  }, [tab, q, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const saveInquiry = async () => {
    if (!viewing) return;
    setBusy(true);
    const res = await fetch(`/api/admin/inquiries?id=${viewing.id}&type=${tab}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: editStatus, notes: editNotes || null }),
    });
    setBusy(false);
    if (res.ok) {
      toast("success", "Inquiry updated.");
      setViewing(null);
      load();
    } else {
      toast("error", "Could not update inquiry.");
    }
  };

  const openView = (i: Inquiry) => {
    setViewing(i);
    setEditStatus(i.status);
    setEditNotes(i.notes ?? "");
  };

  return (
    <div className="p-5 sm:p-8">
      <div>
        <p className="eyebrow mb-2">CRM Pipeline</p>
        <h1 className="serif-display text-4xl text-ink">Construction Inquiries</h1>
        <p className="mt-2 text-sm text-ink-muted">Leads from the estimate form and consultations from the contact pages.</p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-sm border border-line bg-surface">
          {(["construction", "consultation"] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setRows(null); }}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${tab === t ? "bg-ink text-background" : "text-ink-muted hover:text-ink"}`}
            >
              {t === "construction" ? "Construction" : "Consultations"}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email…" className="w-64 pl-9" aria-label="Search inquiries" />
        </div>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-44" aria-label="Filter by status">
          <option value="">All statuses</option>
          {["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "WON", "LOST"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
      </div>

      {!rows && <div className="mt-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>}

      {rows && rows.length === 0 && (
        <div className="mt-6"><EmptyState title="No inquiries found" description="New submissions from the website will appear here." /></div>
      )}

      {rows && rows.length > 0 && (
        <div className="card mt-6 overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3 font-semibold">Client</th>
                  <th className="px-5 py-3 font-semibold">Project Type</th>
                  <th className="px-5 py-3 font-semibold">Budget</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Received</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((i) => (
                  <tr key={i.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">{i.name}</p>
                      <p className="text-xs text-ink-faint">{i.email}{i.phone ? ` · ${i.phone}` : ""}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{i.projectType ?? "—"}</td>
                    <td className="px-5 py-3.5 text-ink-muted">{i.budget ?? "—"}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={i.status} /></td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">{formatDateTime(i.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openView(i)} aria-label={`View inquiry from ${i.name}`}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(i)} aria-label={`Delete inquiry from ${i.name}`}><Trash2 className="h-4 w-4 text-danger" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Inquiry Details" size="lg">
        {viewing && (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="eyebrow !text-[10px]">Client</p>
                <p className="mt-1 text-sm font-medium text-ink">{viewing.name}</p>
                <p className="text-xs text-ink-faint">{viewing.email}{viewing.phone ? ` · ${viewing.phone}` : ""}</p>
              </div>
              <div>
                <p className="eyebrow !text-[10px]">Project</p>
                <p className="mt-1 text-sm text-ink">{viewing.projectType ?? "—"}</p>
                {viewing.location && <p className="text-xs text-ink-faint">Location: {viewing.location}</p>}
              </div>
              <div>
                <p className="eyebrow !text-[10px]">Property Size</p>
                <p className="mt-1 text-sm text-ink">{viewing.propertySize ?? "—"}</p>
              </div>
              <div>
                <p className="eyebrow !text-[10px]">Budget / Timeline</p>
                <p className="mt-1 text-sm text-ink">{viewing.budget ?? "—"} {viewing.timeline ? `· ${viewing.timeline}` : ""}</p>
              </div>
            </div>
            {(viewing.requirements || viewing.message) && (
              <div className="rounded-sm border border-line-soft bg-surface-muted p-4">
                <p className="eyebrow !text-[10px] mb-2">Requirements</p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink">{viewing.requirements ?? viewing.message}</p>
              </div>
            )}
            <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
              <Field label="Status">
                <Select value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                  {["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "NEGOTIATION", "WON", "LOST"].map((s) => <option key={s}>{s}</option>)}
                </Select>
              </Field>
              <Field label="Assign to Staff" hint="Optional — staff id">
                <Input value={viewing.assignedTo ?? ""} disabled placeholder="Assigned staff" />
              </Field>
            </div>
            <Field label="Internal Notes">
              <Textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Notes visible only to the studio…" />
            </Field>
            <div className="flex justify-end gap-3 border-t border-line pt-4">
              <Button variant="ghost" onClick={() => setViewing(null)}>Close</Button>
              <Button onClick={saveInquiry} loading={busy} disabled={busy}><UserCheck className="h-4 w-4" aria-hidden /> Save Changes</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          const res = await fetch(`/api/admin/inquiries?id=${deleting!.id}&type=${tab}`, { method: "DELETE" });
          if (res.ok) { toast("success", "Inquiry deleted."); setDeleting(null); load(); }
          else toast("error", "Could not delete inquiry.");
        }}
        title="Delete inquiry"
        message={`Delete the inquiry from "${deleting?.name}"? This cannot be undone.`}
      />
    </div>
  );
}
