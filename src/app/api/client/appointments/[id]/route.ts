import { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { appointments } from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

/** Clients may cancel their own pending/confirmed appointments. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const client = await requireClient();
    const { id } = await params;
    const body = (await req.json()) as { status?: string };
    const db = await getDb();

    const rows = await db
      .select()
      .from(appointments)
      .where(and(eq(appointments.id, id), eq(appointments.clientId, client.id)))
      .limit(1);
    if (rows.length === 0) return json({ error: "Appointment not found." }, 404);

    if (body.status === "CANCELLED") {
      await db.update(appointments).set({ status: "CANCELLED" }).where(eq(appointments.id, id));
      return json({ ok: true });
    }
    return json({ error: "Clients may only cancel appointments." }, 400);
  } catch (err) {
    return handleApiError(err);
  }
}
