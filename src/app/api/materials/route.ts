import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { materials } from "@/db/schema";
import { handleApiError, json } from "@/lib/api";

export async function GET(req: Request) {
  try {
    const featured = new URL(req.url).searchParams.get("featured");
    const db = await getDb();
    const query = db.select().from(materials);
    const rows = featured === "true"
      ? await query.where(eq(materials.featured, true)).orderBy(asc(materials.sortOrder))
      : await query.orderBy(asc(materials.sortOrder));
    return json({ materials: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
