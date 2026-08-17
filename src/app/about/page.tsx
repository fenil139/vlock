import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { MapPin } from "lucide-react";
import { getDb } from "@/lib/db";
import { teamMembers } from "@/db/schema";
import { ADDRESS, MAPS, SITE } from "@/lib/constants";
import { Reveal, Stagger, StaggerItem } from "@/components/Motion";
import { ImageWithFallback } from "@/components/ImageWithFallback";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description: `About ${SITE.fullName} — a premium architecture, interior design and turnkey construction studio based in Ahmedabad, India.`,
};

const values = [
  { title: "Monolithic Architecture", text: "Simple, sculptural forms in concrete, stone and steel — built to be lived in for generations." },
  { title: "White-Glove Interiors", text: "Bespoke joinery, curated materials and precision execution in every interior we design." },
  { title: "Material Integrity", text: "We source directly from quarries and ateliers, and we document provenance on every project." },
  { title: "One Accountable Team", text: "Design and construction under one roof — one point of contact from sketch to handover." },
];

export default async function AboutPage() {
  const db = await getDb();
  const team = await db.select().from(teamMembers).orderBy(asc(teamMembers.sortOrder));

  return (
    <main className="pt-[72px]">
      <header className="border-b border-line bg-surface-muted">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="eyebrow mb-4">The Studio</p>
          <h1 className="serif-display max-w-4xl text-5xl leading-tight text-ink sm:text-7xl">
            Architecture, material and light — under one disciplined roof.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-muted">
            {SITE.fullName} is a full-service architecture, interior design and turnkey construction
            studio headquartered in Ahmedabad. We design and build residences, commercial
            headquarters and hospitality spaces for clients who value craft, restraint and permanence.
          </p>
        </div>
      </header>

      <section className="bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
          <Reveal className="grid items-center gap-12 lg:grid-cols-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
              <ImageWithFallback src="/images/interior-01.jpg" alt="VLOCK STUDIO interior design detail" className="h-full w-full" fill />
            </div>
            <div>
              <p className="eyebrow mb-4">Our Philosophy</p>
              <h2 className="serif-display text-4xl text-ink">Design that balances architecture, material, light and human experience.</h2>
              <p className="mt-6 leading-relaxed text-ink-muted">
                We operate at the intersection of monolithic structural architecture and white-glove
                interior execution. Every commission is treated as a single discipline: the structure,
                the interior, the material palette and the construction programme are designed together,
                so nothing is lost between drawing and reality.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-background">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="eyebrow mb-4">Principles</p>
          <Stagger className="grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2">
            {values.map((v) => (
              <StaggerItem key={v.title} className="bg-background p-8">
                <h3 className="serif-display text-2xl text-ink">{v.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{v.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {team.length > 0 && (
        <section className="bg-surface-muted">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
            <p className="eyebrow mb-4">The Team</p>
            <h2 className="serif-display text-4xl text-ink sm:text-5xl">People Behind the Studio</h2>
            <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((m) => (
                <StaggerItem key={m.id}>
                  <div className="card overflow-hidden">
                    <div className="aspect-[4/3]">
                      <ImageWithFallback src={m.image} alt={m.name} className="h-full w-full" />
                    </div>
                    <div className="p-6">
                      <h3 className="serif-display text-2xl text-ink">{m.name}</h3>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{m.role}</p>
                      {m.bio && <p className="mt-3 text-sm leading-relaxed text-ink-muted">{m.bio}</p>}
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      <section className="bg-ink py-16 text-center text-background">
        <div className="mx-auto max-w-3xl px-5">
          <h2 className="serif-display text-4xl text-background">Visit the Ahmedabad Studio</h2>
          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-background/70">
            {ADDRESS.building}, {ADDRESS.line1}, {ADDRESS.line2}, {ADDRESS.city}, {ADDRESS.region}, {ADDRESS.country}
          </p>
          <a
            href={MAPS.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex items-center gap-2 rounded-sm bg-accent px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-accent-soft"
          >
            <MapPin className="h-4 w-4" aria-hidden /> Open in Google Maps
          </a>
        </div>
      </section>
    </main>
  );
}
