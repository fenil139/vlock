"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { formatCurrency } from "@/lib/utils";

type Item = { key: string; description: string; quantity: string; unitAmount: string };

export function InvoiceForm({
  initial,
  clients,
  projects,
  initialItems = [],
}: {
  initial: {
    number: string;
    clientId: string;
    projectId: string;
    issueDate: string;
    dueDate: string;
    status: string;
    tax: string;
    discount: string;
    notes: string;
    currency: string;
  };
  clients: Array<{ id: string; name: string }>;
  projects: Array<{ id: string; title: string }>;
  initialItems?: Array<{ description: string; quantity: number; unitAmount: number }>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const editMode = pathname.includes("/edit");
  const { toast } = useToast();
  const [values, setValues] = useState(initial);
  const [items, setItems] = useState<Item[]>(
    initialItems.length > 0
      ? initialItems.map((it, i) => ({ key: `k${i}`, description: it.description, quantity: String(it.quantity), unitAmount: String(it.unitAmount) }))
      : [{ key: "i1", description: "", quantity: "1", unitAmount: "" }]
  );
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof values, v: string) => setValues((s) => ({ ...s, [k]: v }));

  const subtotal = items.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitAmount) || 0), 0);
  const taxAmt = (subtotal * (Number(values.tax) || 0)) / 100;
  const discountAmt = Number(values.discount) || 0;
  const total = subtotal + taxAmt - discountAmt;

  const submit = async () => {
    if (values.number.trim().length < 2) return toast("error", "Invoice number is required.");
    if (!values.clientId) return toast("error", "Select a client.");
    if (!values.issueDate) return toast("error", "Issue date is required.");
    if (items.some((i) => !i.description)) return toast("error", "Every line item needs a description.");

    setSaving(true);
    const payload = {
      number: values.number.trim(),
      clientId: values.clientId,
      projectId: values.projectId || null,
      issueDate: values.issueDate,
      dueDate: values.dueDate || null,
      status: values.status,
      tax: Number(values.tax) || 0,
      discount: Number(values.discount) || 0,
      notes: values.notes || null,
      currency: values.currency,
      items: items
        .filter((i) => i.description)
        .map((i) => ({ description: i.description, quantity: Number(i.quantity) || 1, unitAmount: Number(i.unitAmount) || 0 })),
    };
    const id = pathname.split("/")[3];
    const url = editMode ? `/api/admin/invoices?id=${id}` : "/api/admin/invoices";
    const method = editMode ? "PATCH" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setSaving(false);
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      toast("success", editMode ? "Invoice updated." : "Invoice created.");
      router.push("/admin/invoices");
      router.refresh();
    } else {
      toast("error", data.error ?? "Could not save invoice.");
    }
  };

  return (
    <div className="card rounded-lg p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Invoice Number" required>
          <Input value={values.number} onChange={(e) => set("number", e.target.value)} placeholder="INV-2026-0003" />
        </Field>
        <Field label="Client" required>
          <Select value={values.clientId} onChange={(e) => set("clientId", e.target.value)}>
            <option value="">Select client…</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </Field>
        <Field label="Project">
          <Select value={values.projectId} onChange={(e) => set("projectId", e.target.value)}>
            <option value="">No project</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </Select>
        </Field>
        <Field label="Issue Date" required>
          <Input type="date" value={values.issueDate} onChange={(e) => set("issueDate", e.target.value)} />
        </Field>
        <Field label="Due Date">
          <Input type="date" value={values.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
        </Field>
        <Field label="Status">
          <Select value={values.status} onChange={(e) => set("status", e.target.value)}>
            {["DRAFT", "SENT", "PARTIALLY_PAID", "PAID", "OVERDUE", "CANCELLED"].map((s) => <option key={s}>{s}</option>)}
          </Select>
        </Field>
        <Field label="Tax %">
          <Input type="number" value={values.tax} onChange={(e) => set("tax", e.target.value)} />
        </Field>
        <Field label="Discount">
          <Input type="number" value={values.discount} onChange={(e) => set("discount", e.target.value)} />
        </Field>
        <Field label="Currency">
          <Select value={values.currency} onChange={(e) => set("currency", e.target.value)}>
            <option>INR</option>
            <option>USD</option>
          </Select>
        </Field>
      </div>

      <h2 className="eyebrow mt-8 mb-4">Line Items</h2>
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={item.key} className="flex flex-col gap-3 rounded-sm border border-line p-3 sm:flex-row">
            <Input
              value={item.description}
              onChange={(e) => setItems((arr) => arr.map((x) => (x.key === item.key ? { ...x, description: e.target.value } : x)))}
              placeholder="Description — e.g. Design development phase"
              className="flex-1"
              aria-label={`Item ${idx + 1} description`}
            />
            <Input
              type="number"
              value={item.quantity}
              onChange={(e) => setItems((arr) => arr.map((x) => (x.key === item.key ? { ...x, quantity: e.target.value } : x)))}
              placeholder="Qty"
              className="w-24"
              aria-label={`Item ${idx + 1} quantity`}
            />
            <Input
              type="number"
              value={item.unitAmount}
              onChange={(e) => setItems((arr) => arr.map((x) => (x.key === item.key ? { ...x, unitAmount: e.target.value } : x)))}
              placeholder="Unit amount"
              className="w-36"
              aria-label={`Item ${idx + 1} unit amount`}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setItems((arr) => arr.filter((x) => x.key !== item.key))}
              disabled={items.length === 1}
              aria-label={`Remove item ${idx + 1}`}
            >
              <Trash2 className="h-4 w-4 text-danger" />
            </Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setItems((arr) => [...arr, { key: `i${Date.now()}`, description: "", quantity: "1", unitAmount: "" }])}>
          <Plus className="h-4 w-4" aria-hidden /> Add Line Item
        </Button>
      </div>

      <div className="mt-6 ml-auto max-w-xs space-y-1.5 border-t border-line pt-4 text-sm">
        <div className="flex justify-between text-ink-muted"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
        {taxAmt > 0 && <div className="flex justify-between text-ink-muted"><span>Tax</span><span>{formatCurrency(taxAmt)}</span></div>}
        {discountAmt > 0 && <div className="flex justify-between text-ink-muted"><span>Discount</span><span>− {formatCurrency(discountAmt)}</span></div>}
        <div className="flex justify-between pt-1 text-base font-semibold text-ink"><span>Total</span><span>{formatCurrency(total)}</span></div>
      </div>

      <div className="mt-6">
        <Field label="Notes (shown on PDF)">
          <Textarea value={values.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Payment terms, milestone reference…" />
        </Field>
      </div>

      <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
        <Button variant="ghost" onClick={() => router.push("/admin/invoices")}>Cancel</Button>
        <Button onClick={submit} loading={saving} disabled={saving}>{saving ? "Saving…" : editMode ? "Save Invoice" : "Create Invoice"}</Button>
      </div>
    </div>
  );
}
