import { NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { settings } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET() {
  try {
    const db = await getDb();
    const rows = await db.select().from(settings);
    const map: Record<string, unknown> = {};
    for (const r of rows) map[r.key] = r.value;
    return json({ settings: map });
  } catch (err) {
    return handleApiError(err);
  }
}

const settingsSchema = z.object({
  tagline: z.string().optional(),
  contactEmail: z.string().optional(),
  contactPhone: z.string().optional(),
  businessHours: z.string().optional(),
  heroImage: z.string().optional(),
  social: z.object({ instagram: z.string().optional(), linkedin: z.string().optional(), behance: z.string().optional() }).optional(),
});

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = settingsSchema.parse(await req.json());
    const db = await getDb();

    for (const [key, value] of Object.entries(parsed)) {
      if (value === undefined) continue;
      await db
        .insert(settings)
        .values({ key, value: value as never })
        .onConflictDoUpdate({ target: settings.key, set: { value: value as never } });
    }

    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
