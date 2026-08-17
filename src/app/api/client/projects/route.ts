import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { projectCategories, projectImages, projectMilestones, projects } from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET() {
  try {
    const client = await requireClient();
    const db = await getDb();
    // Ownership enforced at the query level — the client only ever sees their own projects.
    const rows = await db
      .select({
        id: projects.id,
        title: projects.title,
        slug: projects.slug,
        location: projects.location,
        year: projects.year,
        area: projects.area,
        status: projects.status,
        progress: projects.progress,
        description: projects.description,
        heroImage: projects.heroImage,
        timelineText: projects.timelineText,
        categoryName: projectCategories.name,
      })
      .from(projects)
      .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id))
      .where(eq(projects.clientId, client.id))
      .orderBy(asc(projects.createdAt));

    return json({ projects: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
