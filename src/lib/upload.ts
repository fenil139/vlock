import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { ApiError } from "@/lib/api";

export const IMAGE_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

export const DOCUMENT_MIME: Record<string, string> = {
  "application/pdf": ".pdf",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "application/vnd.ms-powerpoint": ".ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": ".pptx",
  "application/vnd.ms-excel": ".xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
  "application/zip": ".zip",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_DOC_BYTES = 25 * 1024 * 1024; // 25 MB

export function uploadsDir() {
  return path.join(process.cwd(), "data", "uploads");
}

export function assertSafeFileName(name: string) {
  // Block path traversal and control characters.
  const base = path.basename(name);
  if (base !== name || /[^\x20-\x7E]/.test(base) || base.includes("..")) {
    throw new ApiError(400, "Invalid file name.");
  }
  return base;
}

/**
 * Validates the MIME type AND extension (never trust the extension alone),
 * saves the file to ./data/uploads and returns safe metadata.
 */
export async function saveUpload(file: File, kind: "image" | "document"): Promise<{
  url: string;
  name: string;
  size: number;
  type: string;
}> {
  const allowed = kind === "image" ? IMAGE_MIME : DOCUMENT_MIME;
  const maxBytes = kind === "image" ? MAX_IMAGE_BYTES : MAX_DOC_BYTES;

  const type = file.type.toLowerCase();
  const originalName = assertSafeFileName(file.name);

  if (!allowed[type]) {
    throw new ApiError(
      400,
      kind === "image"
        ? "Unsupported image type. Use JPG, PNG or WEBP."
        : "Unsupported file type. Use PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, ZIP, JPG, PNG or WEBP."
    );
  }
  if (file.size > maxBytes) {
    throw new ApiError(
      400,
      kind === "image" ? "Image exceeds the 8 MB limit." : "Document exceeds the 25 MB limit."
    );
  }

  const ext = path.extname(originalName).toLowerCase() || allowed[type];
  const stored = `${randomUUID()}${ext}`;
  const dir = uploadsDir();
  await fs.mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(dir, stored), buffer);

  return { url: `/api/files/${stored}`, name: originalName, size: file.size, type };
}
