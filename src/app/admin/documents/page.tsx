"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Plus, Search, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { DOCUMENT_CATEGORIES } from "@/lib/constants";
import { formatDate, formatFileSize } from "@/lib/utils";

type Doc = {
  id: string;
  title: string;
  category: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  uploadedBy: string;
  createdAt?: string | Date | null;
  clientName?: string | null;
  clientId?: string | null;
  projectTitle?: string | null;
  projectId?: string | null;
};

export default function AdminDocumentsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Doc[] | null>(null);
  const [q, setQ] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [clients, setClients] = useState<Array<{ id: string; name: string }>>([]);
  const [projects, setProjects] = useState<Array<{ id: string; title: string }>>([]);
  const [form, setForm] = useState({ title: "", category: "CONTRACT", clientId: "", projectId: "" });
  const [deleting, setDeleting] = useState<Doc | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (catFilter) sp.set("category", catFilter);
    const res = await fetch(`/api/admin/documents?${sp}`, { cache: "no-store" });
    const data = await res.json();
    setRows(data.documents ?? []);
  }, [q, catFilter]);

  useEffect(() => {
    load();
    Promise.all([
      fetch("/api/admin/clients").then((r) => r.json()),
      fetch("/api/admin/projects?pageSize=100").then((r) => r.json()),
    ]).then(([c, p]) => {
      setClients(c.clients ?? []);
      setProjects(p.projects ?? []);
    });
  }, [load]);

  const doUpload = async () => {
    if (!file) return toast("error", "Choose a file to upload.");
    if (form.title.trim().length < 2) return toast("error", "Enter a document title.");
    if (!form.clientId) return toast("error", "Select the client this document belongs to.");
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("title", form.title);
    fd.append("category", form.category);
    fd.append("clientId", form.clientId);
    if (form.projectId) fd.append("projectId", form.projectId);
    const res = await fetch("/api/admin/documents", { method: "POST", body: fd });
    setUploading(false);
    if (res.ok) {
      toast("success", "Document uploaded.");
      setFile(null);
      setForm({ title: "", category: "CONTRACT", clientId: "", projectId: "" });
      load();
    } else {
      const d = await res.json().catch(() => ({}));
      toast("error", d.error ?? "Upload failed.");
    }
  };

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Client Files</p>
          <h1 className="serif-display text-4xl text-ink">Documents</h1>
          <p className="mt-2 text-sm text-ink-muted">Contracts, quotations, plans and reports shared with clients.</p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-ink px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-accent">
          <Plus className="h-4 w-4" aria-hidden /> Upload Document
          <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.jpg,.jpeg,.png,.webp" />
        </label>
      </div>

      {file && (
        <div className="card mt-4 flex flex-col gap-4 rounded-lg p-5 sm:flex-row sm:items-end">
          <p className="flex-1 truncate text-sm text-ink">
            <Upload className="mr-2 inline h-4 w-4 text-accent" aria-hidden />
            {file.name} · {formatFileSize(file.size)}
          </p>
          <Field label="Title">
            <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Design & Build Agreement" className="w-56" />
          </Field>
          <Field label="Category">
            <Select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="w-40">
              {DOCUMENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Client">
            <Select value={form.clientId} onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value }))} className="w-44">
              <option value="">Select client…</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Project (optional)">
            <Select value={form.projectId} onChange={(e) => setForm((f) => ({ ...f, projectId: e.target.value }))} className="w-44">
              <option value="">No project</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </Select>
          </Field>
          <Button onClick={doUpload} loading={uploading} disabled={uploading}>{uploading ? "Uploading…" : "Upload"}</Button>
          <Button variant="ghost" onClick={() => setFile(null)}>Cancel</Button>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search documents…" className="w-64 pl-9" aria-label="Search documents" />
        </div>
        <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="w-44" aria-label="Filter by category">
          <option value="">All categories</option>
          {DOCUMENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </div>

      {!rows && <div className="mt-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>}

      {rows && rows.length === 0 && <div className="mt-6"><EmptyState title="No documents found" description="Upload documents to share them with clients." /></div>}

      {rows && rows.length > 0 && (
        <div className="card mt-6 overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3 font-semibold">Document</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Client</th>
                  <th className="px-5 py-3 font-semibold">Project</th>
                  <th className="px-5 py-3 font-semibold">Size</th>
                  <th className="px-5 py-3 font-semibold">Uploaded</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((d) => (
                  <tr key={d.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">{d.title}</p>
                      <p className="text-xs text-ink-faint">{d.fileType?.split("/").pop()?.toUpperCase() ?? "FILE"}</p>
                    </td>
                    <td className="px-5 py-3.5"><span className="rounded-full bg-surface-deep px-2.5 py-1 text-xs text-ink-muted">{d.category}</span></td>
                    <td className="px-5 py-3.5 text-ink-muted">{d.clientName ?? "—"}</td>
                    <td className="px-5 py-3.5 text-ink-muted">{d.projectTitle ?? "—"}</td>
                    <td className="px-5 py-3.5 text-ink-faint">{formatFileSize(d.fileSize)}</td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">{formatDate(d.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" title="Download" download>
                          <Button variant="ghost" size="sm" aria-label={`Download ${d.title}`}><Download className="h-4 w-4" /></Button>
                        </a>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(d)} aria-label={`Delete ${d.title}`}><Trash2 className="h-4 w-4 text-danger" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        loading={busy}
        onConfirm={async () => {
          setBusy(true);
          const res = await fetch(`/api/admin/documents?id=${deleting!.id}`, { method: "DELETE" });
          setBusy(false);
          if (res.ok) { toast("success", "Document deleted."); setDeleting(null); load(); }
          else toast("error", "Could not delete document.");
        }}
        title="Delete document"
        message={`Delete "${deleting?.title}"? It will no longer be available to the client.`}
      />
    </div>
  );
}
