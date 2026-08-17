import { and, asc, count, desc, eq, inArray, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  appointments,
  documents,
  invoiceItems,
  invoices,
  messages,
  projectMilestones,
  projects,
  conversations,
} from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET() {
  try {
    const client = await requireClient();
    const db = await getDb();

    const [projectRows, docRows, invRows, appRows, convoRows] = await Promise.all([
      db.select().from(projects).where(eq(projects.clientId, client.id)).orderBy(asc(projects.createdAt)),
      db
        .select()
        .from(documents)
        .where(eq(documents.clientId, client.id))
        .orderBy(desc(documents.createdAt))
        .limit(5),
      db.select().from(invoices).where(eq(invoices.clientId, client.id)).orderBy(desc(invoices.createdAt)),
      db
        .select()
        .from(appointments)
        .where(and(eq(appointments.clientId, client.id), inArray(appointments.status, ["PENDING", "CONFIRMED"])))
        .orderBy(asc(appointments.date)),
      db.select().from(conversations).where(eq(conversations.clientId, client.id)).orderBy(desc(conversations.updatedAt)),
    ]);

    // Milestones restricted to the client's own projects.
    const projectIds = projectRows.map((p) => p.id);
    const milestones =
      projectIds.length > 0
        ? await db
            .select()
            .from(projectMilestones)
            .where(inArray(projectMilestones.projectId, projectIds))
            .orderBy(asc(projectMilestones.sortOrder))
        : [];

    // Invoice totals (subtotal + tax − discount) for outstanding amounts.
    const invIds = invRows.map((i) => i.id);
    const items =
      invIds.length > 0 ? await db.select().from(invoiceItems).where(inArray(invoiceItems.invoiceId, invIds)) : [];

    const totals = new Map<string, number>();
    for (const inv of invRows) {
      const sub = items.filter((i) => i.invoiceId === inv.id).reduce((s, i) => s + i.quantity * i.unitAmount, 0);
      totals.set(inv.id, sub + (sub * (inv.tax ?? 0)) / 100 - (inv.discount ?? 0));
    }
    const totalOutstanding = invRows
      .filter((i) => ["SENT", "PARTIALLY_PAID"].includes(i.status))
      .reduce((s, i) => s + (totals.get(i.id) ?? 0), 0);

    const unread =
      convoRows.length > 0
        ? await db
            .select({ n: count() })
            .from(messages)
            .where(and(inArray(messages.conversationId, convoRows.map((c) => c.id)), isNull(messages.readAt)))
            .catch(() => [{ n: 0 }])
        : [{ n: 0 }];

    return json({
      clientName: client.name,
      projects: projectRows,
      milestones,
      documents: docRows,
      invoices: invRows,
      appointments: appRows,
      conversations: convoRows,
      unreadMessages: Number(unread[0]?.n ?? 0),
      totalOutstanding,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
