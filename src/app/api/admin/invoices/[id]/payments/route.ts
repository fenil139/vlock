import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { invoiceItems, invoices, payments } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

const paymentSchema = z.object({
  amount: z.coerce.number().positive(),
  method: z.string().optional().nullable(),
  reference: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const db = await getDb();
    const rows = await db.select().from(payments).where(eq(payments.invoiceId, id));
    return json({ payments: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const parsed = paymentSchema.parse(await req.json());
    const db = await getDb();

    const inv = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
    if (inv.length === 0) return json({ error: "Invoice not found." }, 404);

    await db.insert(payments).values({ invoiceId: id, ...parsed });

    // Recompute paid amount to keep the invoice status accurate.
    const items = await db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, id));
    const pays = await db.select().from(payments).where(eq(payments.invoiceId, id));
    const subtotal = items.reduce((s, i) => s + i.quantity * i.unitAmount, 0);
    const total = subtotal + (subtotal * (inv[0].tax ?? 0)) / 100 - (inv[0].discount ?? 0);
    const paid = pays.reduce((s, p) => s + p.amount, 0);

    let status = inv[0].status;
    if (paid >= total && total > 0) status = "PAID";
    else if (paid > 0) status = "PARTIALLY_PAID";
    else status = "SENT";

    await db.update(invoices).set({ status }).where(eq(invoices.id, id));

    return json({ ok: true, status, paid, total }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
