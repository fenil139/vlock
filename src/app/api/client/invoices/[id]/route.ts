import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { invoiceItems, invoices, payments, projects } from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const client = await requireClient();
    const { id } = await params;
    const db = await getDb();

    const rows = await db
      .select({
        invoice: invoices,
        projectTitle: projects.title,
      })
      .from(invoices)
      .leftJoin(projects, eq(invoices.projectId, projects.id))
      .where(eq(invoices.id, id))
      .limit(1);

    // Ownership: the invoice must belong to the authenticated client.
    if (rows.length === 0 || rows[0].invoice.clientId !== client.id) {
      return json({ error: "Invoice not found." }, 404);
    }

    const [items, pays] = await Promise.all([
      db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, id)),
      db.select().from(payments).where(eq(payments.invoiceId, id)),
    ]);

    const sub = items.reduce((s, i) => s + i.quantity * i.unitAmount, 0);
    const taxAmt = (sub * (rows[0].invoice.tax ?? 0)) / 100;
    const discountAmt = rows[0].invoice.discount ?? 0;
    const total = sub + taxAmt - discountAmt;
    const paid = pays.reduce((s, p) => s + p.amount, 0);

    return json({
      ...rows[0],
      items,
      payments: pays,
      totals: { subtotal: sub, taxAmt, discountAmt, total, paid, due: Math.max(0, total - paid) },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
