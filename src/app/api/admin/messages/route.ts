import { NextRequest } from "next/server";
import { and, asc, desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { conversations, messages, projects, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

/** Staff inbox — conversations with clients. */
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    const db = await getDb();

    const conditions = [];
    if (q) conditions.push(or(ilike(conversations.subject, `%${q}%`)));

    const rows = await db
      .select({
        id: conversations.id,
        subject: conversations.subject,
        clientId: conversations.clientId,
        projectId: conversations.projectId,
        staffId: conversations.staffId,
        createdAt: conversations.createdAt,
        updatedAt: conversations.updatedAt,
        clientName: users.name,
        projectTitle: projects.title,
      })
      .from(conversations)
      .leftJoin(users, eq(conversations.clientId, users.id))
      .leftJoin(projects, eq(conversations.projectId, projects.id))
      .where(conditions.length ? or(...conditions) : undefined)
      .orderBy(desc(conversations.updatedAt));

    return json({ conversations: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

const newConvoSchema = z.object({
  clientId: z.string(),
  projectId: z.string().optional().nullable(),
  subject: z.string().min(2),
  body: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    const parsed = newConvoSchema.parse(await req.json());
    const db = await getDb();

    const convo = (
      await db
        .insert(conversations)
        .values({
          clientId: parsed.clientId,
          projectId: parsed.projectId ?? null,
          staffId: admin.id,
          subject: parsed.subject,
        })
        .returning()
    )[0];

    await db.insert(messages).values({
      conversationId: convo.id,
      senderId: admin.id,
      body: parsed.body,
    });

    return json({ conversation: convo }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
