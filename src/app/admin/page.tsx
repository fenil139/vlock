"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  FolderKanban,
  Mail,
  ReceiptText,
  Star,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatusBadge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Feedback";
import { useSession } from "@/components/admin/auth";
import { formatCurrency } from "@/lib/utils";

type Stats = {
  totals: {
    projects: number;
    featured: number;
    clients: number;
    inquiries: number;
    newInquiries: number;
    pendingInquiries: number;
    services: number;
    reviews: number;
    upcomingAppointments: number;
    outstandingInvoices: number;
    unreadMessages: number;
    revenue: number;
  };
  revenueMonthly: Array<{ month: string; revenue: number }>;
  categoryCounts: Array<{ name: string; value: number }>;
  projectStatus: Array<{ status: string; n: number }>;
  inquiryStatus: Array<{ status: string; n: number }>;
  recentProjects: Array<{ id: string; title: string; slug: string; status: string; featured: boolean }>;
};

const PIE_COLORS = ["#A88A5A", "#C5A880", "#8A7350", "#DDD9D0", "#5F5B54", "#EFEDE7"];

export default function AdminDashboardPage() {
  const { user } = useSession();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load stats");
      setStats(await res.json());
    } catch {
      setError("Unable to load dashboard data.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cards = stats
    ? [
        { label: "Total Projects", value: stats.totals.projects, icon: FolderKanban, href: "/admin/projects" },
        { label: "Featured Projects", value: stats.totals.featured, icon: Star, href: "/admin/featured-projects" },
        { label: "Active Clients", value: stats.totals.clients, icon: Users, href: "/admin/clients" },
        { label: "New Inquiries", value: stats.totals.newInquiries, icon: Building2, href: "/admin/inquiries" },
        { label: "Pending Inquiries", value: stats.totals.pendingInquiries, icon: Building2, href: "/admin/inquiries" },
        { label: "Services", value: stats.totals.services, icon: Star, href: "/admin/services" },
        { label: "Reviews", value: stats.totals.reviews, icon: Star, href: "/admin/reviews" },
        { label: "Upcoming Site Visits", value: stats.totals.upcomingAppointments, icon: CalendarClock, href: "/admin/appointments" },
        { label: "Outstanding Invoices", value: stats.totals.outstandingInvoices, icon: ReceiptText, href: "/admin/invoices" },
        { label: "Unread Messages", value: stats.totals.unreadMessages, icon: Mail, href: "/admin/messages" },
      ]
    : [];

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Administration Console</p>
          <h1 className="serif-display text-4xl text-ink">Studio Analytics & Management</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Welcome back, {user?.name?.split(" ")[0]}. Here is what is happening across the studio.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wider text-ink-faint">Total Revenue</p>
          <p className="serif-display text-3xl text-ink">{stats ? formatCurrency(stats.totals.revenue) : "—"}</p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-sm border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      {!stats && !error && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      )}

      {stats && (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {cards.map((c) => (
              <Link
                key={c.label}
                href={c.href}
                className="card group rounded-lg p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card"
              >
                <div className="flex items-center justify-between">
                  <c.icon className="h-4 w-4 text-accent" aria-hidden />
                  <ArrowRight className="h-3.5 w-3.5 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                </div>
                <p className="serif-display mt-4 text-3xl text-ink">{c.value}</p>
                <p className="mt-1 text-xs text-ink-muted">{c.label}</p>
              </Link>
            ))}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="card rounded-lg p-6">
              <h2 className="eyebrow mb-6">Monthly Revenue Trend</h2>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={stats.revenueMonthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E4DD" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#77736B" }} axisLine={{ stroke: "#DDD9D0" }} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#77736B" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 100000)}L`} />
                  <Tooltip
                    formatter={(value) => [formatCurrency(Number(value)), "Revenue"]}
                    contentStyle={{ borderRadius: 8, border: "1px solid #E7E4DD", fontSize: 12 }}
                  />
                  <Bar dataKey="revenue" fill="#A88A5A" radius={[3, 3, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card rounded-lg p-6">
              <h2 className="eyebrow mb-6">Projects by Category</h2>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={stats.categoryCounts} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                    {stats.categoryCounts.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #E7E4DD", fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="card rounded-lg p-6 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="eyebrow">Recent Projects</h2>
                <Link href="/admin/projects" className="text-xs font-medium text-accent hover:text-ink">
                  Manage all →
                </Link>
              </div>
              <ul className="mt-5 divide-y divide-line-soft">
                {stats.recentProjects.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="truncate text-sm font-medium text-ink">{p.title}</span>
                      {p.featured && (
                        <span className="rounded-full bg-accent-wash px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
                          Featured
                        </span>
                      )}
                    </div>
                    <StatusBadge status={p.status} />
                  </li>
                ))}
                {stats.recentProjects.length === 0 && (
                  <li className="py-6 text-center text-sm text-ink-faint">No projects yet.</li>
                )}
              </ul>
            </div>

            <div className="card rounded-lg p-6">
              <h2 className="eyebrow mb-5">Inquiry Pipeline</h2>
              <div className="space-y-3">
                {stats.inquiryStatus.map((s) => (
                  <div key={s.status} className="flex items-center justify-between text-sm">
                    <span className="text-ink-muted">{s.status}</span>
                    <span className="font-semibold text-ink">{s.n}</span>
                  </div>
                ))}
                {stats.inquiryStatus.length === 0 && <p className="text-sm text-ink-faint">No inquiries yet.</p>}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
