"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Download, ReceiptText } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Feedback";
import { formatCurrency, formatDate } from "@/lib/utils";

type Detail = {
  invoice: { id: string; number: string; status: string; issueDate: string; dueDate?: string | null; tax: number; discount: number; notes?: string | null; currency: string };
  projectTitle?: string | null;
  items: Array<{ id: string; description: string; quantity: number; unitAmount: number }>;
  payments: Array<{ id: string; amount: number; method?: string | null; reference?: string | null; paidAt?: string | Date | null }>;
  totals: { subtotal: number; taxAmt: number; discountAmt: number; total: number; paid: number; due: number };
};

export default function ClientInvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<Detail | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/client/invoices/${params.id}`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch {
      setError("Invoice not found.");
    }
  }, [params.id]);

  useEffect(() => { load(); }, [load]);

  if (error) {
    return (
      <div className="p-5 sm:p-8">
        <p role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p>
        <Link href="/dashboard/invoices" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to Invoices
        </Link>
      </div>
    );
  }

  if (!data) return <div className="space-y-4 p-5 sm:p-8"><Skeleton className="h-64 w-full" /></div>;

  const { invoice, items, payments, totals } = data;

  return (
    <div className="p-5 sm:p-8">
      <Link href="/dashboard/invoices" className="mb-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted hover:text-accent">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> My Invoices
      </Link>

      <div className="card rounded-lg p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="eyebrow mb-2">VLOCK STUDIO by RC · Invoice</p>
            <h1 className="serif-display text-4xl text-ink">{invoice.number}</h1>
            <p className="mt-2 text-sm text-ink-faint">
              Issued {formatDate(invoice.issueDate)} {invoice.dueDate ? `· Due ${formatDate(invoice.dueDate)}` : ""}
              {data.projectTitle ? ` · ${data.projectTitle}` : ""}
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <StatusBadge status={invoice.status} />
            <div className="flex gap-2">
              <a href={`/api/client/invoices/${invoice.id}/pdf`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-medium text-background transition-colors hover:bg-accent">
                <Download className="h-3.5 w-3.5" aria-hidden /> Invoice PDF
              </a>
              {totals.paid > 0 && (
                <a href={`/api/client/invoices/${invoice.id}/pdf?kind=receipt`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-sm border border-line px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent">
                  <ReceiptText className="h-3.5 w-3.5" aria-hidden /> Receipt PDF
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-sm border border-line">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                <th className="px-5 py-3 font-semibold">Description</th>
                <th className="px-5 py-3 text-right font-semibold">Qty</th>
                <th className="px-5 py-3 text-right font-semibold">Rate</th>
                <th className="px-5 py-3 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {items.map((it) => (
                <tr key={it.id}>
                  <td className="px-5 py-3.5 text-ink">{it.description}</td>
                  <td className="px-5 py-3.5 text-right text-ink-muted">{it.quantity}</td>
                  <td className="px-5 py-3.5 text-right text-ink-muted">{formatCurrency(it.unitAmount, invoice.currency)}</td>
                  <td className="px-5 py-3.5 text-right font-medium text-ink">{formatCurrency(it.quantity * it.unitAmount, invoice.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="ml-auto max-w-xs space-y-1.5 border-t border-line p-5 text-sm">
            <div className="flex justify-between text-ink-muted"><span>Subtotal</span><span>{formatCurrency(totals.subtotal, invoice.currency)}</span></div>
            {totals.taxAmt > 0 && <div className="flex justify-between text-ink-muted"><span>Tax</span><span>{formatCurrency(totals.taxAmt, invoice.currency)}</span></div>}
            {totals.discountAmt > 0 && <div className="flex justify-between text-ink-muted"><span>Discount</span><span>− {formatCurrency(totals.discountAmt, invoice.currency)}</span></div>}
            <div className="flex justify-between text-base font-semibold text-ink"><span>Total</span><span>{formatCurrency(totals.total, invoice.currency)}</span></div>
            {totals.paid > 0 && (
              <>
                <div className="flex justify-between text-ok"><span>Paid</span><span>{formatCurrency(totals.paid, invoice.currency)}</span></div>
                <div className="flex justify-between font-semibold text-danger"><span>Amount Due</span><span>{formatCurrency(totals.due, invoice.currency)}</span></div>
              </>
            )}
          </div>
        </div>

        {payments.length > 0 && (
          <div className="mt-8">
            <h2 className="eyebrow mb-4">Payment History</h2>
            <div className="space-y-3">
              {payments.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-line-soft bg-surface-muted px-4 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-ink">{formatCurrency(p.amount, invoice.currency)}</p>
                    <p className="text-xs text-ink-faint">{p.method ?? "Payment"} {p.reference ? `· ${p.reference}` : ""}</p>
                  </div>
                  <span className="text-xs text-ink-faint">{formatDate(p.paidAt)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {invoice.notes && (
          <div className="mt-8 rounded-sm border border-line-soft bg-surface-muted p-5">
            <p className="eyebrow !text-[10px] mb-2">Notes</p>
            <p className="text-sm text-ink-muted">{invoice.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
