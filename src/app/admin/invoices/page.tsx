"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Banknote, Download, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/Badge";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { formatCurrency, formatDate } from "@/lib/utils";

type InvoiceRow = {
  id: string;
  number: string;
  status: string;
  issueDate: string;
  dueDate?: string | null;
  tax: number;
  discount: number;
  currency: string;
  clientName?: string | null;
  projectTitle?: string | null;
  total?: number;
  paid?: number;
};

export default function AdminInvoicesPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<InvoiceRow[] | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paying, setPaying] = useState<InvoiceRow | null>(null);
  const [deleting, setDeleting] = useState<InvoiceRow | null>(null);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Bank transfer");
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (statusFilter) sp.set("status", statusFilter);
    const res = await fetch(`/api/admin/invoices?${sp}`, { cache: "no-store" });
    const data = await res.json();

    // Enrich with totals.
    const enriched = await Promise.all(
      (data.invoices ?? []).map(async (inv: InvoiceRow) => {
        const detail = await fetch(`/api/admin/invoices/${inv.id}`, { cache: "no-store" }).then((r) => r.json());
        return { ...inv, total: detail.totals?.total, paid: detail.totals?.paid };
      })
    );
    setRows(enriched);
  }, [q, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const recordPayment = async () => {
    if (!paying) return;
    const amt = Number(amount);
    if (!amt || amt <= 0) return toast("error", "Enter a valid amount.");
    setBusy(true);
    const res = await fetch(`/api/admin/invoices/${paying.id}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: amt, method, reference: reference || null }),
    });
    setBusy(false);
    if (res.ok) {
      toast("success", "Payment recorded — invoice status updated.");
      setPaying(null);
      setAmount("");
      setReference("");
      load();
    } else {
      toast("error", "Could not record payment.");
    }
  };

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Billing</p>
          <h1 className="serif-display text-4xl text-ink">Invoices</h1>
          <p className="mt-2 text-sm text-ink-muted">Create invoices, record payments and download branded PDFs.</p>
        </div>
        <Link href="/admin/invoices/new"><Button><Plus className="h-4 w-4" aria-hidden /> New Invoice</Button></Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search invoice number…" className="w-64 pl-9" aria-label="Search invoices" />
        </div>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-44" aria-label="Filter by status">
          <option value="">All statuses</option>
          {["DRAFT", "SENT", "PARTIALLY_PAID", "PAID", "OVERDUE", "CANCELLED"].map((s) => <option key={s}>{s}</option>)}
        </Select>
      </div>

      {!rows && <div className="mt-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>}

      {rows && rows.length === 0 && <div className="mt-6"><EmptyState title="No invoices found" description="Create your first invoice for a client." /></div>}

      {rows && rows.length > 0 && (
        <div className="card mt-6 overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3 font-semibold">Invoice</th>
                  <th className="px-5 py-3 font-semibold">Client</th>
                  <th className="px-5 py-3 font-semibold">Project</th>
                  <th className="px-5 py-3 font-semibold">Total</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Due</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((inv) => (
                  <tr key={inv.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">{inv.number}</p>
                      <p className="text-xs text-ink-faint">Issued {formatDate(inv.issueDate)}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{inv.clientName ?? "—"}</td>
                    <td className="px-5 py-3.5 text-ink-muted">{inv.projectTitle ?? "—"}</td>
                    <td className="px-5 py-3.5 font-semibold text-ink">{formatCurrency(inv.total, inv.currency)}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={inv.status} /></td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">{formatDate(inv.dueDate)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <a href={`/api/admin/invoices/${inv.id}/pdf`} target="_blank" rel="noopener noreferrer" title="Download PDF">
                          <Button variant="ghost" size="sm" aria-label={`Download ${inv.number} PDF`}><Download className="h-4 w-4" /></Button>
                        </a>
                        <Button variant="ghost" size="sm" onClick={() => setPaying(inv)} aria-label={`Record payment for ${inv.number}`} title="Record payment"><Banknote className="h-4 w-4" /></Button>
                        <Link href={`/admin/invoices/${inv.id}/edit`} title="Edit"><Button variant="ghost" size="sm" aria-label={`Edit ${inv.number}`}><Pencil className="h-4 w-4" /></Button></Link>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(inv)} aria-label={`Delete ${inv.number}`}><Trash2 className="h-4 w-4 text-danger" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!paying} onClose={() => setPaying(null)} title={`Record Payment — ${paying?.number}`} size="sm">
        <div className="space-y-4">
          {paying && (
            <p className="text-sm text-ink-muted">
              Total {formatCurrency(paying.total ?? 0)} · Paid {formatCurrency(paying.paid ?? 0)} · Due{" "}
              <span className="font-semibold text-ink">{formatCurrency(Math.max(0, (paying.total ?? 0) - (paying.paid ?? 0)))}</span>
            </p>
          )}
          <Field label="Amount" required>
            <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="450000" />
          </Field>
          <Field label="Method">
            <Select value={method} onChange={(e) => setMethod(e.target.value)}>
              {["Bank transfer", "Cheque", "UPI", "Cash", "Card"].map((m) => <option key={m}>{m}</option>)}
            </Select>
          </Field>
          <Field label="Reference (UTR / cheque no.)">
            <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="UTR 8841235567" />
          </Field>
          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <Button variant="ghost" onClick={() => setPaying(null)}>Cancel</Button>
            <Button onClick={recordPayment} loading={busy} disabled={busy}>{busy ? "Recording…" : "Record Payment"}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        loading={busy}
        onConfirm={async () => {
          setBusy(true);
          const res = await fetch(`/api/admin/invoices?id=${deleting!.id}`, { method: "DELETE" });
          setBusy(false);
          if (res.ok) { toast("success", "Invoice deleted."); setDeleting(null); load(); }
          else toast("error", "Could not delete invoice.");
        }}
        title="Delete invoice"
        message={`Delete invoice "${deleting?.number}" and its payment records?`}
      />
    </div>
  );
}
