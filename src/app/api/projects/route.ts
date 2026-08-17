import { NextRequest } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { projectCategories, projects } from "@/db/schema";
import { handleApiError, json } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const category = sp.get("category");
    const featured = sp.get("featured");
    const limit = Math.min(Number(sp.get("limit") ?? 100), 100);

    const db = await getDb();
    const conditions = [eq(projects.published, true)];
    if (featured === "true") conditions.push(eq(projects.featured, true));
    if (category) conditions.push(eq(projectCategories.slug, category));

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
        coverImage: projects.coverImage,
        featured: projects.featured,
        featuredOrder: projects.featuredOrder,
        categoryId: projects.categoryId,
        categoryName: projectCategories.name,
        categorySlug: projectCategories.slug,
      })
      .from(projects)
      .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id))
      .where(and(...conditions))
      .orderBy(featured === "true" ? projects.featuredOrder : desc(projects.createdAt))
      .limit(limit);

    const cats = await db.select().from(projectCategories).orderBy(projectCategories.sortOrder);

    return json({ projects: rows, categories: cats });
  } catch (err) {
    return handleApiError(err);
  }
}
