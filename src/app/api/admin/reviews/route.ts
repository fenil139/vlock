import { NextRequest } from "next/server";
import { desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { testimonials } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

const reviewSchema = z.object({
  clientName: z.string().min(2, "Client name is required."),
  role: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  avatar: z.string().optional().nullable(),
  text: z.string().min(10, "Review text is required."),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  projectName: z.string().optional().nullable(),
  featured: z.boolean().optional().default(true),
});

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    const db = await getDb();
    const rows = q
      ? await db.select().from(testimonials).where(or(ilike(testimonials.clientName, `%${q}%`), ilike(testimonials.text, `%${q}%`))).orderBy(desc(testimonials.createdAt))
      : await db.select().from(testimonials).orderBy(desc(testimonials.createdAt));
    return json({ reviews: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = reviewSchema.parse(await req.json());
    const db = await getDb();
    const created = await db.insert(testimonials).values(parsed).returning();
    return json({ review: created[0] }, 201);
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
    const parsed = reviewSchema.partial().parse(await req.json());
    const db = await getDb();
    const updated = await db.update(testimonials).set(parsed).where(eq(testimonials.id, id)).returning();
    if (updated.length === 0) return json({ error: "Review not found." }, 404);
    return json({ review: updated[0] });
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
    const deleted = await db.delete(testimonials).where(eq(testimonials.id, id)).returning();
    if (deleted.length === 0) return json({ error: "Review not found." }, 404);
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
