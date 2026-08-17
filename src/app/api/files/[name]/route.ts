import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { documents, users } from "@/db/schema";
import { getSession, isAdminRole } from "@/lib/auth";
import { uploadsDir } from "@/lib/upload";

const PUBLIC_IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

/**
 * Protected file serving.
 *  - Image extensions are public (used by project/media content).
 *  - Documents require an authenticated session AND ownership:
 *    the file must be attached to a document record for that client
 *    (or the user must be staff/admin).
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  const safe = path.basename(name);
  if (safe !== name) return new NextResponse("Not found", { status: 404 });

  const filePath = path.join(uploadsDir(), safe);
  const ext = path.extname(safe).toLowerCase();

  try {
    await fs.access(filePath);
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }

  const session = await getSession();

  if (!PUBLIC_IMAGE_EXT.has(ext)) {
    if (!session) return new NextResponse("Unauthorized", { status: 401 });

    const db = await getDb();
    const url = `/api/files/${safe}`;
    if (!isAdminRole(session.role)) {
      const owned = await db
        .select({ id: documents.id })
        .from(documents)
        .where(and(eq(documents.fileUrl, url), eq(documents.clientId, session.userId)))
        .limit(1);
      if (owned.length === 0) {
        // Staff may still access documents attached to projects they work on.
        const staff = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.id, session.userId)).limit(1);
        if (staff.length === 0 || !["ADMIN", "SUPER_ADMIN", "PROJECT_MANAGER", "DESIGNER"].includes(staff[0].role)) {
          return new NextResponse("Forbidden", { status: 403 });
        }
      }
    }
  }

  const data = await fs.readFile(filePath);
  const mime = ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "application/octet-stream";
  const headers = new Headers();
  headers.set("Content-Type", mime);
  headers.set("Cache-Control", "public, max-age=86400");
  return new NextResponse(data, { headers });
}
