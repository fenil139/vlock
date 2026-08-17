import { NextRequest } from "next/server";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { projectCategories, projects, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

const projectSchema = z.object({
  title: z.string().min(2, "Title is required."),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and dashes."),
  categoryId: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  year: z.coerce.number().int().optional().nullable(),
  area: z.string().optional().nullable(),
  status: z.string().optional().default("CONCEPT"),
  progress: z.coerce.number().min(0).max(100).optional().default(0),
  scope: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  concept: z.string().optional().nullable(),
  featured: z.boolean().optional().default(false),
  heroImage: z.string().optional().nullable(),
  coverImage: z.string().optional().nullable(),
  floorPlanImage: z.string().optional().nullable(),
  videoUrl: z.string().optional().nullable(),
  clientId: z.string().optional().nullable(),
  budget: z.coerce.number().optional().nullable(),
  timelineText: z.string().optional().nullable(),
  team: z.array(z.object({ name: z.string(), role: z.string() })).optional().default([]),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  published: z.boolean().optional().default(true),
});

export function compact<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) if (v !== undefined && v !== null) out[k] = v;
  return out as Partial<T>;
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const sp = req.nextUrl.searchParams;
    const q = sp.get("q")?.trim() ?? "";
    const status = sp.get("status");
    const category = sp.get("category");
    const featured = sp.get("featured");
    const page = Math.max(1, Number(sp.get("page") ?? 1));
    const pageSize = Math.min(50, Math.max(5, Number(sp.get("pageSize") ?? 12)));

    const db = await getDb();
    const conditions = [];
    if (q) conditions.push(or(ilike(projects.title, `%${q}%`), ilike(projects.location, `%${q}%`)));
    if (status) conditions.push(eq(projects.status, status));
    if (category) conditions.push(eq(projects.categoryId, category));
    if (featured === "true") conditions.push(eq(projects.featured, true));
    if (featured === "false") conditions.push(eq(projects.featured, false));

    const where = conditions.length ? and(...conditions) : undefined;

    const [rows, totalArr] = await Promise.all([
      db
        .select({
          id: projects.id,
          title: projects.title,
          slug: projects.slug,
          status: projects.status,
          progress: projects.progress,
          featured: projects.featured,
          featuredOrder: projects.featuredOrder,
          location: projects.location,
          year: projects.year,
          heroImage: projects.heroImage,
          createdAt: projects.createdAt,
          categoryName: projectCategories.name,
          clientName: users.name,
        })
        .from(projects)
        .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id))
        .leftJoin(users, eq(projects.clientId, users.id))
        .where(where)
        .orderBy(desc(projects.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      db.select({ n: sql<number>`count(*)` }).from(projects).where(where),
    ]);

    const [cats, clients, statuses] = await Promise.all([
      db.select().from(projectCategories).orderBy(asc(projectCategories.sortOrder)),
      db
        .select({ id: users.id, name: users.name, email: users.email })
        .from(users)
        .where(eq(users.role, "CLIENT"))
        .orderBy(users.name),
      db.select({ status: projects.status, n: sql<number>`count(*)` }).from(projects).groupBy(projects.status),
    ]);

    return json({
      projects: rows,
      total: Number(totalArr[0]?.n ?? 0),
      page,
      pageSize,
      categories: cats,
      clients,
      statuses,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = projectSchema.parse(await req.json());
    const db = await getDb();

    const slug = parsed.slug || parsed.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const values = compact({ ...parsed, slug });

    const created = await db
      .insert(projects)
      .values(values as typeof projects.$inferInsert)
      .returning();
    return json({ project: created[0] }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
