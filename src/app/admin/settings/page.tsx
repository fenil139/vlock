"use client";

import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Feedback";
import { ImageUploader } from "@/components/admin/ImageUploader";

type SiteSettings = {
  tagline?: string;
  contactEmail?: string;
  contactPhone?: string;
  businessHours?: string;
  heroImage?: string;
  social?: { instagram?: string; linkedin?: string; behance?: string };
};

const EMPTY: SiteSettings = { tagline: "", contactEmail: "", contactPhone: "", businessHours: "", heroImage: "", social: {} };

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [form, setForm] = useState<SiteSettings>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/settings", { cache: "no-store" });
    const data = await res.json();
    const site = data.settings?.site ?? EMPTY;
    setForm({ ...EMPTY, ...site, social: { ...EMPTY.social, ...(site.social ?? {}) } });
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) toast("success", "Settings saved.");
    else toast("error", "Could not save settings.");
  };

  return (
    <div className="p-5 sm:p-8">
      <p className="eyebrow mb-2">Site Configuration</p>
      <h1 className="serif-display text-4xl text-ink">Settings</h1>
      <p className="mt-2 max-w-xl text-sm text-ink-muted">
        Studio-wide configuration. The registered address and map location are fixed official details
        and cannot be changed here.
      </p>

      {loading ? (
        <Skeleton className="mt-8 h-80 w-full" />
      ) : (
        <div className="card mt-8 max-w-3xl rounded-lg p-6 sm:p-8">
          <div className="grid gap-5">
            <Field label="Tagline">
              <Input value={form.tagline ?? ""} onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))} placeholder="Transforming spaces…" />
            </Field>
            <Field label="Contact Email" hint="Shown on the contact page only when configured.">
              <Input type="email" value={form.contactEmail ?? ""} onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))} placeholder="studio@vlock.in" />
            </Field>
            <Field label="Contact Phone">
              <Input value={form.contactPhone ?? ""} onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))} placeholder="+91 98XXX XXXXX" />
            </Field>
            <Field label="Business Hours">
              <Input value={form.businessHours ?? ""} onChange={(e) => setForm((f) => ({ ...f, businessHours: e.target.value }))} placeholder="Mon – Sat: 10:00 – 19:00" />
            </Field>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">Hero Image</p>
              <ImageUploader value={form.heroImage} onChange={(u) => setForm((f) => ({ ...f, heroImage: u ?? "" }))} label="Hero" />
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Instagram">
                <Input value={form.social?.instagram ?? ""} onChange={(e) => setForm((f) => ({ ...f, social: { ...f.social, instagram: e.target.value } }))} placeholder="https://instagram.com/…" />
              </Field>
              <Field label="LinkedIn">
                <Input value={form.social?.linkedin ?? ""} onChange={(e) => setForm((f) => ({ ...f, social: { ...f.social, linkedin: e.target.value } }))} placeholder="https://linkedin.com/…" />
              </Field>
              <Field label="Behance">
                <Input value={form.social?.behance ?? ""} onChange={(e) => setForm((f) => ({ ...f, social: { ...f.social, behance: e.target.value } }))} placeholder="https://behance.net/…" />
              </Field>
            </div>
            <div className="flex justify-end border-t border-line pt-5">
              <Button onClick={save} loading={saving} disabled={saving}>{saving ? "Saving…" : "Save Settings"}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
