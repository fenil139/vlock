import { getDb } from "@/lib/db";
import { settings } from "@/db/schema";
import { handleApiError, json } from "@/lib/api";

/**
 * Public site settings (non-sensitive). Used by the public site — e.g. the
 * home hero image chosen in Admin → Settings. Contact details, tagline and
 * social links are intended for public display.
 */
export async function GET() {
  try {
    const db = await getDb();
    const rows = await db.select().from(settings);
    const map: Record<string, unknown> = {};
    for (const r of rows) map[r.key] = r.value;
    return json({ settings: map });
  } catch (err) {
    return handleApiError(err);
  }
}
