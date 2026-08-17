"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarClock, FileText, FolderKanban, Mail, ReceiptText } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { ProgressBar } from "@/components/dashboard/ProgressBar";
import { StatusBadge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Feedback";
import { useSession } from "@/components/admin/auth";
import { formatCurrency, formatDate } from "@/lib/utils";

type Overview = {
  clientName: string;
  projects: Array<{ id: string; title: string; status: string; progress: number; heroImage?: string | null }>;
  milestones: Array<{ id: string; projectId: string; title: string; status: string; dueDate?: string | null }>;
  documents: Array<{ id: string; title: string; category: string; createdAt?: string | Date | null }>;
  invoices: Array<{ id: string; number: string; status: string; issueDate?: string | null }>;
  appointments: Array<{ id: string; type: string; date: string; time: string; status: string }>;
  conversations: Array<{ id: string; subject: string }>;
  unreadMessages: number;
  totalOutstanding: number;
};

export default function ClientDashboardPage() {
  const { user } = useSession();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/client/overview", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch {
      setError("Could not load your dashboard.");
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (error) {
    return (
      <div className="p-5 sm:p-8">
        <p role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Client Portal</p>
          <h1 className="serif-display text-4xl text-ink">Welcome, {user?.name?.split(" ")[0] ?? "there"}.</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Here is the current status of your projects with {data?.projects?.length ? "VLOCK STUDIO" : "VLOCK STUDIO"}.
          </p>
        </div>
        <Link href="/dashboard/appointments" className="inline-flex h-11 items-center gap-2 rounded-sm bg-ink px-5 text-sm font-medium text-background transition-colors hover:bg-accent">
          <CalendarClock className="h-4 w-4" aria-hidden /> Schedule a Visit
        </Link>
      </div>

      {!data && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
        </div>
      )}

      {data && (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Active Projects" value={data.projects.length} href="/dashboard/projects" />
            <StatCard label="Project Documents" value={data.documents.length} href="/dashboard/documents" />
            <StatCard label="Outstanding Amount" value={formatCurrency(data.totalOutstanding)} href="/dashboard/invoices" note="Across sent invoices" />
            <StatCard label="Unread Messages" value={data.unreadMessages} href="/dashboard/messages" />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="card rounded-lg p-6 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="eyebrow">My Projects</h2>
                <Link href="/dashboard/projects" className="text-xs font-medium text-accent hover:text-ink">View all →</Link>
              </div>
              {data.projects.length === 0 && (
                <p className="mt-6 rounded-sm border border-dashed border-line px-4 py-10 text-center text-sm text-ink-muted">
                  You don&rsquo;t have any active projects yet.
                </p>
              )}
              <ul className="mt-5 space-y-5">
                {data.projects.map((p) => (
                  <li key={p.id}>
                    <Link href={`/dashboard/projects/${p.id}`} className="block rounded-sm border border-line-soft p-4 transition-all duration-300 hover:border-accent/50 hover:shadow-soft">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <FolderKanban className="h-4 w-4 text-accent" aria-hidden />
                          <p className="font-semibold text-ink">{p.title}</p>
                        </div>
                        <StatusBadge status={p.status} />
                      </div>
                      <div className="mt-3">
                        <ProgressBar value={p.progress} label="Project progress" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-6">
              <div className="card rounded-lg p-6">
                <h2 className="eyebrow mb-4">Upcoming Milestones</h2>
                {data.milestones.filter((m) => m.status !== "COMPLETED").length === 0 && (
                  <p className="text-sm text-ink-muted">All milestones completed — congratulations! 🎉</p>
                )}
                <ul className="space-y-3">
                  {data.milestones.filter((m) => m.status !== "COMPLETED").slice(0, 4).map((m) => (
                    <li key={m.id} className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-ink">{m.title}</span>
                      <StatusBadge status={m.status} />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card rounded-lg p-6">
                <h2 className="eyebrow mb-4">Upcoming Visits</h2>
                {data.appointments.length === 0 && <p className="text-sm text-ink-muted">No upcoming appointments.</p>}
                <ul className="space-y-3">
                  {data.appointments.slice(0, 3).map((a) => (
                    <li key={a.id} className="text-sm">
                      <p className="font-medium text-ink">{a.type.replace(/_/g, " ")}</p>
                      <p className="text-xs text-ink-faint">{formatDate(a.date)} · {a.time} · <StatusBadge status={a.status} /></p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="card rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h2 className="eyebrow">Recent Documents</h2>
                <Link href="/dashboard/documents" className="text-xs font-medium text-accent hover:text-ink">All →</Link>
              </div>
              {data.documents.length === 0 && <p className="mt-4 text-sm text-ink-muted">No documents yet.</p>}
              <ul className="mt-4 space-y-3">
                {data.documents.slice(0, 4).map((d) => (
                  <li key={d.id} className="flex items-center gap-3 text-sm">
                    <FileText className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-ink">{d.title}</span>
                    <span className="text-[10px] text-ink-faint">{d.category}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h2 className="eyebrow">Invoices</h2>
                <Link href="/dashboard/invoices" className="text-xs font-medium text-accent hover:text-ink">All →</Link>
              </div>
              {data.invoices.length === 0 && <p className="mt-4 text-sm text-ink-muted">No invoices yet.</p>}
              <ul className="mt-4 space-y-3">
                {data.invoices.slice(0, 4).map((i) => (
                  <li key={i.id} className="flex items-center gap-3 text-sm">
                    <ReceiptText className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-ink">{i.number}</span>
                    <StatusBadge status={i.status} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="card rounded-lg p-6">
              <div className="flex items-center justify-between">
                <h2 className="eyebrow">Messages</h2>
                <Link href="/dashboard/messages" className="text-xs font-medium text-accent hover:text-ink">Open →</Link>
              </div>
              {data.conversations?.length === 0 || !data.conversations ? (
                <p className="mt-4 text-sm text-ink-muted">No conversations yet.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {data.conversations.slice(0, 3).map((c: { id: string; subject: string }) => (
                    <li key={c.id} className="flex items-center gap-3 text-sm">
                      <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                      <span className="truncate text-ink">{c.subject}</span>
                    </li>
                  ))}
                </ul>
              )}
              <Link href="/dashboard/messages" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-ink">
                Open Messages <ArrowRight className="h-3 w-3" aria-hidden />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
