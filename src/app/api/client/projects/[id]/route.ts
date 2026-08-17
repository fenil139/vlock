import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { projectImages, projectMilestones, projects } from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

/**
 * Client project detail + full timeline.
 * Ownership: the project must belong to the authenticated client.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const client = await requireClient();
    const { id } = await params;
    const db = await getDb();

    const rows = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
    if (rows.length === 0 || rows[0].clientId !== client.id) {
      return json({ error: "Project not found." }, 404);
    }
    const project = rows[0];

    const [images, milestones] = await Promise.all([
      db.select().from(projectImages).where(eq(projectImages.projectId, project.id)).orderBy(asc(projectImages.sortOrder)),
      db
        .select()
        .from(projectMilestones)
        .where(eq(projectMilestones.projectId, project.id))
        .orderBy(asc(projectMilestones.sortOrder)),
    ]);

    return json({ project, images, milestones });
  } catch (err) {
    return handleApiError(err);
  }
}
