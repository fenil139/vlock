import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { users } from "@/db/schema";
import { requireAdmin, publicUser } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET() {
  try {
    await requireAdmin();
    const db = await getDb();
    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        company: users.company,
        status: users.status,
        avatar: users.avatar,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.role, "CLIENT"));
    return json({ clients: rows });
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
    const body = (await req.json()) as Record<string, unknown>;
    const db = await getDb();
    const allowed = ["name", "email", "phone", "company", "status", "avatar"];
    const values: Record<string, unknown> = {};
    for (const k of allowed) if (k in body) values[k] = body[k];
    const updated = await db.update(users).set(values).where(eq(users.id, id)).returning();
    if (updated.length === 0) return json({ error: "Client not found." }, 404);
    return json({ client: publicUser(updated[0]) });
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
    await db.delete(users).where(eq(users.id, id));
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
