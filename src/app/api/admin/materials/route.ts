import { NextRequest } from "next/server";
import { asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { materials } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

const matSchema = z.object({
  name: z.string().min(2, "Name is required."),
  slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  category: z.string().optional().default("OTHER"),
  description: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  finish: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  texture: z.string().optional().nullable(),
  manufacturer: z.string().optional().nullable(),
  featured: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().optional().default(0),
});

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    const category = req.nextUrl.searchParams.get("category");
    const db = await getDb();
    const conditions = [];
    if (q) conditions.push(or(ilike(materials.name, `%${q}%`), ilike(materials.description, `%${q}%`)));
    if (category) conditions.push(eq(materials.category, category));
    const rows = conditions.length
      ? await db.select().from(materials).where(or(...conditions)).orderBy(asc(materials.sortOrder))
      : await db.select().from(materials).orderBy(asc(materials.sortOrder));
    return json({ materials: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = matSchema.parse(await req.json());
    const db = await getDb();
    const slug = parsed.slug ?? parsed.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const created = await db.insert(materials).values({ ...parsed, slug }).returning();
    return json({ material: created[0] }, 201);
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
    const parsed = matSchema.partial().parse(await req.json());
    const db = await getDb();
    const updated = await db.update(materials).set(parsed).where(eq(materials.id, id)).returning();
    if (updated.length === 0) return json({ error: "Material not found." }, 404);
    return json({ material: updated[0] });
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
    const deleted = await db.delete(materials).where(eq(materials.id, id)).returning();
    if (deleted.length === 0) return json({ error: "Material not found." }, 404);
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
