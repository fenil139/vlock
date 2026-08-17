import { NextRequest } from "next/server";
import { asc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { services } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

const serviceSchema = z.object({
  title: z.string().min(2, "Title is required."),
  slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
  category: z.string().optional().nullable(),
  shortDescription: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  heroImage: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  processSteps: z.array(z.object({ title: z.string(), description: z.string() })).optional().default([]),
  deliverables: z.array(z.string()).optional().default([]),
  featured: z.boolean().optional().default(true),
  sortOrder: z.coerce.number().int().optional().default(0),
  published: z.boolean().optional().default(true),
});

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    const db = await getDb();
    const rows = q
      ? await db.select().from(services).where(or(ilike(services.title, `%${q}%`), ilike(services.shortDescription, `%${q}%`))).orderBy(asc(services.sortOrder))
      : await db.select().from(services).orderBy(asc(services.sortOrder));
    return json({ services: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = serviceSchema.parse(await req.json());
    const db = await getDb();
    const slug = parsed.slug ?? parsed.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const created = await db.insert(services).values({ ...parsed, slug }).returning();
    return json({ service: created[0] }, 201);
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
    const parsed = serviceSchema.partial().parse(await req.json());
    const db = await getDb();
    const updated = await db.update(services).set(parsed).where(eq(services.id, id)).returning();
    if (updated.length === 0) return json({ error: "Service not found." }, 404);
    return json({ service: updated[0] });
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
    const deleted = await db.delete(services).where(eq(services.id, id)).returning();
    if (deleted.length === 0) return json({ error: "Service not found." }, 404);
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
