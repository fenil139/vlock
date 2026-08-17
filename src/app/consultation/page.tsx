import type { Metadata } from "next";
import { ConsultationForm } from "@/components/forms/ConsultationForm";
import { Reveal } from "@/components/Motion";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Book a Consultation",
  description: `Book a design consultation with ${SITE.fullName} — architecture, interiors, turnkey construction and material curation in Ahmedabad.`,
};

export default function ConsultationPage() {
  return (
    <main className="pt-[72px]">
      <header className="border-b border-line bg-surface-muted">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="eyebrow mb-4">Start a Project</p>
          <h1 className="serif-display max-w-3xl text-5xl text-ink sm:text-6xl">Book a Consultation</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted">
            Every project begins with a conversation. Share a few details and our studio will
            schedule a consultation — in person at the Ahmedabad studio, online, or on site.
          </p>
        </div>
      </header>

      <section className="bg-background">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="card p-7 sm:p-10">
              <h2 className="serif-display text-3xl text-ink">Consultation Request</h2>
              <div className="mt-7">
                <ConsultationForm />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.15} className="lg:col-span-5">
            <div className="space-y-6">
              <div className="card p-7">
                <h2 className="eyebrow mb-5">What Happens Next</h2>
                <ol className="space-y-5">
                  {[
                    ["We review", "Your request is reviewed by the studio within one business day."],
                    ["We schedule", "We propose a time — in person, online or on site."],
                    ["We listen", "A free initial consultation covers scope, budget and timeline."],
                    ["We plan", "You receive a clear engagement proposal with next steps."],
                  ].map(([t, d], i) => (
                    <li key={i} className="flex gap-4">
                      <span className="serif-display text-2xl text-accent">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3 className="text-sm font-semibold text-ink">{t}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-ink-muted">{d}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="border border-line bg-surface-muted p-7">
                <h2 className="eyebrow mb-3">Prefer to Talk First?</h2>
                <p className="text-sm leading-relaxed text-ink-muted">
                  Visit the studio at Roseville Sky, 511, Nikol - Naroda Rd, opp. Pushkar Icon,
                  New Naroda, Nikol, Ahmedabad, Gujarat 382350 — or use the contact page to reach us.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
