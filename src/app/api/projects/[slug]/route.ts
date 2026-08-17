import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { projectCategories, projectImages, projectMilestones, projects, services } from "@/db/schema";
import { handleApiError, json } from "@/lib/api";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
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

    if (rows.length === 0 || !rows[0].project.published) {
      return json({ error: "Project not found." }, 404);
    }

    const { project, categoryName, categorySlug } = rows[0];

    const [images, milestones, related, allServices] = await Promise.all([
      db
        .select()
        .from(projectImages)
        .where(eq(projectImages.projectId, project.id))
        .orderBy(asc(projectImages.sortOrder)),
      db
        .select()
        .from(projectMilestones)
        .where(eq(projectMilestones.projectId, project.id))
        .orderBy(asc(projectMilestones.sortOrder)),
      db
        .select({
          id: projects.id,
          title: projects.title,
          slug: projects.slug,
          heroImage: projects.heroImage,
          location: projects.location,
          year: projects.year,
          categoryId: projects.categoryId,
        })
        .from(projects)
        .where(eq(projects.categoryId, project.categoryId ?? ""))
        .limit(4),
      db.select().from(services).where(eq(services.published, true)),
    ]);

    return json({
      project,
      categoryName,
      categorySlug,
      images,
      milestones,
      related: related.filter((r) => r.id !== project.id).slice(0, 3),
      services: allServices,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
