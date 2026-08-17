import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { testimonials } from "@/db/schema";
import { handleApiError, json } from "@/lib/api";

export async function GET(req: Request) {
  try {
    const featured = new URL(req.url).searchParams.get("featured");
    const db = await getDb();
    const rows =
      featured === "true"
        ? await db.select().from(testimonials).where(eq(testimonials.featured, true)).orderBy(desc(testimonials.createdAt))
        : await db.select().from(testimonials).orderBy(desc(testimonials.createdAt));
    return json({ testimonials: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
