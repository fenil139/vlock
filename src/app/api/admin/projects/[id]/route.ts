import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { projectImages, projectMilestones, projects } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";
import { compact } from "../route";

const projectSchema = z.object({
  title: z.string().min(2).optional(),
  slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  categoryId: z.string().optional().nullable(),
  location: z.string().optional().nullable(),
  year: z.coerce.number().int().optional().nullable(),
  area: z.string().optional().nullable(),
  status: z.string().optional(),
  progress: z.coerce.number().min(0).max(100).optional(),
  scope: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  concept: z.string().optional().nullable(),
  featured: z.boolean().optional(),
  featuredOrder: z.coerce.number().int().optional().nullable(),
  heroImage: z.string().optional().nullable(),
  coverImage: z.string().optional().nullable(),
  floorPlanImage: z.string().optional().nullable(),
  videoUrl: z.string().optional().nullable(),
  clientId: z.string().optional().nullable(),
  budget: z.coerce.number().optional().nullable(),
  timelineText: z.string().optional().nullable(),
  team: z.array(z.object({ name: z.string(), role: z.string() })).optional(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  published: z.boolean().optional(),
  gallery: z
    .array(
      z.object({
        url: z.string(),
        alt: z.string().optional(),
        caption: z.string().optional(),
        sortOrder: z.number().optional(),
        kind: z.string().optional(),
        isBefore: z.boolean().optional(),
        isAfter: z.boolean().optional(),
      })
    )
    .optional(),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const db = await getDb();
    const rows = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
    if (rows.length === 0) return json({ error: "Project not found." }, 404);
    const [images, milestones] = await Promise.all([
      db.select().from(projectImages).where(eq(projectImages.projectId, id)),
      db.select().from(projectMilestones).where(eq(projectMilestones.projectId, id)),
    ]);
    return json({ project: rows[0], images, milestones });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const parsed = projectSchema.parse(await req.json());
    const db = await getDb();

    const { gallery, ...rest } = parsed;
    const values = compact(rest);

    const updated = await db.update(projects).set(values).where(eq(projects.id, id)).returning();
    if (updated.length === 0) return json({ error: "Project not found." }, 404);

    if (gallery) {
      await db.delete(projectImages).where(eq(projectImages.projectId, id));
      if (gallery.length > 0) {
        await db.insert(projectImages).values(
          gallery.map((g, i) => ({
            projectId: id,
            url: g.url,
            alt: g.alt ?? "",
            caption: g.caption ?? "",
            sortOrder: g.sortOrder ?? i,
            kind: g.kind ?? "GALLERY",
            isBefore: g.isBefore ?? false,
            isAfter: g.isAfter ?? false,
          }))
        );
      }
    }

    return json({ project: updated[0] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const db = await getDb();
    await db.delete(projectMilestones).where(eq(projectMilestones.projectId, id));
    await db.delete(projectImages).where(eq(projectImages.projectId, id));
    const deleted = await db.delete(projects).where(eq(projects.id, id)).returning();
    if (deleted.length === 0) return json({ error: "Project not found." }, 404);
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
