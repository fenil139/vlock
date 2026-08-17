import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { conversations, projects, users } from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

/**
 * Client conversations. Only the authenticated client's own conversations
 * are returned — clientId is derived from the session, never the request.
 */
export async function GET() {
  try {
    const client = await requireClient();
    const db = await getDb();

    const rows = await db
      .select({
        id: conversations.id,
        subject: conversations.subject,
        clientId: conversations.clientId,
        projectId: conversations.projectId,
        staffId: conversations.staffId,
        createdAt: conversations.createdAt,
        updatedAt: conversations.updatedAt,
        projectTitle: projects.title,
        staffName: users.name,
      })
      .from(conversations)
      .leftJoin(projects, eq(conversations.projectId, projects.id))
      .leftJoin(users, eq(conversations.staffId, users.id))
      .where(eq(conversations.clientId, client.id))
      .orderBy(desc(conversations.updatedAt));

    return json({ conversations: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

const newSchema = z.object({
  subject: z.string().min(2, "Subject is required."),
  projectId: z.string().optional().nullable(),
  body: z.string().min(1, "Message is required."),
});

export async function POST(req: NextRequest) {
  try {
    const client = await requireClient();
    const parsed = newSchema.parse(await req.json());
    const db = await getDb();

    // The referenced project (if any) must belong to this client.
    if (parsed.projectId) {
      const project = await db
        .select({ id: projects.id })
        .from(projects)
        .where(eq(projects.id, parsed.projectId))
        .limit(1);
      if (project.length === 0 || project[0].id !== parsed.projectId) {
        return json({ error: "Project not found." }, 404);
      }
    }

    // Staff is always a studio admin — clients can only ever talk to the studio.
    const staff = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, "SUPER_ADMIN"))
      .limit(1);

    const convo = (
      await db
        .insert(conversations)
        .values({
          clientId: client.id,
          projectId: parsed.projectId ?? null,
          staffId: staff[0]?.id ?? null,
          subject: parsed.subject,
        })
        .returning()
    )[0];

    const { messages } = await import("@/db/schema");
    await db.insert(messages).values({
      conversationId: convo.id,
      senderId: client.id,
      body: parsed.body,
    });

    return json({ conversation: convo }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
