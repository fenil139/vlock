import { NextRequest } from "next/server";
import { requireUser } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";
import { saveUpload } from "@/lib/upload";

/**
 * Authenticated file upload. `kind` = "image" | "document".
 * Returns stored metadata; actual access control happens on /api/files/[name].
 */
export async function POST(req: NextRequest) {
  try {
    await requireUser();
    const form = await req.formData();
    const file = form.get("file");
    const kind = form.get("kind") === "document" ? "document" : "image";

    if (!(file instanceof File) || file.size === 0) {
      return json({ error: "No file provided." }, 400);
    }

    const saved = await saveUpload(file, kind);
    return json({ file: saved });
  } catch (err) {
    return handleApiError(err);
  }
}
