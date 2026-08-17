"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { InvoiceForm } from "@/components/admin/InvoiceForm";
import { Skeleton } from "@/components/ui/Feedback";

type InvoiceJson = {
  id: string;
  number: string;
  clientId: string;
  projectId?: string | null;
  issueDate?: string | null;
  dueDate?: string | null;
  status?: string;
  tax?: number | null;
  discount?: number | null;
  notes?: string | null;
  currency?: string;
};

export default function EditInvoicePage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<{
    invoice: InvoiceJson;
    items: Array<{ description: string; quantity: number; unitAmount: number }>;
    clients: Array<{ id: string; name: string }>;
    projects: Array<{ id: string; title: string }>;
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params.id) return;
    Promise.all([
      fetch(`/api/admin/invoices/${params.id}`, { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/admin/clients").then((r) => r.json()),
      fetch("/api/admin/projects?pageSize=100").then((r) => r.json()),
    ])
      .then(([inv, c, p]) => {
        if (!inv.invoice) throw new Error("Invoice not found");
        setData({ invoice: inv.invoice, items: inv.items ?? [], clients: c.clients ?? [], projects: p.projects ?? [] });
      })
      .catch(() => setError("Could not load invoice."));
  }, [params.id]);

  return (
    <div className="p-5 sm:p-8">
      <Link href="/admin/invoices" className="mb-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted hover:text-accent">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Invoices
      </Link>
      <p className="eyebrow mb-2">Billing</p>
      <h1 className="serif-display text-4xl text-ink">Edit Invoice</h1>
      <div className="mt-8">
        {error && <p role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p>}
        {!data && !error && <Skeleton className="h-96 w-full" />}
        {data && (
          <InvoiceForm
            initial={{
              number: data.invoice.number ?? "",
              clientId: data.invoice.clientId ?? "",
              projectId: data.invoice.projectId ?? "",
              issueDate: data.invoice.issueDate ?? new Date().toISOString().slice(0, 10),
              dueDate: data.invoice.dueDate ?? "",
              status: data.invoice.status ?? "DRAFT",
              tax: String(data.invoice.tax ?? 0),
              discount: String(data.invoice.discount ?? 0),
              notes: data.invoice.notes ?? "",
              currency: data.invoice.currency ?? "INR",
            }}
            initialItems={data.items}
            clients={data.clients}
            projects={data.projects}
          />
        )}
      </div>
    </div>
  );
}
