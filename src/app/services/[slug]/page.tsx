import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { getDb } from "@/lib/db";
import { services } from "@/db/schema";
import { Reveal } from "@/components/Motion";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const db = await getDb();
  const rows = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
  if (rows.length === 0) return { title: "Service not found" };
  return { title: rows[0].title, description: rows[0].shortDescription ?? undefined };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await getDb();
  const rows = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
  if (rows.length === 0 || !rows[0].published) notFound();
  const service = rows[0];

  return (
    <main className="pt-[72px]">
      <section className="relative h-[52vh] min-h-[380px] w-full overflow-hidden">
        <img src={service.heroImage ?? "/images/hero-01.jpg"} alt={service.title} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/25 to-transparent" aria-hidden />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
            <Link href="/services" className="mb-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink/70 hover:text-accent">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> All Services
            </Link>
            {service.category && <p className="eyebrow mb-3">{service.category}</p>}
            <h1 className="serif-display max-w-3xl text-5xl text-ink sm:text-6xl">{service.title}</h1>
          </div>
        </div>
      </section>

      <section className="bg-background">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:py-24">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow mb-4">Overview</p>
            <div className="prose-light text-lg leading-relaxed">
              {service.description?.split("\n").map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </Reveal>

          <div className="lg:col-span-5">
            {service.processSteps && service.processSteps.length > 0 && (
              <Reveal className="card p-7">
                <h2 className="eyebrow mb-5">Process</h2>
                <ol className="space-y-5">
                  {service.processSteps.map((step, i) => (
                    <li key={i} className="flex gap-4">
                      <span className="serif-display text-2xl text-accent">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3 className="text-sm font-semibold text-ink">{step.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-ink-muted">{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}

            {service.deliverables && service.deliverables.length > 0 && (
              <Reveal className="mt-6 border border-line bg-surface-muted p-7" delay={0.1}>
                <h2 className="eyebrow mb-5">Deliverables</h2>
                <ul className="space-y-3">
                  {service.deliverables.map((d, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-ink">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                      {d}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      <section className="bg-ink py-16 text-center text-background">
        <div className="mx-auto max-w-3xl px-5">
          <h2 className="serif-display text-4xl text-background">Commission this service</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/consultation" className="inline-flex h-12 items-center gap-2 rounded-sm bg-accent px-7 text-sm font-medium text-white hover:bg-accent-soft">
              Start a Project <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/estimate" className="inline-flex h-12 items-center rounded-sm border border-background/30 px-7 text-sm font-medium text-background hover:border-accent">
              Request an Estimate
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
