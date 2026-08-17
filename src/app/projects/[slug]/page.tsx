import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";
import { getDb } from "@/lib/db";
import { projectCategories, projectImages, projectMilestones, projects } from "@/db/schema";
import { GallerySection } from "@/components/GallerySection";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal, Stagger, StaggerItem, SectionHeading } from "@/components/Motion";
import { StatusBadge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const db = await getDb();
  const rows = await db.select().from(projects).where(eq(projects.slug, slug)).limit(1);
  if (rows.length === 0) return { title: "Project not found" };
  return {
    title: rows[0].title,
    description: rows[0].seoDescription ?? rows[0].description?.slice(0, 160) ?? undefined,
    openGraph: { images: rows[0].heroImage ? [rows[0].heroImage] : undefined },
  };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await getDb();

  const rows = await db
    .select({
      project: projects,
      categoryName: projectCategories.name,
      categorySlug: projectCategories.slug,
    })
    .from(projects)
    .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id))
    .where(eq(projects.slug, slug))
    .limit(1);

  if (rows.length === 0 || !rows[0].project.published) notFound();
  const { project, categoryName, categorySlug } = rows[0];

  const [images, milestones, relatedRows] = await Promise.all([
    db.select().from(projectImages).where(eq(projectImages.projectId, project.id)).orderBy(asc(projectImages.sortOrder)),
    db.select().from(projectMilestones).where(eq(projectMilestones.projectId, project.id)).orderBy(asc(projectMilestones.sortOrder)),
    db
      .select({
        id: projects.id,
        slug: projects.slug,
        title: projects.title,
        location: projects.location,
        year: projects.year,
        heroImage: projects.heroImage,
        categoryName: projectCategories.name,
      })
      .from(projects)
      .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id))
      .where(eq(projects.categoryId, project.categoryId ?? ""))
      .limit(4),
  ]);

  const related = relatedRows.filter((r) => r.id !== project.id).slice(0, 3);
  const beforeImage = images.find((i) => i.isBefore) ?? images[1];
  const afterImage = images.find((i) => i.isAfter) ?? images[2];

  const meta: Array<[string, string]> = [
    ["Location", project.location ?? "—"],
    ["Year", project.year ? String(project.year) : "—"],
    ["Area", project.area ?? "—"],
    ["Category", categoryName ?? "—"],
    ["Status", (project.status ?? "—").replace(/_/g, " ")],
    ["Timeline", project.timelineText ?? "—"],
  ];

  return (
    <main className="pt-[72px]">
      {/* Hero */}
      <section className="relative h-[62vh] min-h-[420px] w-full overflow-hidden">
        <img src={project.heroImage ?? "/images/hero-01.jpg"} alt={project.title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" aria-hidden />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
            <Link href="/projects" className="mb-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink/70 transition-colors hover:text-accent">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> All Projects
            </Link>
            <h1 className="serif-display max-w-3xl text-5xl text-ink sm:text-6xl">{project.title}</h1>
          </div>
        </div>
      </section>

      {/* Meta */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden px-5 py-8 sm:grid-cols-3 sm:px-8 lg:grid-cols-6">
          {meta.map(([label, value]) => (
            <div key={label} className="px-2 py-3">
              <p className="eyebrow !text-[10px]">{label}</p>
              <p className="mt-1.5 text-sm font-medium text-ink">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Description + concept */}
      <section className="bg-background">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-24">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow mb-4">The Brief</p>
            <h2 className="serif-display text-3xl text-ink">Project Overview</h2>
            {project.status && (
              <div className="mt-4">
                <StatusBadge status={project.status} />
              </div>
            )}
            {project.budget ? (
              <p className="mt-6 text-sm text-ink-muted">
                Project value · ₹{Math.round((project.budget ?? 0) / 10000000)}.{(Math.round((project.budget ?? 0) / 1000000) % 10)} Cr
              </p>
            ) : null}
          </Reveal>
          <div className="lg:col-span-8">
            <Reveal>
              <p className="text-lg leading-relaxed text-ink">{project.description ?? "Description coming soon."}</p>
            </Reveal>
            {project.concept && (
              <Reveal className="mt-8 border-l-2 border-accent pl-6">
                <p className="eyebrow mb-2">Concept</p>
                <p className="leading-relaxed text-ink-muted">{project.concept}</p>
              </Reveal>
            )}
            {project.scope && (
              <Reveal className="mt-8">
                <p className="eyebrow mb-2">Design Scope</p>
                <p className="leading-relaxed text-ink-muted">{project.scope}</p>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* Gallery */}
      {images.length > 0 && (
        <section className="bg-surface-muted">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
            <SectionHeading eyebrow="Gallery" title="Inside the Project" className="mb-10" />
            <GallerySection
              images={images.map((i) => ({ id: i.id, url: i.url, alt: i.alt, caption: i.caption }))}
            />
          </div>
        </section>
      )}

      {/* Before / After */}
      {beforeImage && afterImage && (
        <section className="bg-surface">
          <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
            <SectionHeading eyebrow="Transformation" title="Before & After" align="center" className="mb-10" />
            <BeforeAfterSlider before={beforeImage.url} after={afterImage.url} alt={project.title} />
          </div>
        </section>
      )}

      {/* Timeline */}
      {milestones.length > 0 && (
        <section className="bg-background">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
            <SectionHeading eyebrow="Methodology" title="Project Journey" className="mb-12" />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Stagger className="contents">
                {milestones.map((m) => (
                  <StaggerItem key={m.id}>
                    <div className="card h-full p-6">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold tracking-[0.25em] text-accent">
                          {String(m.sortOrder + 1).padStart(2, "0")}
                        </span>
                        <StatusBadge status={m.status} />
                      </div>
                      <h3 className="serif-display mt-3 text-xl text-ink">{m.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{m.description}</p>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </div>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <section className="bg-surface-muted">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
            <div className="mb-10 flex items-end justify-between">
              <SectionHeading eyebrow="Continue Exploring" title="Related Projects" />
              <Link href="/projects" className="mb-1 hidden items-center gap-2 text-sm font-medium text-accent hover:text-ink sm:inline-flex">
                All Projects <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <StaggerItem key={r.id}>
                  <ProjectCard project={r} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-ink py-16 text-center text-background">
        <div className="mx-auto max-w-3xl px-5">
          <h2 className="serif-display text-4xl text-background">Have a similar vision in mind?</h2>
          <p className="mx-auto mt-4 max-w-xl text-background/70">
            Every project begins with a conversation. Let&rsquo;s discuss yours.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/consultation" className="inline-flex h-12 items-center rounded-sm bg-accent px-7 text-sm font-medium text-white hover:bg-accent-soft">
              Start a Project
            </Link>
            <Link href="/contact" className="inline-flex h-12 items-center rounded-sm border border-background/30 px-7 text-sm font-medium text-background hover:border-accent">
              Contact the Studio
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
