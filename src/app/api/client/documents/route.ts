import { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { documents, projects } from "@/db/schema";
import { requireClient } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET() {
  try {
    const client = await requireClient();
    const db = await getDb();
    const rows = await db
      .select()
      .from(documents)
      .where(eq(documents.clientId, client.id))
      .orderBy(desc(documents.createdAt));
    return json({ documents: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

const uploadSchema = z.object({
  title: z.string().min(2, "Title is required."),
  category: z.string().default("OTHER"),
  projectId: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const client = await requireClient();
    const form = await req.formData();
    const parsed = uploadSchema.parse({
      title: form.get("title"),
      category: form.get("category") || "OTHER",
      projectId: form.get("projectId") || null,
    });

    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return json({ error: "A file is required." }, 400);
    }

    const db = await getDb();

    // The project (if given) must belong to this client.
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

    const { saveUpload } = await import("@/lib/upload");
    const saved = await saveUpload(file, "document");

    const created = await db
      .insert(documents)
      .values({
        clientId: client.id, // server-side: never accept clientId from the request
        projectId: parsed.projectId ?? null,
        title: parsed.title,
        category: parsed.category,
        fileUrl: saved.url,
        fileType: saved.type,
        fileSize: saved.size,
        uploadedBy: "CLIENT",
      })
      .returning();

    return json({ document: created[0] }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
