import { NextRequest } from "next/server";
import { and, asc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { conversations, messages, users } from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const client = await requireClient();
    const { id } = await params;
    const db = await getDb();

    // Ownership: the conversation must belong to this client.
    const convo = await db
      .select()
      .from(conversations)
      .where(and(eq(conversations.id, id), eq(conversations.clientId, client.id)))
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

    // Mark messages from staff as read.
    const staffMessages = msgs.filter((m) => m.senderId !== client.id);
    if (staffMessages.length > 0) {
      await db
        .update(messages)
        .set({ readAt: new Date() })
        .where(and(eq(messages.conversationId, id), isNull(messages.readAt)));
    }

    return json({ conversation: convo[0], messages: msgs });
  } catch (err) {
    return handleApiError(err);
  }
}

const replySchema = z.object({ body: z.string().min(1) });

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const client = await requireClient();
    const { id } = await params;
    const parsed = replySchema.parse(await req.json());
    const db = await getDb();

    const convo = await db
      .select()
      .from(conversations)
      .where(and(eq(conversations.id, id), eq(conversations.clientId, client.id)))
      .limit(1);
    if (convo.length === 0) return json({ error: "Conversation not found." }, 404);

    await db.insert(messages).values({
      conversationId: id,
      senderId: client.id,
      body: parsed.body,
    });
    await db.update(conversations).set({ updatedAt: new Date() }).where(eq(conversations.id, id));

    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
