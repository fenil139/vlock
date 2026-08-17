import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { invoiceItems, invoices, payments, projects, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const db = await getDb();
    const rows = await db
      .select({
        invoice: invoices,
        clientName: users.name,
        clientEmail: users.email,
        clientCompany: users.company,
        clientPhone: users.phone,
        projectTitle: projects.title,
      })
      .from(invoices)
      .leftJoin(users, eq(invoices.clientId, users.id))
      .leftJoin(projects, eq(invoices.projectId, projects.id))
      .where(eq(invoices.id, id))
      .limit(1);
    if (rows.length === 0) return json({ error: "Invoice not found." }, 404);

    const [items, pays] = await Promise.all([
      db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, id)),
      db.select().from(payments).where(eq(payments.invoiceId, id)),
    ]);

    const subtotal = items.reduce((s, i) => s + i.quantity * i.unitAmount, 0);
    const taxAmt = (subtotal * (rows[0].invoice.tax ?? 0)) / 100;
    const discountAmt = rows[0].invoice.discount ?? 0;
    const total = subtotal + taxAmt - discountAmt;
    const paid = pays.reduce((s, p) => s + p.amount, 0);

    return json({ ...rows[0], items, payments: pays, totals: { subtotal, taxAmt, discountAmt, total, paid, due: Math.max(0, total - paid) } });
  } catch (err) {
    return handleApiError(err);
  }
}
