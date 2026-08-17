import { desc } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { journalPosts } from "@/db/schema";
import { handleApiError, json } from "@/lib/api";

export async function GET() {
  try {
    const db = await getDb();
    const rows = await db.select().from(journalPosts).orderBy(desc(journalPosts.publishedAt));
    return json({ posts: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
