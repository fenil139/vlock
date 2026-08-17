import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { invoiceItems, invoices, payments, projects, users } from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";
import { renderInvoicePdf, renderReceiptPdf } from "@/lib/pdf";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const client = await requireClient();
    const { id } = await params;
    const kind = req.nextUrl.searchParams.get("kind") ?? "invoice";
    const db = await getDb();

    const rows = await db
      .select({
        invoice: invoices,
        projectTitle: projects.title,
        clientName: users.name,
        clientCompany: users.company,
        clientEmail: users.email,
        clientPhone: users.phone,
      })
      .from(invoices)
      .leftJoin(projects, eq(invoices.projectId, projects.id))
      .leftJoin(users, eq(invoices.clientId, users.id))
      .where(eq(invoices.id, id))
      .limit(1);

    if (rows.length === 0 || rows[0].invoice.clientId !== client.id) {
      return json({ error: "Invoice not found." }, 404);
    }

    const [items, pays] = await Promise.all([
      db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, id)),
      db.select().from(payments).where(eq(payments.invoiceId, id)),
    ]);

    const buffer =
      kind === "receipt"
        ? await renderReceiptPdf({
            invoiceNumber: rows[0].invoice.number,
            clientName: rows[0].clientName,
            projectTitle: rows[0].projectTitle,
            amount: pays.reduce((s, p) => s + p.amount, 0),
            method: pays[0]?.method ?? null,
            reference: pays[0]?.reference ?? null,
            paidAt: pays[0]?.paidAt ?? new Date(),
            currency: rows[0].invoice.currency,
          })
        : await renderInvoicePdf({ ...rows[0], items, payments: pays });

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${rows[0].invoice.number}-${kind}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
