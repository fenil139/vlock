import { NextRequest } from "next/server";
import { desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { documents, projects, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    const category = req.nextUrl.searchParams.get("category");
    const db = await getDb();
    const conditions = [];
    if (q) conditions.push(or(ilike(documents.title, `%${q}%`), ilike(documents.fileType, `%${q}%`)));
    if (category) conditions.push(eq(documents.category, category));

    const rows = await db
      .select({
        id: documents.id,
        title: documents.title,
        category: documents.category,
        fileUrl: documents.fileUrl,
        fileType: documents.fileType,
        fileSize: documents.fileSize,
        uploadedBy: documents.uploadedBy,
        createdAt: documents.createdAt,
        clientName: users.name,
        projectTitle: projects.title,
        clientId: documents.clientId,
        projectId: documents.projectId,
      })
      .from(documents)
      .leftJoin(users, eq(documents.clientId, users.id))
      .leftJoin(projects, eq(documents.projectId, projects.id))
      .where(conditions.length ? or(...conditions) : undefined)
      .orderBy(desc(documents.createdAt));

    return json({ documents: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

const docSchema = z.object({
  clientId: z.string(),
  projectId: z.string().optional().nullable(),
  title: z.string().min(2),
  category: z.string().default("OTHER"),
});

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = docSchema.parse(await req.json());
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return json({ error: "A file is required." }, 400);
    }
    const db = await getDb();
    const { saveUpload } = await import("@/lib/upload");
    const saved = await saveUpload(file, "document");
    const created = await db
      .insert(documents)
      .values({
        clientId: parsed.clientId,
        projectId: parsed.projectId ?? null,
        title: parsed.title,
        category: parsed.category,
        fileUrl: saved.url,
        fileType: saved.type,
        fileSize: saved.size,
        uploadedBy: "ADMIN",
      })
      .returning();
    return json({ document: created[0] }, 201);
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
    const deleted = await db.delete(documents).where(eq(documents.id, id)).returning();
    if (deleted.length === 0) return json({ error: "Document not found." }, 404);
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
