import { NextRequest } from "next/server";
import { desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { invoiceItems, invoices, payments, projects, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";
import { compact } from "../projects/route";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    const status = req.nextUrl.searchParams.get("status");
    const db = await getDb();

    const conditions = [];
    if (q) conditions.push(ilike(invoices.number, `%${q}%`));
    if (status) conditions.push(eq(invoices.status, status));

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
        createdAt: invoices.createdAt,
        clientName: users.name,
        projectTitle: projects.title,
        clientId: invoices.clientId,
        projectId: invoices.projectId,
      })
      .from(invoices)
      .leftJoin(users, eq(invoices.clientId, users.id))
      .leftJoin(projects, eq(invoices.projectId, projects.id))
      .where(conditions.length ? or(...conditions) : undefined)
      .orderBy(desc(invoices.createdAt));

    return json({ invoices: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

const invoiceSchema = z.object({
  number: z.string().min(2),
  clientId: z.string(),
  projectId: z.string().optional().nullable(),
  issueDate: z.string(),
  dueDate: z.string().optional().nullable(),
  status: z.string().optional().default("DRAFT"),
  tax: z.coerce.number().optional().default(0),
  discount: z.coerce.number().optional().default(0),
  notes: z.string().optional().nullable(),
  currency: z.string().optional().default("INR"),
  items: z
    .array(z.object({ description: z.string(), quantity: z.coerce.number(), unitAmount: z.coerce.number() }))
    .optional()
    .default([]),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = invoiceSchema.parse(await req.json());
    const db = await getDb();

    const { items, ...rest } = parsed;
    const created = await db
      .insert(invoices)
      .values(compact(rest) as typeof invoices.$inferInsert)
      .returning();
    if (items.length) {
      await db.insert(invoiceItems).values(items.map((i) => ({ invoiceId: created[0].id, ...i })));
    }
    return json({ invoice: created[0] }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return json({ error: "Missing id." }, 400);
    const parsed = invoiceSchema.partial().parse(await req.json());
    const db = await getDb();

    const { items, ...rest } = parsed;
    const updated = await db
      .update(invoices)
      .set(compact(rest) as Partial<typeof invoices.$inferInsert>)
      .where(eq(invoices.id, id))
      .returning();
    if (updated.length === 0) return json({ error: "Invoice not found." }, 404);

    if (items) {
      await db.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id));
      if (items.length) {
        await db.insert(invoiceItems).values(items.map((i) => ({ invoiceId: id, ...i })));
      }
    }
    return json({ invoice: updated[0] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return json({ error: "Missing id." }, 400);
    const db = await getDb();
    await db.delete(payments).where(eq(payments.invoiceId, id));
    await db.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id));
    const deleted = await db.delete(invoices).where(eq(invoices.id, id)).returning();
    if (deleted.length === 0) return json({ error: "Invoice not found." }, 404);
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
