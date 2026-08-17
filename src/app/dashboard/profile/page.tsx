"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Feedback";
import { useSession } from "@/components/admin/auth";

export default function ClientProfilePage() {
  const { user, reload } = useSession();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", phone: "", company: "" });
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({ name: user.name ?? "", phone: "", company: user.company ?? "" });
    setLoading(false);
  }, [user]);

  const load = useCallback(async () => {
    const res = await fetch("/api/client/profile", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setForm({ name: data.user?.name ?? "", phone: data.user?.phone ?? "", company: data.user?.company ?? "" });
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast("error", "Please enter your name.");
    setSaving(true);
    const payload: Record<string, unknown> = {
      name: form.name.trim(),
      phone: form.phone || null,
      company: form.company || null,
    };
    if (password) payload.password = password;
    const res = await fetch("/api/client/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (res.ok) {
      toast("success", password ? "Profile and password updated." : "Profile updated.");
      setPassword("");
      reload();
    } else {
      const d = await res.json().catch(() => ({}));
      toast("error", d.error ?? "Could not save profile.");
    }
  };

  return (
    <div className="p-5 sm:p-8">
      <p className="eyebrow mb-2">Client Portal</p>
      <h1 className="serif-display text-4xl text-ink">My Profile</h1>
      <p className="mt-2 text-sm text-ink-muted">Update your contact details and password.</p>

      {loading ? (
        <Skeleton className="mt-8 h-80 w-full max-w-xl" />
      ) : (
        <form onSubmit={save} className="card mt-8 max-w-xl rounded-lg p-6 sm:p-8">
          <div className="space-y-5">
            <Field label="Full Name" required>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </Field>
            <Field label="Email" hint="Contact the studio to change your email.">
              <Input value={user?.email ?? ""} disabled />
            </Field>
            <Field label="Phone">
              <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+91" />
            </Field>
            <Field label="Company">
              <Input value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} placeholder="Company" />
            </Field>
            <Field label="New Password" hint="Leave blank to keep your current password. Minimum 8 characters.">
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
            </Field>
            <div className="flex justify-end border-t border-line pt-5">
              <Button type="submit" loading={saving} disabled={saving}>{saving ? "Saving…" : "Save Profile"}</Button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
