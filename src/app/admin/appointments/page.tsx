"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarCheck2, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/Badge";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { formatDate } from "@/lib/utils";

type Appt = {
  id: string;
  type: string;
  date: string;
  time: string;
  location?: string | null;
  notes?: string | null;
  status: string;
  meetingLink?: string | null;
  adminNotes?: string | null;
  clientName?: string | null;
  clientEmail?: string | null;
  projectTitle?: string | null;
  projectId?: string | null;
};

export default function AdminAppointmentsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Appt[] | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [editing, setEditing] = useState<Appt | null>(null);
  const [deleting, setDeleting] = useState<Appt | null>(null);
  const [form, setForm] = useState<Partial<Appt>>({});
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const sp = statusFilter ? `?status=${statusFilter}` : "";
    const res = await fetch(`/api/admin/appointments${sp}`, { cache: "no-store" });
    const data = await res.json();
    setRows(data.appointments ?? []);
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  const openEdit = (a: Appt) => {
    setEditing(a);
    setForm({ status: a.status, date: a.date, time: a.time, location: a.location ?? "", notes: a.notes ?? "", meetingLink: a.meetingLink ?? "", adminNotes: a.adminNotes ?? "" });
  };

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    const res = await fetch(`/api/admin/appointments?id=${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setBusy(false);
    if (res.ok) {
      toast("success", "Appointment updated.");
      setEditing(null);
      load();
    } else {
      toast("error", "Could not update appointment.");
    }
  };

  return (
    <div className="p-5 sm:p-8">
      <div>
        <p className="eyebrow mb-2">Site & Meetings</p>
        <h1 className="serif-display text-4xl text-ink">Appointments / Site Visits</h1>
        <p className="mt-2 text-sm text-ink-muted">Confirm, reschedule or complete client appointments.</p>
      </div>

      <div className="mt-6">
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-48" aria-label="Filter by status">
          <option value="">All statuses</option>
          {["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "RESCHEDULED"].map((s) => <option key={s}>{s}</option>)}
        </Select>
      </div>

      {!rows && <div className="mt-6 space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}</div>}

      {rows && rows.length === 0 && <div className="mt-6"><EmptyState title="No appointments found" description="Requests from the client portal will appear here." /></div>}

      {rows && rows.length > 0 && (
        <div className="card mt-6 overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3 font-semibold">When</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Client</th>
                  <th className="px-5 py-3 font-semibold">Project</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((a) => (
                  <tr key={a.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">{formatDate(a.date)} · {a.time}</p>
                      <p className="text-xs text-ink-faint">{a.location ?? "—"}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{a.type.replace(/_/g, " ")}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-ink">{a.clientName ?? "—"}</p>
                      <p className="text-xs text-ink-faint">{a.clientEmail}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{a.projectTitle ?? "—"}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={a.status} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(a)} aria-label={`Manage appointment for ${a.clientName}`}><CalendarCheck2 className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(a)} aria-label={`Delete appointment for ${a.clientName}`}><Trash2 className="h-4 w-4 text-danger" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Manage Appointment" size="lg">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Status">
            <Select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
              {["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "RESCHEDULED"].map((s) => <option key={s}>{s}</option>)}
            </Select>
          </Field>
          <Field label="Type">
            <Select value={form.type ?? editing?.type ?? "SITE_VISIT"} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
              {["SITE_VISIT", "OFFICE_MEETING", "ONLINE_MEETING", "PHONE"].map((s) => <option key={s}>{s.replace(/_/g, " ")}</option>)}
            </Select>
          </Field>
          <Field label="Date">
            <Input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
          </Field>
          <Field label="Time">
            <Input type="time" value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
          </Field>
          <Field label="Location">
            <Input value={form.location ?? ""} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="Site address or meeting venue" />
          </Field>
          <Field label="Meeting Link">
            <Input value={form.meetingLink ?? ""} onChange={(e) => setForm((f) => ({ ...f, meetingLink: e.target.value }))} placeholder="https://meet.google.com/…" />
          </Field>
          <Field label="Client Notes">
            <Textarea value={form.notes ?? ""} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Notes from the client…" />
          </Field>
          <Field label="Admin Notes" hint="Visible only to the studio">
            <Textarea value={form.adminNotes ?? ""} onChange={(e) => setForm((f) => ({ ...f, adminNotes: e.target.value }))} placeholder="Internal notes…" />
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
          <Button variant="ghost" onClick={() => setEditing(null)}>Close</Button>
          <Button onClick={save} loading={busy} disabled={busy}>{busy ? "Saving…" : "Save Appointment"}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        loading={busy}
        onConfirm={async () => {
          setBusy(true);
          const res = await fetch(`/api/admin/appointments?id=${deleting!.id}`, { method: "DELETE" });
          setBusy(false);
          if (res.ok) { toast("success", "Appointment deleted."); setDeleting(null); load(); }
          else toast("error", "Could not delete appointment.");
        }}
        title="Delete appointment"
        message={`Delete the appointment on ${deleting?.date} at ${deleting?.time}?`}
      />
    </div>
  );
}
