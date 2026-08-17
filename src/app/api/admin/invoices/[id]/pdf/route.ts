import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { invoiceItems, invoices, payments, projects, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";
import { renderInvoicePdf } from "@/lib/pdf";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

    const buffer = await renderInvoicePdf({
      ...rows[0],
      items,
      payments: pays,
    });

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${rows[0].invoice.number}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
