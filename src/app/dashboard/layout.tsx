"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarClock,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  ReceiptText,
  User,
  X,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { SessionContext, fetchMe, type SessionUser } from "@/components/admin/auth";
import { LoginForm } from "@/components/forms/LoginForm";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/projects", label: "My Projects & Timeline", icon: FolderKanban },
  { href: "/dashboard/documents", label: "Documents", icon: FileText },
  { href: "/dashboard/invoices", label: "Invoices", icon: ReceiptText },
  { href: "/dashboard/messages", label: "Messages", icon: Mail },
  { href: "/dashboard/appointments", label: "Schedule a Visit", icon: CalendarClock },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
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
    router.replace("/login");
    router.refresh();
  };

  if (user === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Logo height={36} />
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-accent" aria-hidden />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-5 py-24">
        <LoginForm />
      </div>
    );
  }

  if (user.role !== "CLIENT") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-5 text-center">
        <Logo height={40} />
        <div>
          <h1 className="serif-display text-3xl text-ink">Client portal only</h1>
          <p className="mt-3 max-w-sm text-sm text-ink-muted">
            This portal is for clients. Staff accounts should use the administration console.
          </p>
        </div>
        <Link href="/admin" className="text-sm font-medium text-accent hover:text-ink">Go to Admin Console</Link>
      </div>
    );
  }

  return (
    <SessionContext.Provider value={{ user, reload }}>
      <div className="min-h-screen bg-background lg:pl-64">
        <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
          <Logo height={28} />
          <button onClick={() => setSidebarOpen(true)} className="rounded p-2 text-ink" aria-label="Open client menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>

        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-surface transition-transform duration-300 lg:translate-x-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
          aria-label="Client portal navigation"
        >
          <div className="flex h-16 items-center justify-between border-b border-line px-5">
            <Link href="/dashboard" onClick={() => setSidebarOpen(false)}>
              <Logo height={26} />
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="rounded p-1.5 text-ink-muted lg:hidden" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="border-b border-line px-5 py-4">
            <p className="eyebrow !text-[10px]">Client Portal</p>
            <p className="mt-1 truncate text-sm font-semibold text-ink">{user.name}</p>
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
            <Link
              href="/"
              className="mb-2 block text-center text-xs font-medium text-ink-faint transition-colors hover:text-accent"
            >
              ← Back to website
            </Link>
            <button
              onClick={logout}
              className="flex w-full items-center justify-center gap-2 rounded-sm border border-line px-3 py-2 text-xs font-medium text-ink-muted transition-colors hover:border-danger hover:text-danger"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden /> Logout
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <button className="fixed inset-0 z-40 bg-ink/40 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close menu" />
        )}

        <main className="min-h-screen">{children}</main>
      </div>
    </SessionContext.Provider>
  );
}
