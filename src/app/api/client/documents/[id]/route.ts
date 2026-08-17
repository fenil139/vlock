import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { documents } from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

/**
 * Clients may delete only documents they uploaded themselves.
 */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const client = await requireClient();
    const { id } = await params;
    const db = await getDb();

    const rows = await db
      .select()
      .from(documents)
      .where(and(eq(documents.id, id), eq(documents.clientId, client.id)))
      .limit(1);
    if (rows.length === 0) return json({ error: "Document not found." }, 404);
    if (rows[0].uploadedBy !== "CLIENT") {
      return json({ error: "Only documents you uploaded can be deleted." }, 403);
    }

    await db.delete(documents).where(eq(documents.id, id));
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
