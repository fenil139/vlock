"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, FileText, Search, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { ConfirmDialog } from "@/components/ui/Modal";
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
  projectId?: string | null;
  createdAt?: string | Date | null;
};

export default function ClientDocumentsPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Doc[] | null>(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("OTHER");
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<Doc | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/client/documents", { cache: "no-store" });
    const data = await res.json();
    let docs = data.documents ?? [];
    if (q) docs = docs.filter((d: Doc) => d.title.toLowerCase().includes(q.toLowerCase()));
    if (cat) docs = docs.filter((d: Doc) => d.category === cat);
    setRows(docs);
  }, [q, cat]);

  useEffect(() => { load(); }, [load]);

  const upload = async () => {
    if (!file) return toast("error", "Choose a file to upload.");
    if (title.trim().length < 2) return toast("error", "Enter a document title.");
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("title", title.trim());
    fd.append("category", category);
    const res = await fetch("/api/client/documents", { method: "POST", body: fd });
    setUploading(false);
    if (res.ok) {
      toast("success", "Document uploaded successfully.");
      setFile(null);
      setTitle("");
      load();
    } else {
      const d = await res.json().catch(() => ({}));
      toast("error", d.error ?? "Upload failed.");
    }
  };

  return (
    <div className="p-5 sm:p-8">
      <p className="eyebrow mb-2">Client Portal</p>
      <h1 className="serif-display text-4xl text-ink">My Documents</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Contracts, quotations, plans and reports shared by the studio — plus any files you upload.
      </p>

      <div className="card mt-6 rounded-lg p-5">
        <h2 className="eyebrow mb-4">Upload a Document</h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-dashed border-line px-4 py-2.5 text-sm text-ink-muted transition-colors hover:border-accent hover:text-accent">
            <Upload className="h-4 w-4" aria-hidden />
            {file ? file.name : "Choose file"}
            <input
              type="file"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.jpg,.jpeg,.png,.webp"
            />
          </label>
          <Field label="Title">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Site photos — January" className="w-64" />
          </Field>
          <Field label="Category">
            <Select value={category} onChange={(e) => setCategory(e.target.value)} className="w-40">
              {DOCUMENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Button onClick={upload} loading={uploading} disabled={uploading || !file}>
            {uploading ? "Uploading…" : "Upload"}
          </Button>
        </div>
        {file && <p className="mt-2 text-xs text-ink-faint">{formatFileSize(file.size)} · PDF, Office, ZIP and image files up to 25 MB</p>}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search documents…" className="w-64 pl-9" aria-label="Search documents" />
        </div>
        <Select value={cat} onChange={(e) => setCat(e.target.value)} className="w-44" aria-label="Filter by category">
          <option value="">All categories</option>
          {DOCUMENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </div>

      {!rows && <div className="mt-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>}

      {rows && rows.length === 0 && (
        <div className="mt-6">
          <EmptyState
            title="No project documents are available yet."
            description="Documents shared by the studio and your own uploads will appear here."
          />
        </div>
      )}

      {rows && rows.length > 0 && (
        <div className="card mt-6 overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3 font-semibold">Document</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Size</th>
                  <th className="px-5 py-3 font-semibold">Uploaded</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((d) => (
                  <tr key={d.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-3.5">
                      <p className="inline-flex items-center gap-2 font-medium text-ink">
                        <FileText className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                        {d.title}
                      </p>
                      {d.uploadedBy === "CLIENT" && <span className="ml-2 rounded-full bg-accent-wash px-2 py-0.5 text-[10px] font-semibold text-accent">You uploaded</span>}
                    </td>
                    <td className="px-5 py-3.5"><span className="rounded-full bg-surface-deep px-2.5 py-1 text-xs text-ink-muted">{d.category}</span></td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">{d.fileType?.split("/").pop()?.toUpperCase() ?? "FILE"}</td>
                    <td className="px-5 py-3.5 text-ink-faint">{formatFileSize(d.fileSize)}</td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">{formatDate(d.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <a href={d.fileUrl} target="_blank" rel="noopener noreferrer" download title="Download">
                          <Button variant="ghost" size="sm" aria-label={`Download ${d.title}`}><Download className="h-4 w-4" /></Button>
                        </a>
                        {d.uploadedBy === "CLIENT" && (
                          <Button variant="ghost" size="sm" onClick={() => setDeleting(d)} aria-label={`Delete ${d.title}`}><Trash2 className="h-4 w-4 text-danger" /></Button>
                        )}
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
          const res = await fetch(`/api/client/documents/${deleting!.id}`, { method: "DELETE" });
          setBusy(false);
          if (res.ok) { toast("success", "Document deleted."); setDeleting(null); load(); }
          else toast("error", "Could not delete document.");
        }}
        title="Delete document"
        message={`Delete "${deleting?.title}"? This cannot be undone.`}
      />
    </div>
  );
}
