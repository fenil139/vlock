"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { InvoiceForm } from "@/components/admin/InvoiceForm";
import { Skeleton } from "@/components/ui/Feedback";

export default function NewInvoicePage() {
  const [refs, setRefs] = useState<{ clients: Array<{ id: string; name: string }>; projects: Array<{ id: string; title: string }> } | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/clients").then((r) => r.json()),
      fetch("/api/admin/projects?pageSize=100").then((r) => r.json()),
    ])
      .then(([c, p]) => setRefs({ clients: c.clients ?? [], projects: p.projects ?? [] }))
      .catch(() => setRefs({ clients: [], projects: [] }));
  }, []);

  return (
    <div className="p-5 sm:p-8">
      <Link href="/admin/invoices" className="mb-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted hover:text-accent">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Invoices
      </Link>
      <p className="eyebrow mb-2">Billing</p>
      <h1 className="serif-display text-4xl text-ink">New Invoice</h1>
      <p className="mt-2 text-sm text-ink-muted">Create an invoice with line items; a branded PDF can be generated at any time.</p>
      <div className="mt-8">
        {!refs ? (
          <Skeleton className="h-96 w-full" />
        ) : (
          <InvoiceForm
            initial={{ number: "", clientId: "", projectId: "", issueDate: new Date().toISOString().slice(0, 10), dueDate: "", status: "DRAFT", tax: "18", discount: "0", notes: "", currency: "INR" }}
            clients={refs.clients}
            projects={refs.projects}
          />
        )}
      </div>
    </div>
  );
}
