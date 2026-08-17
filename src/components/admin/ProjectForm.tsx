"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, GripVertical, Plus, X } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { slugify } from "@/lib/utils";

type ProjectDraft = {
  title: string;
  slug: string;
  categoryId: string;
  clientId: string;
  location: string;
  year: string;
  area: string;
  timelineText: string;
  status: string;
  progress: number;
  published: boolean;
  featured: boolean;
  budget: string;
  scope: string;
  description: string;
  concept: string;
  heroImage: string;
  coverImage: string;
  floorPlanImage: string;
  videoUrl: string;
  seoTitle: string;
  seoDescription: string;
};

const TABS = [
  "Basic",
  "Location & Metadata",
  "Description",
  "Project Status",
  "Images",
  "Gallery",
  "Budget & Timeline",
  "Featured & SEO",
] as const;

type GalleryItem = {
  key: string;
  url: string;
  alt: string;
  caption: string;
  sortOrder: number;
  isBefore: boolean;
  isAfter: boolean;
};

export function ProjectForm({
  initial,
  categories,
  clients,
  existingGallery = [],
}: {
  initial: ProjectDraft;
  categories: Array<{ id: string; name: string }>;
  clients: Array<{ id: string; name: string }>;
  existingGallery?: Array<{ id?: string; url: string; alt?: string; caption?: string; sortOrder?: number; isBefore?: boolean; isAfter?: boolean }>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const editMode = pathname.includes("/edit");
  const { toast } = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Basic");
  const [values, setValues] = useState<ProjectDraft>(initial);
  const [gallery, setGallery] = useState<GalleryItem[]>(
    existingGallery.map((g, i) => ({
      key: g.id ?? `existing-${i}`,
      url: g.url,
      alt: g.alt ?? "",
      caption: g.caption ?? "",
      sortOrder: g.sortOrder ?? i,
      isBefore: g.isBefore ?? false,
      isAfter: g.isAfter ?? false,
    }))
  );
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof ProjectDraft>(key: K, value: ProjectDraft[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const addGallery = () =>
    setGallery((g) => [...g, { key: `new-${Date.now()}`, url: "", alt: "", caption: "", sortOrder: g.length, isBefore: false, isAfter: false }]);

  const move = (key: string, dir: -1 | 1) =>
    setGallery((g) => {
      const i = g.findIndex((x) => x.key === key);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= g.length) return g;
      const next = [...g];
      [next[i], next[j]] = [next[j], next[i]];
      return next.map((x, idx) => ({ ...x, sortOrder: idx }));
    });

  const submit = async () => {
    if (values.title.trim().length < 2) {
      toast("error", "Please enter a project title.");
      setTab("Basic");
      return;
    }
    const slug = values.slug || slugify(values.title);
    setSaving(true);

    const payload = {
      title: values.title,
      slug,
      categoryId: values.categoryId || null,
      clientId: values.clientId || null,
      location: values.location || null,
      year: values.year ? Number(values.year) : null,
      area: values.area || null,
      timelineText: values.timelineText || null,
      status: values.status,
      progress: Number(values.progress),
      published: values.published,
      featured: values.featured,
      budget: values.budget ? Number(values.budget) : null,
      scope: values.scope || null,
      description: values.description || null,
      concept: values.concept || null,
      heroImage: values.heroImage || null,
      coverImage: values.coverImage || null,
      floorPlanImage: values.floorPlanImage || null,
      videoUrl: values.videoUrl || null,
      seoTitle: values.seoTitle || null,
      seoDescription: values.seoDescription || null,
      gallery: gallery
        .filter((g) => g.url)
        .map((g, i) => ({
          url: g.url,
          alt: g.alt,
          caption: g.caption,
          sortOrder: i,
          isBefore: g.isBefore,
          isAfter: g.isAfter,
        })),
    };

    const url = editMode ? `/api/admin/projects/${pathname.split("/")[3]}` : "/api/admin/projects";
    const method = editMode ? "PATCH" : "POST";

    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setSaving(false);
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      toast("success", editMode ? "Project updated successfully." : "Project created successfully.");
      router.push("/admin/projects");
      router.refresh();
    } else {
      toast("error", data.error ?? "Could not save project.");
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              tab === t ? "bg-ink text-background" : "border border-line text-ink-muted hover:border-accent hover:text-accent"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="card rounded-lg p-6 sm:p-8">
        {tab === "Basic" && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Project Title" required>
              <Input value={values.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. The Monolith House" />
            </Field>
            <Field label="Slug" hint={!values.slug && values.title ? `Auto: ${slugify(values.title)}` : undefined}>
              <Input value={values.slug} onChange={(e) => set("slug", e.target.value)} placeholder="the-monolith-house" />
            </Field>
            <Field label="Category">
              <Select value={values.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </Field>
            <Field label="Client">
              <Select value={values.clientId} onChange={(e) => set("clientId", e.target.value)}>
                <option value="">No client linked</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </Field>
          </div>
        )}

        {tab === "Location & Metadata" && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Location">
              <Input value={values.location} onChange={(e) => set("location", e.target.value)} placeholder="Bopal, Ahmedabad" />
            </Field>
            <Field label="Year">
              <Input type="number" value={values.year} onChange={(e) => set("year", e.target.value)} placeholder="2026" />
            </Field>
            <Field label="Area">
              <Input value={values.area} onChange={(e) => set("area", e.target.value)} placeholder="6,400 sq.ft" />
            </Field>
            <Field label="Timeline Text">
              <Input value={values.timelineText} onChange={(e) => set("timelineText", e.target.value)} placeholder="14 months" />
            </Field>
          </div>
        )}

        {tab === "Description" && (
          <div className="space-y-5">
            <Field label="Design Scope">
              <Textarea value={values.scope} onChange={(e) => set("scope", e.target.value)} placeholder="Full turnkey architectural design, interiors and construction…" />
            </Field>
            <Field label="Description">
              <Textarea className="min-h-[140px]" value={values.description} onChange={(e) => set("description", e.target.value)} placeholder="Public project description…" />
            </Field>
            <Field label="Concept">
              <Textarea value={values.concept} onChange={(e) => set("concept", e.target.value)} placeholder="Design concept narrative…" />
            </Field>
          </div>
        )}

        {tab === "Project Status" && (
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Status">
                <Select value={values.status} onChange={(e) => set("status", e.target.value)}>
                  {["CONCEPT", "DESIGN", "APPROVED", "CONSTRUCTION", "FINISHING", "HANDED_OVER"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              </Field>
              <Field label={`Progress — ${values.progress}%`}>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={values.progress}
                  onChange={(e) => set("progress", Number(e.target.value))}
                  className="mt-3 w-full accent-[#A88A5A]"
                  aria-label="Project progress percentage"
                />
              </Field>
            </div>
            <div className="flex gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-ink">
                <input type="checkbox" checked={values.published} onChange={(e) => set("published", e.target.checked)} className="h-4 w-4 accent-[#A88A5A]" />
                Published (visible on the public site)
              </label>
            </div>
          </div>
        )}

        {tab === "Images" && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">Hero Image</p>
              <ImageUploader value={values.heroImage} onChange={(u) => set("heroImage", u ?? "")} label="Hero" />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">Cover Image</p>
              <ImageUploader value={values.coverImage} onChange={(u) => set("coverImage", u ?? "")} label="Cover" />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">Floor Plan Image</p>
              <ImageUploader value={values.floorPlanImage} onChange={(u) => set("floorPlanImage", u ?? "")} label="Floor Plan" aspect="aspect-[4/3]" />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <Field label="Video URL (optional)">
                <Input value={values.videoUrl} onChange={(e) => set("videoUrl", e.target.value)} placeholder="https://youtube.com/… or .mp4" />
              </Field>
            </div>
          </div>
        )}

        {tab === "Gallery" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-muted">Order the gallery — first item is used as the hero preview.</p>
              <Button type="button" variant="outline" size="sm" onClick={addGallery}>
                <Plus className="h-4 w-4" aria-hidden /> Add Image
              </Button>
            </div>
            {gallery.length === 0 && (
              <p className="rounded-sm border border-dashed border-line px-4 py-10 text-center text-sm text-ink-faint">
                No gallery images yet. Add images to showcase the project.
              </p>
            )}
            {gallery.map((g, i) => (
              <div key={g.key} className="flex flex-col gap-4 rounded-sm border border-line p-4 sm:flex-row">
                <div className="flex items-center gap-2">
                  <GripVertical className="h-4 w-4 text-ink-faint" aria-hidden />
                  <div className="w-24">
                    <ImageUploader value={g.url} onChange={(u) => setGallery((gs) => gs.map((x) => (x.key === g.key ? { ...x, url: u ?? "" } : x)))} label={`Image ${i + 1}`} aspect="aspect-square" />
                  </div>
                </div>
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <Field label="Alt Text">
                    <Input value={g.alt} onChange={(e) => setGallery((gs) => gs.map((x) => (x.key === g.key ? { ...x, alt: e.target.value } : x)))} />
                  </Field>
                  <Field label="Caption">
                    <Input value={g.caption} onChange={(e) => setGallery((gs) => gs.map((x) => (x.key === g.key ? { ...x, caption: e.target.value } : x)))} />
                  </Field>
                  <label className="inline-flex items-center gap-2 text-sm text-ink">
                    <input type="checkbox" checked={g.isBefore} onChange={(e) => setGallery((gs) => gs.map((x) => (x.key === g.key ? { ...x, isBefore: e.target.checked } : x)))} className="h-4 w-4 accent-[#A88A5A]" />
                    Before image
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-ink">
                    <input type="checkbox" checked={g.isAfter} onChange={(e) => setGallery((gs) => gs.map((x) => (x.key === g.key ? { ...x, isAfter: e.target.checked } : x)))} className="h-4 w-4 accent-[#A88A5A]" />
                    After image
                  </label>
                </div>
                <div className="flex items-center gap-1 self-end sm:self-center">
                  <Button variant="ghost" size="sm" onClick={() => move(g.key, -1)} disabled={i === 0} aria-label="Move up">↑</Button>
                  <Button variant="ghost" size="sm" onClick={() => move(g.key, 1)} disabled={i === gallery.length - 1} aria-label="Move down">↓</Button>
                  <Button variant="ghost" size="sm" onClick={() => setGallery((gs) => gs.filter((x) => x.key !== g.key))} aria-label="Remove image">
                    <X className="h-4 w-4 text-danger" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "Budget & Timeline" && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Budget (INR)" hint="Total project value in rupees">
              <Input type="number" value={values.budget} onChange={(e) => set("budget", e.target.value)} placeholder="48000000" />
            </Field>
            <Field label="Timeline">
              <Input value={values.timelineText} onChange={(e) => set("timelineText", e.target.value)} placeholder="14 months" />
            </Field>
          </div>
        )}

        {tab === "Featured & SEO" && (
          <div className="space-y-6">
            <label className="inline-flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={values.featured} onChange={(e) => set("featured", e.target.checked)} className="h-4 w-4 accent-[#A88A5A]" />
              Feature this project on the homepage
            </label>
            <div className="grid gap-5">
              <Field label="SEO Title">
                <Input value={values.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} placeholder="Project SEO title" />
              </Field>
              <Field label="SEO Description">
                <Textarea value={values.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} placeholder="Search description…" />
              </Field>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
          <Button variant="ghost" onClick={() => setTab(TABS[Math.max(0, TABS.indexOf(tab) - 1)])} disabled={tab === TABS[0]}>
            <ArrowLeft className="h-4 w-4" aria-hidden /> Previous
          </Button>
          {tab !== TABS[TABS.length - 1] ? (
            <Button variant="outline" onClick={() => setTab(TABS[Math.min(TABS.length - 1, TABS.indexOf(tab) + 1)])}>
              Next <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          ) : (
            <Button onClick={submit} loading={saving} disabled={saving}>
              {saving ? "Saving…" : "Save Project"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
