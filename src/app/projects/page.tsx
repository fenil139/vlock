import type { Metadata } from "next";
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { projectCategories, projects } from "@/db/schema";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects",
  description: `Explore the portfolio of ${SITE.fullName} — residential, commercial and hospitality architecture, interiors and turnkey projects in Ahmedabad, India.`,
};

export default async function ProjectsPage() {
  const db = await getDb();
  const [rows, cats] = await Promise.all([
    db
      .select({
        id: projects.id,
        slug: projects.slug,
        title: projects.title,
        location: projects.location,
        year: projects.year,
        heroImage: projects.heroImage,
        coverImage: projects.coverImage,
        description: projects.description,
        categoryName: projectCategories.name,
        categorySlug: projectCategories.slug,
      })
      .from(projects)
      .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id))
      .where(eq(projects.published, true))
      .orderBy(desc(projects.createdAt)),
    db.select().from(projectCategories).orderBy(asc(projectCategories.sortOrder)),
  ]);

  return (
    <main className="pt-[72px]">
      <header className="border-b border-line bg-surface-muted">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="eyebrow mb-4">The Portfolio</p>
          <h1 className="serif-display text-5xl text-ink sm:text-6xl">Projects</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted">
            A selection of architecture, interior and turnkey commissions — from monolithic
            residences to flagship commercial and hospitality spaces.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <ProjectsGrid projects={rows} categories={cats} />
      </div>
    </main>
  );
}
