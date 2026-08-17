import { NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { users } from "@/db/schema";
import { setSessionCookie, hashPassword, publicUser } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

const body = z.object({
  name: z.string().min(2, "Please enter your full name."),
  email: z.email("A valid email is required."),
  phone: z.string().optional().default(""),
  company: z.string().optional().default(""),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

/**
 * Public self-service signup. New accounts are always created as CLIENT —
 * the role can never be set from the request. On success the user is
 * automatically signed in and redirected to their client dashboard.
 */
export async function POST(req: NextRequest) {
  try {
    const parsed = body.parse(await req.json());
    const db = await getDb();

    const email = parsed.email.toLowerCase().trim();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (existing.length > 0) {
      return json({ error: "An account with this email already exists. Please sign in instead." }, 409);
    }

    const passwordHash = await hashPassword(parsed.password);
    const created = await db
      .insert(users)
      .values({
        name: parsed.name.trim(),
        email,
        phone: parsed.phone || null,
        company: parsed.company || null,
        role: "CLIENT",
        status: "ACTIVE",
        emailVerified: false,
        passwordHash,
      })
      .returning();

    await setSessionCookie(created[0]);

    return json({ user: publicUser(created[0]), redirect: "/dashboard" }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
