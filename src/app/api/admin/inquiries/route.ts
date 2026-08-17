import { NextRequest } from "next/server";
import { desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { consultations, leads } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

/**
 * Construction Inquiries (leads) + Consultations (contact form) management.
 * type=construction | consultation
 */
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const type = req.nextUrl.searchParams.get("type") ?? "construction";
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    const status = req.nextUrl.searchParams.get("status");

    const db = await getDb();

    if (type === "consultation") {
      const conditions = [];
      if (q) conditions.push(or(ilike(consultations.name, `%${q}%`), ilike(consultations.email, `%${q}%`)));
      if (status) conditions.push(eq(consultations.status, status));
      const rows = await db
        .select()
        .from(consultations)
        .where(conditions.length ? or(...conditions) : undefined)
        .orderBy(desc(consultations.createdAt));
      return json({ inquiries: rows, type });
    }

    const conditions = [];
    if (q) conditions.push(or(ilike(leads.name, `%${q}%`), ilike(leads.email, `%${q}%`)));
    if (status) conditions.push(eq(leads.status, status));
    const rows = await db
      .select()
      .from(leads)
      .where(conditions.length ? or(...conditions) : undefined)
      .orderBy(desc(leads.createdAt));
    return json({ inquiries: rows, type });
  } catch (err) {
    return handleApiError(err);
  }
}

const updateSchema = z.object({
  status: z.string().optional(),
  assignedTo: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const type = searchParams.get("type") ?? "construction";
    if (!id) return json({ error: "Missing id." }, 400);
    const parsed = updateSchema.parse(await req.json());
    const db = await getDb();

    if (type === "consultation") {
      const updated = await db.update(consultations).set(parsed).where(eq(consultations.id, id)).returning();
      if (updated.length === 0) return json({ error: "Inquiry not found." }, 404);
      return json({ inquiry: updated[0] });
    }
    const updated = await db.update(leads).set(parsed).where(eq(leads.id, id)).returning();
    if (updated.length === 0) return json({ error: "Inquiry not found." }, 404);
    return json({ inquiry: updated[0] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const type = searchParams.get("type") ?? "construction";
    if (!id) return json({ error: "Missing id." }, 400);
    const db = await getDb();
    if (type === "consultation") {
      await db.delete(consultations).where(eq(consultations.id, id));
    } else {
      await db.delete(leads).where(eq(leads.id, id));
    }
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
