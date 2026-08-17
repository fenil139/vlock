import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { journalPosts } from "@/db/schema";
import { handleApiError, json } from "@/lib/api";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const db = await getDb();
    const rows = await db.select().from(journalPosts).where(eq(journalPosts.slug, slug)).limit(1);
    if (rows.length === 0) return json({ error: "Post not found." }, 404);
    return json({ post: rows[0] });
  } catch (err) {
    return handleApiError(err);
  }
}
