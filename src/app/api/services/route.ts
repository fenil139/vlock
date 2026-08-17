import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { services } from "@/db/schema";
import { handleApiError, json } from "@/lib/api";

export async function GET() {
  try {
    const db = await getDb();
    const rows = await db
      .select()
      .from(services)
      .where(eq(services.published, true))
      .orderBy(asc(services.sortOrder));
    return json({ services: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
