import { NextRequest } from "next/server";
import { desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { users } from "@/db/schema";
import { requireAdmin, hashPassword, publicUser } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

const userSchema = z.object({
  name: z.string().min(2, "Name is required."),
  email: z.email("A valid email is required."),
  phone: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  role: z.string(),
  status: z.string().optional().default("ACTIVE"),
  emailVerified: z.boolean().optional().default(false),
  avatar: z.string().optional().nullable(),
  password: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    const role = req.nextUrl.searchParams.get("role");
    const db = await getDb();
    const conditions = [];
    if (q) conditions.push(or(ilike(users.name, `%${q}%`), ilike(users.email, `%${q}%`)));
    if (role) conditions.push(eq(users.role, role));

    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        company: users.company,
        role: users.role,
        status: users.status,
        emailVerified: users.emailVerified,
        avatar: users.avatar,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(conditions.length ? or(...conditions) : undefined)
      .orderBy(desc(users.createdAt));

    return json({ users: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const parsed = userSchema.parse(await req.json());
    const db = await getDb();

    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, parsed.email.toLowerCase().trim())).limit(1);
    if (existing.length > 0) return json({ error: "A user with this email already exists." }, 409);

    const passwordHash = parsed.password ? await hashPassword(parsed.password) : await hashPassword("Vlock@2026");
    const { password: _pw, ...rest } = parsed;

    const created = await db.insert(users).values({ ...rest, email: rest.email.toLowerCase().trim(), passwordHash }).returning();
    return json({ user: publicUser(created[0]) }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return json({ error: "Missing id." }, 400);
    const parsed = userSchema.partial().parse(await req.json());
    const db = await getDb();

    const { password, ...rest } = parsed;
    const values: Record<string, unknown> = { ...rest };
    if (password) values.passwordHash = await hashPassword(password);

    const updated = await db.update(users).set(values).where(eq(users.id, id)).returning();
    if (updated.length === 0) return json({ error: "User not found." }, 404);
    return json({ user: publicUser(updated[0]) });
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
    const target = await db.select({ role: users.role }).from(users).where(eq(users.id, id)).limit(1);
    if (target.length === 0) return json({ error: "User not found." }, 404);
    if (target[0].role === "SUPER_ADMIN") return json({ error: "Super admins cannot be deleted." }, 400);
    await db.delete(users).where(eq(users.id, id));
    return json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
