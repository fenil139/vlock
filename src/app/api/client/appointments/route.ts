import { NextRequest } from "next/server";
import { asc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { appointments, projects } from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET() {
  try {
    const client = await requireClient();
    const db = await getDb();
    const rows = await db
      .select({
        id: appointments.id,
        type: appointments.type,
        date: appointments.date,
        time: appointments.time,
        location: appointments.location,
        notes: appointments.notes,
        status: appointments.status,
        meetingLink: appointments.meetingLink,
        createdAt: appointments.createdAt,
        projectTitle: projects.title,
      })
      .from(appointments)
      .leftJoin(projects, eq(appointments.projectId, projects.id))
      .where(eq(appointments.clientId, client.id))
      .orderBy(asc(appointments.date));
    return json({ appointments: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

const createSchema = z.object({
  type: z.string(),
  date: z.string().min(8),
  time: z.string().min(4),
  location: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  projectId: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const client = await requireClient();
    const parsed = createSchema.parse(await req.json());
    const db = await getDb();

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

    const created = await db
      .insert(appointments)
      .values({
        clientId: client.id,
        projectId: parsed.projectId ?? null,
        type: parsed.type,
        date: parsed.date,
        time: parsed.time,
        location: parsed.location ?? null,
        notes: parsed.notes ?? null,
        status: "PENDING",
      })
      .returning();

    return json({ appointment: created[0] }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
