import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { services } from "@/db/schema";
import { handleApiError, json } from "@/lib/api";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const db = await getDb();
    const rows = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
    if (rows.length === 0 || !rows[0].published) return json({ error: "Service not found." }, 404);
    return json({ service: rows[0] });
  } catch (err) {
    return handleApiError(err);
  }
}
