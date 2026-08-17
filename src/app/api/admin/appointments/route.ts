import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { appointments, projects, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const status = req.nextUrl.searchParams.get("status");
    const db = await getDb();
    const query = db
      .select({
        id: appointments.id,
        type: appointments.type,
        date: appointments.date,
        time: appointments.time,
        location: appointments.location,
        notes: appointments.notes,
        status: appointments.status,
        meetingLink: appointments.meetingLink,
        adminNotes: appointments.adminNotes,
        createdAt: appointments.createdAt,
        clientName: users.name,
        clientEmail: users.email,
        projectTitle: projects.title,
        projectId: projects.id,
      })
      .from(appointments)
      .leftJoin(users, eq(appointments.clientId, users.id))
      .leftJoin(projects, eq(appointments.projectId, projects.id));

    const rows = status ? await query.where(eq(appointments.status, status)).orderBy(desc(appointments.date)) : await query.orderBy(desc(appointments.date));
    return json({ appointments: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

const patchSchema = z.object({
  status: z.string().optional(),
  date: z.string().optional(),
  time: z.string().optional(),
  location: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  meetingLink: z.string().optional().nullable(),
  adminNotes: z.string().optional().nullable(),
});

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return json({ error: "Missing id." }, 400);
    const parsed = patchSchema.parse(await req.json());
    const db = await getDb();
    const updated = await db.update(appointments).set(parsed).where(eq(appointments.id, id)).returning();
    if (updated.length === 0) return json({ error: "Appointment not found." }, 404);
    return json({ appointment: updated[0] });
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
    await db.delete(appointments).where(eq(appointments.id, id));
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
