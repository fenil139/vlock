"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/Badge";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Skeleton, EmptyState } from "@/components/ui/Feedback";
import { formatDate } from "@/lib/utils";

type UserRow = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  role: string;
  status: string;
  emailVerified: boolean;
  avatar?: string | null;
  createdAt?: string | Date | null;
};

const ROLES = ["SUPER_ADMIN", "ADMIN", "DESIGNER", "PROJECT_MANAGER", "CLIENT"];
const EMPTY: Partial<UserRow> = { name: "", email: "", phone: "", company: "", role: "CLIENT", status: "ACTIVE", emailVerified: true };

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [rows, setRows] = useState<UserRow[] | null>(null);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<UserRow | null>(null);
  const [form, setForm] = useState<Partial<UserRow>>(EMPTY);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (roleFilter) sp.set("role", roleFilter);
    const res = await fetch(`/api/admin/users?${sp}`, { cache: "no-store" });
    const data = await res.json();
    setRows(data.users ?? []);
  }, [q, roleFilter]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setForm(EMPTY); setPassword(""); setCreating(true); };
  const openEdit = (u: UserRow) => { setForm(u); setPassword(""); setEditing(u); };

  const save = async () => {
    if ((form.name ?? "").trim().length < 2) return toast("error", "Name is required.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email ?? "")) return toast("error", "A valid email is required.");
    setBusy(true);
    const payload: Record<string, unknown> = {
      name: form.name!.trim(),
      email: form.email!.trim(),
      phone: form.phone ?? null,
      company: form.company ?? null,
      role: form.role,
      status: form.status,
      emailVerified: !!form.emailVerified,
      avatar: form.avatar ?? null,
    };
    if (password) payload.password = password;
    const res = editing
      ? await fetch(`/api/admin/users?id=${editing.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      : await fetch("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setBusy(false);
    if (res.ok) {
      toast("success", editing ? "User updated." : "User created.");
      setEditing(null); setCreating(false); load();
    } else {
      const d = await res.json().catch(() => ({}));
      toast("error", d.error ?? "Could not save user.");
    }
  };

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Team & Access</p>
          <h1 className="serif-display text-4xl text-ink">Users & Roles</h1>
          <p className="mt-2 text-sm text-ink-muted">Manage studio staff and client accounts. Passwords are stored hashed and never shown.</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" aria-hidden /> New User</Button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search users…" className="w-64 pl-9" aria-label="Search users" />
        </div>
        <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="w-44" aria-label="Filter by role">
          <option value="">All roles</option>
          {ROLES.map((r) => <option key={r}>{r}</option>)}
        </Select>
      </div>

      {!rows && <div className="mt-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>}

      {rows && rows.length === 0 && <div className="mt-6"><EmptyState title="No users found" description="Adjust your search, or create a new user." /></div>}

      {rows && rows.length > 0 && (
        <div className="card mt-6 overflow-hidden rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wider text-ink-faint">
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Verified</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((u) => (
                  <tr key={u.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-ink">{u.name}</p>
                      <p className="text-xs text-ink-faint">{u.email}{u.company ? ` · ${u.company}` : ""}</p>
                    </td>
                    <td className="px-5 py-3.5"><span className="rounded-full bg-accent-wash px-2.5 py-1 text-xs font-semibold text-accent">{u.role}</span></td>
                    <td className="px-5 py-3.5"><StatusBadge status={u.status} /></td>
                    <td className="px-5 py-3.5 text-ink-muted">{u.emailVerified ? "Verified" : "Unverified"}</td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(u)} aria-label={`Edit ${u.name}`}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleting(u)} aria-label={`Delete ${u.name}`} disabled={u.role === "SUPER_ADMIN"}><Trash2 className="h-4 w-4 text-danger" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={creating || !!editing} onClose={() => { setCreating(false); setEditing(null); }} title={editing ? `Edit ${editing.name}` : "New User"} size="lg">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" required>
            <Input value={form.name ?? ""} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Full name" />
          </Field>
          <Field label="Email" required>
            <Input type="email" value={form.email ?? ""} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="user@example.com" />
          </Field>
          <Field label="Phone">
            <Input value={form.phone ?? ""} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+91" />
          </Field>
          <Field label="Company">
            <Input value={form.company ?? ""} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} placeholder="Company" />
          </Field>
          <Field label="Role">
            <Select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
              <option>ACTIVE</option><option>INACTIVE</option>
            </Select>
          </Field>
          <Field label="Password" hint={editing ? "Leave blank to keep the current password." : "Default: Vlock@2026 if left blank"}>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
          </Field>
          <div className="flex items-end pb-1">
            <label className="inline-flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={!!form.emailVerified} onChange={(e) => setForm((f) => ({ ...f, emailVerified: e.target.checked }))} className="h-4 w-4 accent-[#A88A5A]" />
              Email verified
            </label>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
          <Button variant="ghost" onClick={() => { setCreating(false); setEditing(null); }}>Cancel</Button>
          <Button onClick={save} loading={busy} disabled={busy}>{busy ? "Saving…" : "Save User"}</Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        loading={busy}
        onConfirm={async () => {
          setBusy(true);
          const res = await fetch(`/api/admin/users?id=${deleting!.id}`, { method: "DELETE" });
          setBusy(false);
          if (res.ok) { toast("success", "User deleted."); setDeleting(null); load(); }
          else toast("error", "Could not delete user.");
        }}
        title="Delete user"
        message={`Delete the user account for "${deleting?.name}"? This cannot be undone.`}
      />
    </div>
  );
}
