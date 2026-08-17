import { NextRequest } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { conversations, messages, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const db = await getDb();

    const convo = await db
      .select({
        id: conversations.id,
        subject: conversations.subject,
        clientId: conversations.clientId,
        projectId: conversations.projectId,
        clientName: users.name,
        clientEmail: users.email,
      })
      .from(conversations)
      .leftJoin(users, eq(conversations.clientId, users.id))
      .where(eq(conversations.id, id))
      .limit(1);
    if (convo.length === 0) return json({ error: "Conversation not found." }, 404);

    const msgs = await db
      .select({
        id: messages.id,
        body: messages.body,
        senderId: messages.senderId,
        readAt: messages.readAt,
        createdAt: messages.createdAt,
        senderName: users.name,
        senderRole: users.role,
      })
      .from(messages)
      .leftJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));

    return json({ conversation: convo[0], messages: msgs });
  } catch (err) {
    return handleApiError(err);
  }
}

const replySchema = z.object({ body: z.string().min(1) });

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    const { id } = await params;
    const parsed = replySchema.parse(await req.json());
    const db = await getDb();

    const convo = await db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
    if (convo.length === 0) return json({ error: "Conversation not found." }, 404);

    await db.insert(messages).values({
      conversationId: id,
      senderId: admin.id,
      body: parsed.body,
      readAt: new Date(),
    });
    await db.update(conversations).set({ updatedAt: new Date() }).where(eq(conversations.id, id));

    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
