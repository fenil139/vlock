"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AppWindow,
  Building2,
  CalendarClock,
  FileText,
  FolderKanban,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  ReceiptText,
  Settings,
  Star,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { SessionContext, fetchMe, type SessionUser } from "@/components/admin/auth";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/featured-projects", label: "Featured Projects", icon: Star },
  { href: "/admin/categories", label: "Project Categories", icon: AppWindow },
  { href: "/admin/materials", label: "Materials & Palette", icon: Layers },
  { href: "/admin/services", label: "Services", icon: Package },
  { href: "/admin/inquiries", label: "Construction Inquiries", icon: Building2 },
  { href: "/admin/clients", label: "Clients", icon: Users },
  { href: "/admin/users", label: "Users & Roles", icon: UserPlus },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/appointments", label: "Appointments / Site Visits", icon: CalendarClock },
  { href: "/admin/documents", label: "Documents", icon: FileText },
  { href: "/admin/invoices", label: "Invoices", icon: ReceiptText },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null | "loading">("loading");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const reload = useCallback(async () => {
    setUser("loading");
    setUser(await fetchMe());
  }, []);

  useEffect(() => {
    reload();
  }, [reload, pathname]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.replace("/admin");
    router.refresh();
  };

  if (user === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-muted">
        <div className="flex flex-col items-center gap-4">
          <Logo height={36} />
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-accent" aria-hidden />
        </div>
      </div>
    );
  }

  // First screen at /admin is always authentication.
  if (!user) {
    return (
      <SessionContext.Provider value={{ user: null, reload }}>
        <AdminLogin />
      </SessionContext.Provider>
    );
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-surface-muted px-5 text-center">
        <Logo height={40} />
        <div>
          <h1 className="serif-display text-3xl text-ink">Unauthorized</h1>
          <p className="mt-3 max-w-sm text-sm text-ink-muted">
            Your account does not have access to the administration console.
          </p>
        </div>
        <Link href="/" className="text-sm font-medium text-accent hover:text-ink">
          Return to website
        </Link>
      </div>
    );
  }

  return (
    <SessionContext.Provider value={{ user, reload }}>
      <div className="min-h-screen bg-background lg:pl-64">
        {/* Mobile top bar */}
        <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
          <Logo height={28} />
          <button onClick={() => setSidebarOpen(true)} className="rounded p-2 text-ink" aria-label="Open admin menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-surface transition-transform duration-300 lg:translate-x-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
          aria-label="Admin navigation"
        >
          <div className="flex h-16 items-center justify-between border-b border-line px-5">
            <Link href="/admin" onClick={() => setSidebarOpen(false)}>
              <Logo height={26} />
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="rounded p-1.5 text-ink-muted lg:hidden" aria-label="Close admin menu">
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4">
            {NAV.map((item) => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "mb-0.5 flex items-center gap-3 rounded-sm px-3 py-2.5 text-[13px] font-medium transition-colors",
                    active ? "bg-ink text-background" : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-line p-4">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-wash text-sm font-semibold text-accent">
                {user.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                <p className="truncate text-[11px] uppercase tracking-wider text-ink-faint">{user.role}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex w-full items-center justify-center gap-2 rounded-sm border border-line px-3 py-2 text-xs font-medium text-ink-muted transition-colors hover:border-danger hover:text-danger"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden /> Logout
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <button
            className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          />
        )}

        <main className="min-h-screen">{children}</main>
      </div>
    </SessionContext.Provider>
  );
}
