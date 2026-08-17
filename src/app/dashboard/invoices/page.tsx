"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Download, Eye, ReceiptText } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { formatCurrency, formatDate } from "@/lib/utils";

type Invoice = {
  id: string;
  number: string;
  status: string;
  issueDate: string;
  dueDate?: string | null;
  currency: string;
  total: number;
  paid: number;
  due: number;
  projectTitle?: string | null;
};

export default function ClientInvoicesPage() {
  const [rows, setRows] = useState<Invoice[] | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/client/invoices", { cache: "no-store" });
    const data = await res.json();
    setRows(data.invoices ?? []);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="p-5 sm:p-8">
      <p className="eyebrow mb-2">Client Portal</p>
      <h1 className="serif-display text-4xl text-ink">My Invoices</h1>
      <p className="mt-2 text-sm text-ink-muted">
        View invoice details, download branded PDFs and track payment status.
      </p>

      {!rows && (
        <div className="mt-8 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      )}

      {rows && rows.length === 0 && (
        <div className="mt-8"><EmptyState title="No invoices have been generated yet." description="Invoices from the studio will appear here as milestones are billed." /></div>
      )}

      {rows && rows.length > 0 && (
        <div className="card mt-8 overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3 font-semibold">Invoice</th>
                  <th className="px-5 py-3 font-semibold">Project</th>
                  <th className="px-5 py-3 font-semibold">Issued</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Paid / Due</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((inv) => (
                  <tr key={inv.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-3.5 font-medium text-ink">{inv.number}</td>
                    <td className="px-5 py-3.5 text-ink-muted">{inv.projectTitle ?? "—"}</td>
                    <td className="px-5 py-3.5 text-ink-faint">{formatDate(inv.issueDate)}</td>
                    <td className="px-5 py-3.5 font-semibold text-ink">{formatCurrency(inv.total, inv.currency)}</td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">
                      Paid {formatCurrency(inv.paid, inv.currency)} · Due {formatCurrency(inv.due, inv.currency)}
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={inv.status} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <a href={`/api/client/invoices/${inv.id}/pdf`} target="_blank" rel="noopener noreferrer" title="Download invoice PDF">
                          <ButtonGhost><Download className="h-4 w-4" /> PDF</ButtonGhost>
                        </a>
                        {inv.paid > 0 && (
                          <a href={`/api/client/invoices/${inv.id}/pdf?kind=receipt`} target="_blank" rel="noopener noreferrer" title="Download receipt PDF">
                            <ButtonGhost><ReceiptText className="h-4 w-4" /> Receipt</ButtonGhost>
                          </a>
                        )}
                        <Link href={`/dashboard/invoices/${inv.id}`} title="View details">
                          <ButtonGhost><Eye className="h-4 w-4" /></ButtonGhost>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function ButtonGhost({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink">
      {children}
    </span>
  );
}
