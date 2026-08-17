import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { invoiceItems, invoices, payments, projects } from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET() {
  try {
    const client = await requireClient();
    const db = await getDb();

    const rows = await db
      .select({
        id: invoices.id,
        number: invoices.number,
        status: invoices.status,
        issueDate: invoices.issueDate,
        dueDate: invoices.dueDate,
        tax: invoices.tax,
        discount: invoices.discount,
        currency: invoices.currency,
        notes: invoices.notes,
        createdAt: invoices.createdAt,
        projectTitle: projects.title,
      })
      .from(invoices)
      .leftJoin(projects, eq(invoices.projectId, projects.id))
      .where(eq(invoices.clientId, client.id))
      .orderBy(desc(invoices.createdAt));

    // Compute totals per invoice.
    const ids = rows.map((r) => r.id);
    const allItems =
      ids.length > 0
        ? await Promise.all(ids.map((id) => db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, id))))
        : [];
    const pays =
      ids.length > 0
        ? await Promise.all(ids.map((id) => db.select().from(payments).where(eq(payments.invoiceId, id))))
        : [];

    const enriched = rows.map((r, i) => {
      const sub = allItems[i].reduce((s, it) => s + it.quantity * it.unitAmount, 0);
      const taxAmt = (sub * (r.tax ?? 0)) / 100;
      const discountAmt = r.discount ?? 0;
      const total = sub + taxAmt - discountAmt;
      const paid = pays[i].reduce((s, p) => s + p.amount, 0);
      return { ...r, total, paid, due: Math.max(0, total - paid) };
    });

    return json({ invoices: enriched });
  } catch (err) {
    return handleApiError(err);
  }
}
