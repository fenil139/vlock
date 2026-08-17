import { NextRequest } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { users } from "@/db/schema";
import { setSessionCookie, verifyPassword, publicUser, isAdminRole } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

const body = z.object({
  email: z.email("A valid email is required."),
  password: z.string().min(1, "Password is required."),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = body.parse(await req.json());
    const db = await getDb();
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, parsed.email.toLowerCase().trim()))
      .limit(1);
    const user = rows[0];
    if (!user || !(await verifyPassword(parsed.password, user.passwordHash))) {
      return json({ error: "Invalid email or password." }, 401);
    }
    if (user.status !== "ACTIVE") {
      return json({ error: "This account is inactive. Contact the studio." }, 403);
    }

    await setSessionCookie(user);

    return json({
      user: publicUser(user),
      redirect: isAdminRole(user.role) ? "/admin" : "/dashboard",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
