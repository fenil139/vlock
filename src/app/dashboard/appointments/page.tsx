"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarClock, X } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/Badge";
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
  projectTitle?: string | null;
  createdAt?: string | Date | null;
};

export default function ClientAppointmentsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Appt[] | null>(null);
  const [projects, setProjects] = useState<Array<{ id: string; title: string }>>([]);
  const [form, setForm] = useState({ type: "SITE_VISIT", date: "", time: "", location: "", notes: "", projectId: "" });
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/client/appointments", { cache: "no-store" });
    const data = await res.json();
    setRows(data.appointments ?? []);
  }, []);

  useEffect(() => {
    load();
    fetch("/api/client/projects", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setProjects(d.projects ?? []));
  }, [load]);

  const request = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.date) return toast("error", "Choose a date.");
    if (!form.time) return toast("error", "Choose a time.");
    setSubmitting(true);
    const res = await fetch("/api/client/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, projectId: form.projectId || null }),
    });
    setSubmitting(false);
    if (res.ok) {
      toast("success", "Appointment requested — the studio will confirm shortly.");
      setForm({ type: "SITE_VISIT", date: "", time: "", location: "", notes: "", projectId: "" });
      load();
    } else {
      const d = await res.json().catch(() => ({}));
      toast("error", d.error ?? "Could not request the visit.");
    }
  };

  const cancel = async (id: string) => {
    const res = await fetch(`/api/client/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    if (res.ok) {
      toast("success", "Appointment cancelled.");
      load();
    } else {
      toast("error", "Could not cancel the appointment.");
    }
  };

  return (
    <div className="p-5 sm:p-8">
      <p className="eyebrow mb-2">Client Portal</p>
      <h1 className="serif-display text-4xl text-ink">Schedule a Visit</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Request a site visit, office meeting, online meeting or phone consultation with the studio.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <div className="card h-fit rounded-lg p-6 lg:col-span-2">
          <h2 className="eyebrow mb-5">Request an Appointment</h2>
          <form onSubmit={request} className="space-y-4" noValidate>
            <Field label="Visit Type">
              <Select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                <option value="SITE_VISIT">Site Visit</option>
                <option value="OFFICE_MEETING">Office Meeting</option>
                <option value="ONLINE_MEETING">Online Meeting</option>
                <option value="PHONE">Phone Consultation</option>
              </Select>
            </Field>
            <Field label="Project (optional)">
              <Select value={form.projectId} onChange={(e) => setForm((f) => ({ ...f, projectId: e.target.value }))}>
                <option value="">Select project…</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Date" required>
                <Input type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
              </Field>
              <Field label="Time" required>
                <Input type="time" value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
              </Field>
            </div>
            <Field label="Location" hint="Site address, or leave blank for online/phone">
              <Input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="Site address" />
            </Field>
            <Field label="Notes">
              <Textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} placeholder="What would you like to review?" />
            </Field>
            <Button type="submit" className="w-full" loading={submitting} disabled={submitting}>
              {submitting ? "Requesting…" : "Request Appointment"}
            </Button>
          </form>
        </div>

        <div className="lg:col-span-3">
          <h2 className="eyebrow mb-5">Your Appointments</h2>
          {!rows && <div className="space-y-3">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}</div>}
          {rows && rows.length === 0 && (
            <EmptyState
              title="No appointments yet"
              description="Request a site visit or meeting and it will appear here with its status."
            />
          )}
          {rows && rows.length > 0 && (
            <ul className="space-y-4">
              {rows.map((a) => (
                <li key={a.id} className="card rounded-lg p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-4">
                      <span className="mt-0.5 flex h-11 w-11 items-center justify-center rounded-full bg-accent-wash text-accent" aria-hidden>
                        <CalendarClock className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-semibold text-ink">{a.type.replace(/_/g, " ")}</p>
                        <p className="text-sm text-ink-muted">{formatDate(a.date)} · {a.time}</p>
                        {a.projectTitle && <p className="text-xs text-ink-faint">{a.projectTitle}</p>}
                        {a.location && <p className="text-xs text-ink-faint">{a.location}</p>}
                        {a.notes && <p className="mt-1 text-xs text-ink-muted">{a.notes}</p>}
                        {a.meetingLink && (
                          <a href={a.meetingLink} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold text-accent hover:text-ink">
                            Join meeting →
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <StatusBadge status={a.status} />
                      {["PENDING", "CONFIRMED", "RESCHEDULED"].includes(a.status) && (
                        <Button variant="ghost" size="sm" onClick={() => cancel(a.id)} className="text-danger">
                          <X className="h-3.5 w-3.5" aria-hidden /> Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
