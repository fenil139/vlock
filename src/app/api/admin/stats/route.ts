import { and, asc, count, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  appointments,
  invoices,
  leads,
  messages,
  payments,
  projectCategories,
  projects,
  services,
  testimonials,
  users,
} from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, json } from "@/lib/api";

export async function GET() {
  try {
    await requireAdmin();
    const db = await getDb();

    const now = new Date();
    const today = now.toISOString().slice(0, 10);

    const [
      projectCount,
      featuredCount,
      clientCount,
      leadCount,
      newLeads,
      pendingLeads,
      serviceCount,
      reviewCount,
      upcomingAppointments,
      outstandingInvoices,
      unreadMessages,
      revenueAgg,
      paymentRows,
      catRows,
      statusRows,
      leadRows,
      recentProjects,
    ] = await Promise.all([
      db.select({ n: count() }).from(projects),
      db.select({ n: count() }).from(projects).where(eq(projects.featured, true)),
      db.select({ n: count() }).from(users).where(eq(users.role, "CLIENT")),
      db.select({ n: count() }).from(leads),
      db.select({ n: count() }).from(leads).where(eq(leads.status, "NEW")),
      db.select({ n: count() }).from(leads).where(inArray(leads.status, ["NEW", "CONTACTED"])),
      db.select({ n: count() }).from(services),
      db.select({ n: count() }).from(testimonials),
      db
        .select({ n: count() })
        .from(appointments)
        .where(and(sql`${appointments.date} >= ${today}`, inArray(appointments.status, ["PENDING", "CONFIRMED"]))),
      db
        .select({ n: count() })
        .from(invoices)
        .where(inArray(invoices.status, ["SENT", "PARTIALLY_PAID"])),
      db.select({ n: count() }).from(messages).where(sql`${messages.readAt} is null`),
      db.select({ total: sql<number>`coalesce(sum(${payments.amount}), 0)` }).from(payments),
      db.select({ amount: payments.amount, paidAt: payments.paidAt }).from(payments),
      db
        .select({ name: projectCategories.name })
        .from(projects)
        .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id)),
      db.select({ status: projects.status, n: count() }).from(projects).groupBy(projects.status),
      db.select({ status: leads.status, n: count() }).from(leads).groupBy(leads.status),
      db
        .select({
          id: projects.id,
          title: projects.title,
          slug: projects.slug,
          status: projects.status,
          featured: projects.featured,
          createdAt: projects.createdAt,
        })
        .from(projects)
        .orderBy(desc(projects.createdAt))
        .limit(5),
    ]);

    // Monthly revenue trend (last 6 months)
    const monthly: { month: string; revenue: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const revenue = paymentRows
        .filter((p) => {
          if (!p.paidAt) return false;
          const pd = new Date(p.paidAt);
          return `${pd.getFullYear()}-${String(pd.getMonth() + 1).padStart(2, "0")}` === key;
        })
        .reduce((sum, p) => sum + (p.amount ?? 0), 0);
      monthly.push({ month: d.toLocaleString("en-IN", { month: "short" }), revenue });
    }

    const catAcc: Record<string, number> = {};
    for (const r of catRows) catAcc[r.name ?? "Uncategorised"] = (catAcc[r.name ?? "Uncategorised"] ?? 0) + 1;
    const categoryCounts = Object.entries(catAcc).map(([name, value]) => ({ name, value }));

    return json({
      totals: {
        projects: projectCount[0].n,
        featured: featuredCount[0].n,
        clients: clientCount[0].n,
        inquiries: leadCount[0].n,
        newInquiries: newLeads[0].n,
        pendingInquiries: pendingLeads[0].n,
        services: serviceCount[0].n,
        reviews: reviewCount[0].n,
        upcomingAppointments: upcomingAppointments[0].n,
        outstandingInvoices: outstandingInvoices[0].n,
        unreadMessages: unreadMessages[0].n,
        revenue: Number(revenueAgg[0].total ?? 0),
      },
      revenueMonthly: monthly,
      categoryCounts,
      projectStatus: statusRows,
      inquiryStatus: leadRows,
      recentProjects,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
