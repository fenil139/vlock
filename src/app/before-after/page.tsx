import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { projectImages, projects } from "@/db/schema";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { SectionHeading } from "@/components/Motion";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Before & After",
  description: `Transformations by ${SITE.fullName} — slide the divider to compare spaces before and after our architecture, interiors and construction work.`,
};

export default async function BeforeAfterPage() {
  const db = await getDb();
  const rows = await db
    .select({
      id: projectImages.id,
      url: projectImages.url,
      isBefore: projectImages.isBefore,
      isAfter: projectImages.isAfter,
      projectId: projectImages.projectId,
      projectTitle: projects.title,
      projectSlug: projects.slug,
    })
    .from(projectImages)
    .leftJoin(projects, eq(projectImages.projectId, projects.id))
    .orderBy(asc(projectImages.sortOrder));

  // Group before/after pairs per project.
  const groups = new Map<string, { title: string; before?: string; after?: string }>();
  for (const r of rows) {
    const g = groups.get(r.projectId) ?? { title: r.projectTitle ?? "Project" };
    if (r.isBefore) g.before = r.url;
    if (r.isAfter) g.after = r.url;
    if (!g.before) g.before = r.url;
    groups.set(r.projectId, g);
  }
  const pairs = Array.from(groups.values()).filter((g) => g.before && g.after);

  return (
    <main className="pt-[72px]">
      <header className="border-b border-line bg-surface-muted">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="eyebrow mb-4">Transformations</p>
          <h1 className="serif-display text-5xl text-ink sm:text-6xl">Before & After</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted">
            Drag the divider to reveal the transformation. Every space below was designed and
            delivered by {SITE.fullName}.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
        {pairs.length === 0 ? (
          <p className="rounded-sm border border-dashed border-line bg-surface-muted/60 px-6 py-16 text-center text-sm text-ink-muted">
            Before & after imagery is being prepared — please check back soon.
          </p>
        ) : (
          <div className="space-y-16">
            {pairs.map((g, i) => (
              <div key={i}>
                <SectionHeading eyebrow={`Transformation ${String(i + 1).padStart(2, "0")}`} title={g.title} className="mb-6" />
                <BeforeAfterSlider before={g.before!} after={g.after!} alt={g.title} />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
