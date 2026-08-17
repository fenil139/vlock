"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/Badge";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { formatDate } from "@/lib/utils";

type Client = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  status: string;
  avatar?: string | null;
  createdAt?: string | Date | null;
};

export default function AdminClientsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Client[] | null>(null);
  const [q, setQ] = useState("");
  const [viewing, setViewing] = useState<Client | null>(null);
  const [deleting, setDeleting] = useState<Client | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/clients", { cache: "no-store" });
    const data = await res.json();
    const filtered = q ? (data.clients ?? []).filter((c: Client) => c.name.toLowerCase().includes(q.toLowerCase()) || c.email.toLowerCase().includes(q.toLowerCase())) : (data.clients ?? []);
    setRows(filtered);
  }, [q]);

  useEffect(() => { load(); }, [load]);

  const toggleStatus = async (c: Client) => {
    const res = await fetch(`/api/admin/clients?id=${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: c.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" }),
    });
    if (res.ok) { toast("success", "Client status updated."); load(); }
    else toast("error", "Could not update client.");
  };

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Portal Users</p>
          <h1 className="serif-display text-4xl text-ink">Clients</h1>
          <p className="mt-2 text-sm text-ink-muted">Client accounts with access to the private portal. Create users in Users & Roles.</p>
        </div>
        <Link href="/admin/users"><Button><Eye className="h-4 w-4" aria-hidden /> Manage Users</Button></Link>
      </div>

      <div className="relative mt-6 max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clients…" className="pl-9" aria-label="Search clients" />
      </div>

      {!rows && <div className="mt-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>}

      {rows && rows.length === 0 && <div className="mt-6"><EmptyState title="No clients found" description="Create client accounts from the Users & Roles page." /></div>}

      {rows && rows.length > 0 && (
        <div className="card mt-6 overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3 font-semibold">Client</th>
                  <th className="px-5 py-3 font-semibold">Company</th>
                  <th className="px-5 py-3 font-semibold">Phone</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((c) => (
                  <tr key={c.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">{c.name}</p>
                      <p className="text-xs text-ink-faint">{c.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{c.company ?? "—"}</td>
                    <td className="px-5 py-3.5 text-ink-muted">{c.phone ?? "—"}</td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => toggleStatus(c)} aria-label={`Toggle status for ${c.name}`}>
                        <StatusBadge status={c.status} />
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">{formatDate(c.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setViewing(c)} aria-label={`View ${c.name}`}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(c)} aria-label={`Delete ${c.name}`}><Trash2 className="h-4 w-4 text-danger" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Client Profile" size="sm">
        {viewing && (
          <div className="space-y-3 text-sm">
            <p><span className="text-ink-faint">Name:</span> <span className="font-medium text-ink">{viewing.name}</span></p>
            <p><span className="text-ink-faint">Email:</span> <span className="font-medium text-ink">{viewing.email}</span></p>
            <p><span className="text-ink-faint">Phone:</span> <span className="font-medium text-ink">{viewing.phone ?? "—"}</span></p>
            <p><span className="text-ink-faint">Company:</span> <span className="font-medium text-ink">{viewing.company ?? "—"}</span></p>
            <p><span className="text-ink-faint">Status:</span> <StatusBadge status={viewing.status} /></p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        loading={busy}
        onConfirm={async () => {
          setBusy(true);
          const res = await fetch(`/api/admin/clients?id=${deleting!.id}`, { method: "DELETE" });
          setBusy(false);
          if (res.ok) { toast("success", "Client deleted."); setDeleting(null); load(); }
          else toast("error", "Could not delete client.");
        }}
        title="Delete client"
        message={`Delete the client account for "${deleting?.name}"? Their portal data will also be removed.`}
      />
    </div>
  );
}
