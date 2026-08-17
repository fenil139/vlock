import { NextRequest } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { projectCategories } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

const catSchema = z.object({
  name: z.string().min(2),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  sortOrder: z.coerce.number().int().optional().default(0),
});

export async function GET() {
  try {
    await requireAdmin();
    const db = await getDb();
    const rows = await db.select().from(projectCategories).orderBy(asc(projectCategories.sortOrder));
    return json({ categories: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = catSchema.parse(await req.json());
    const db = await getDb();
    const created = await db.insert(projectCategories).values(parsed).returning();
    return json({ category: created[0] }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return json({ error: "Missing id." }, 400);
    const parsed = catSchema.partial().parse(await req.json());
    const db = await getDb();
    const updated = await db.update(projectCategories).set(parsed).where(eq(projectCategories.id, id)).returning();
    if (updated.length === 0) return json({ error: "Category not found." }, 404);
    return json({ category: updated[0] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return json({ error: "Missing id." }, 400);
    const db = await getDb();
    const deleted = await db.delete(projectCategories).where(eq(projectCategories.id, id)).returning();
    if (deleted.length === 0) return json({ error: "Category not found." }, 404);
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
