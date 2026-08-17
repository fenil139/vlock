import { NextRequest } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { projectCategories, projects } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

/**
 * Featured projects management.
 * GET  → ordered list of featured projects (with full data for preview/edit).
 * PUT  → persist the exact ordered list of featured project ids.
 */
export async function GET() {
  try {
    await requireAdmin();
    const db = await getDb();
    const rows = await db
      .select({
        id: projects.id,
        title: projects.title,
        slug: projects.slug,
        location: projects.location,
        year: projects.year,
        heroImage: projects.heroImage,
        featuredOrder: projects.featuredOrder,
        categoryName: projectCategories.name,
      })
      .from(projects)
      .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id))
      .where(eq(projects.featured, true))
      .orderBy(asc(projects.featuredOrder));
    return json({ projects: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

const putSchema = z.object({
  ids: z.array(z.string()).max(12),
});

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const { ids } = putSchema.parse(await req.json());
    const db = await getDb();

    // Clear featured state for every project.
    await db
      .update(projects)
      .set({ featured: false, featuredOrder: null })
      .where(eq(projects.featured, true));

    if (ids.length > 0) {
      for (let i = 0; i < ids.length; i++) {
        await db
          .update(projects)
          .set({ featured: true, featuredOrder: i })
          .where(and(eq(projects.id, ids[i]), eq(projects.published, true)));
      }
    }

    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
