import type { Metadata } from "next";
import { EstimateForm } from "@/components/forms/EstimateForm";
import { Reveal } from "@/components/Motion";
import { SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Request an Estimate",
  description: `Request a detailed estimate for architecture, interiors or turnkey construction from ${SITE.fullName}, Ahmedabad.`,
};

export default function EstimatePage() {
  return (
    <main className="pt-[72px]">
      <header className="border-b border-line bg-surface-muted">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="eyebrow mb-4">Transparent Costing</p>
          <h1 className="serif-display max-w-3xl text-5xl text-ink sm:text-6xl">Request an Estimate</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted">
            Tell us about your project and we will prepare a clear, itemised estimate — no
            obligation, no pressure, just numbers you can plan around.
          </p>
        </div>
      </header>

      <section className="bg-background">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="card p-7 sm:p-10">
              <h2 className="serif-display text-3xl text-ink">Project Details</h2>
              <div className="mt-7">
                <EstimateForm />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.15} className="lg:col-span-5">
            <div className="space-y-6">
              <div className="card p-7">
                <h2 className="eyebrow mb-5">Our Estimate Includes</h2>
                <ul className="space-y-3 text-sm text-ink">
                  {[
                    "Design and documentation scope",
                    "Turnkey construction & BOQ",
                    "Material sourcing with provenance",
                    "Site management & supervision",
                    "Timeline and payment schedule",
                  ].map((t, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border border-line bg-surface-muted p-7 text-sm leading-relaxed text-ink-muted">
                Estimates are prepared by our project management team and are typically delivered
                within 3–5 business days of receiving your requirements.
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
