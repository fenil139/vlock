import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "vlock-dev-secret-change-me");

type Session = { userId: string; role: string } | null;

async function readSession(req: NextRequest): Promise<Session> {
  const token = req.cookies.get("vlock_token")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return { userId: String(payload.sub || ""), role: String(payload.role || "") };
  } catch {
    return null;
  }
}

const ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN"]);

export async function middleware(req: NextRequest) {
  const session = await readSession(req);
  const { pathname } = req.nextUrl;

  // Protect the client portal — every dashboard route requires a valid session.
  if (pathname.startsWith("/dashboard")) {
    if (!session) return NextResponse.redirect(new URL("/login", req.url));
  }

  // Protect admin sub-routes. /admin itself is the dedicated admin login gate
  // and decides whether to render the dashboard.
  if (pathname.startsWith("/admin") && pathname !== "/admin") {
    if (!session || !ADMIN_ROLES.has(session.role)) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
  }

  // Logged-in users hitting the login or signup pages go straight to their home.
  if ((pathname === "/login" || pathname === "/signup") && session) {
    return NextResponse.redirect(
      new URL(ADMIN_ROLES.has(session.role) ? "/admin" : "/dashboard", req.url)
    );
  }

  // A non-admin authenticated user visiting /admin should not see admin content.
  if (pathname === "/admin" && session && !ADMIN_ROLES.has(session.role)) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup", "/admin/:path*"],
};
