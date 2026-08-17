import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { users } from "@/db/schema";
import { requireClient, hashPassword, publicUser } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

const profileSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  avatar: z.string().optional().nullable(),
  password: z.string().min(8, "Password must be at least 8 characters.").optional(),
});

export async function GET() {
  try {
    const client = await requireClient();
    return json({ user: publicUser(client) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const client = await requireClient();
    const parsed = profileSchema.parse(await req.json());
    const db = await getDb();

    const { password, ...rest } = parsed;
    const values: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rest)) if (v !== undefined) values[k] = v;
    if (password) values.passwordHash = await hashPassword(password);

    if (Object.keys(values).length > 0) {
      await db.update(users).set(values).where(eq(users.id, client.id));
    }
    const updated = await db.select().from(users).where(eq(users.id, client.id)).limit(1);
    return json({ user: publicUser(updated[0]) });
  } catch (err) {
    return handleApiError(err);
  }
}
