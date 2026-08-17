import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { compare, hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { users, type User } from "@/db/schema";
import { ApiError } from "@/lib/api";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "vlock-dev-secret-change-me");
export const COOKIE_NAME = "vlock_token";
const ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN"]);

export type Session = { userId: string; role: string; name?: string };

export async function signToken(user: Pick<User, "id" | "role" | "name">): Promise<string> {
  return new SignJWT({ role: user.role, name: user.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifyToken(token: string): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return {
      userId: String(payload.sub ?? ""),
      role: String(payload.role ?? ""),
      name: payload.name ? String(payload.name) : undefined,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: Pick<User, "id" | "role" | "name">) {
  const token = await signToken(user);
  const store = await cookies();
  // Secure cookies are only set on https — never force them on plain http
  // (e.g. local builds or http hosts), or the session cookie gets dropped
  // and login appears to "not work". Override with COOKIE_SECURE=true/false.
  const explicit = process.env.COOKIE_SECURE;
  const secure =
    explicit !== undefined
      ? explicit === "true"
      : (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://");
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();
  if (!session) return null;
  const db = await getDb();
  const rows = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
  return rows[0] ?? null;
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "Authentication required.");
  if (user.status !== "ACTIVE") throw new ApiError(403, "This account is inactive.");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (!ADMIN_ROLES.has(user.role)) throw new ApiError(403, "Administrator access required.");
  return user;
}

export async function requireClient(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "CLIENT") throw new ApiError(403, "Client portal access required.");
  return user;
}

export function isAdminRole(role: string) {
  return ADMIN_ROLES.has(role);
}

export async function hashPassword(plain: string) {
  return hash(plain, 10);
}

export async function verifyPassword(plain: string, hashed: string) {
  return compare(plain, hashed);
}

/** Strip sensitive fields before returning a user to the client. */
export function publicUser(user: User): Omit<User, "passwordHash"> {
  const { passwordHash, ...rest } = user;
  void passwordHash;
  return rest;
}
