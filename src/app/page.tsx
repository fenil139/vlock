import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/Hero";
import { FeaturedProjects } from "@/components/FeaturedProjects";
import { ServicesSection } from "@/components/ServicesSection";
import { MaterialsSection } from "@/components/MaterialsSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

const process = [
  { n: "01", title: "Discover", text: "Spatial audit, site survey and lifestyle mapping." },
  { n: "02", title: "Define", text: "Programme, budget and design brief." },
  { n: "03", title: "Design", text: "Concept, material direction and 3D visualisation." },
  { n: "04", title: "Develop", text: "Drawings, engineering coordination and approvals." },
  { n: "05", title: "Execute", text: "Turnkey site execution with weekly reporting." },
  { n: "06", title: "Deliver", text: "Snag-free handover and after-care." },
];

export default function HomePage() {
  return (
    <>
      {/* ---------------------------------------------------------- */}
      {/* Hero                                                       */}
      {/* ---------------------------------------------------------- */}
      <Hero />

      {/* ---------------------------------------------------------- */}
      {/* Philosophy                                                 */}
      {/* ---------------------------------------------------------- */}
      <section className="bg-background">
        <div className="mx-auto max-w-4xl px-5 py-20 text-center sm:px-8 sm:py-28">
          <p className="eyebrow mb-6">The VLOCK Philosophy</p>
          <blockquote className="serif-display text-3xl leading-snug text-ink sm:text-5xl">
            &ldquo;We design spaces that balance architecture, material, light and human experience.&rdquo;
          </blockquote>
          <p className="mx-auto mt-8 max-w-2xl text-base leading-relaxed text-ink-muted">
            Operating at the intersection of monolithic structural architecture and white-glove
            interior execution, {SITE.fullName} unites conceptual design, raw material engineering
            and site execution into one seamless discipline.
          </p>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* Featured projects                                          */}
      {/* ---------------------------------------------------------- */}
      <FeaturedProjects />

      {/* ---------------------------------------------------------- */}
      {/* Services                                                   */}
      {/* ---------------------------------------------------------- */}
      <ServicesSection />

      {/* ---------------------------------------------------------- */}
      {/* Process                                                    */}
      {/* ---------------------------------------------------------- */}
      <section className="bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <p className="eyebrow mb-4">Methodology</p>
          <h2 className="serif-display max-w-2xl text-4xl text-ink sm:text-5xl">The 01–06 Project Process</h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-3">
            {process.map((s, i) => (
              <div
                key={s.n}
                className="group bg-surface p-8 transition-colors duration-500 hover:bg-surface-muted"
              >
                <p className="text-xs font-semibold tracking-[0.3em] text-accent">{s.n}</p>
                <h3 className="serif-display mt-3 text-2xl text-ink">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{s.text}</p>
                {i === process.length - 1 && (
                  <span className="sr-only">Final delivery stage</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* Materials                                                  */}
      {/* ---------------------------------------------------------- */}
      <MaterialsSection />

      {/* ---------------------------------------------------------- */}
      {/* Testimonials                                               */}
      {/* ---------------------------------------------------------- */}
      <TestimonialsSection />

      {/* ---------------------------------------------------------- */}
      {/* CTA                                                        */}
      {/* ---------------------------------------------------------- */}
      <section className="bg-ink text-background">
        <div className="mx-auto max-w-5xl px-5 py-20 text-center sm:px-8 sm:py-28">
          <p className="eyebrow mb-6 !text-accent-soft">Commission Your Vision</p>
          <h2 className="serif-display text-4xl text-background sm:text-6xl">
            Let&rsquo;s create something timeless.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-background/70">
            Whether a ground-up residence, flagship corporate headquarters or full turnkey
            renovation, {SITE.fullName} brings unmatched architectural rigour to every commission.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/consultation"
              className="inline-flex h-12 items-center rounded-sm bg-accent px-7 text-sm font-medium text-white transition-colors duration-300 hover:bg-accent-soft"
            >
              Start Your Project
            </Link>
            <Link
              href="/estimate"
              className="inline-flex h-12 items-center rounded-sm border border-background/30 px-7 text-sm font-medium text-background transition-colors duration-300 hover:border-accent hover:text-accent-soft"
            >
              Request an Estimate
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
