import type { Metadata } from "next";
import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/ContactForm";
import { Reveal } from "@/components/Motion";
import { ADDRESS, CONTACT, MAPS, SITE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${SITE.fullName} — Roseville Sky, Nikol, Ahmedabad. Architecture, interiors and turnkey construction consultations.`,
};

export default function ContactPage() {
  return (
    <main className="pt-[72px]">
      <header className="border-b border-line bg-surface-muted">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="eyebrow mb-4">Get in Touch</p>
          <h1 className="serif-display text-5xl text-ink sm:text-6xl">Contact the Studio</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted">
            Tell us about your project — a member of the studio will respond within one business day.
          </p>
        </div>
      </header>

      <section className="bg-background">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="card p-7 sm:p-10">
              <h2 className="serif-display text-3xl text-ink">Send a Message</h2>
              <div className="mt-7">
                <ContactForm />
              </div>
            </div>
          </Reveal>

          <div className="space-y-6 lg:col-span-5">
            <Reveal delay={0.1} className="card p-7">
              <h2 className="eyebrow mb-5">Ahmedabad Studio</h2>
              <address className="not-italic">
                <p className="text-sm leading-relaxed text-ink-muted">
                  {ADDRESS.building},
                  <br />
                  {ADDRESS.line1},
                  <br />
                  {ADDRESS.line2},
                  <br />
                  {ADDRESS.city}, {ADDRESS.region},
                  <br />
                  {ADDRESS.country}
                </p>
                <a
                  href={MAPS.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-sm border border-line bg-surface-muted px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  <MapPin className="h-4 w-4 text-accent" aria-hidden /> Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              </address>
            </Reveal>

            <Reveal delay={0.18} className="card p-7">
              <h2 className="eyebrow mb-5">Studio Contact</h2>
              <ul className="space-y-4 text-sm text-ink-muted">
                {CONTACT.people.map((p) => (
                  <li key={p.name} className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                    <span>
                      <span className="block font-medium text-ink">{p.name}</span>
                      <a href={`tel:${p.phone.replace(/\s/g, "")}`} className="transition-colors hover:text-accent">
                        {p.phone}
                      </a>
                    </span>
                  </li>
                ))}
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                  <span className="space-y-1">
                    {CONTACT.emails.map((e) => (
                      <a key={e} href={`mailto:${e}`} className="block transition-colors hover:text-accent">
                        {e}
                      </a>
                    ))}
                  </span>
                </li>
                {CONTACT.hours && (
                  <li className="flex items-center gap-3">
                    <Clock className="h-4 w-4 shrink-0 text-accent" aria-hidden />
                    {CONTACT.hours}
                  </li>
                )}
              </ul>
            </Reveal>

            <Reveal delay={0.26} className="overflow-hidden rounded-sm border border-line shadow-soft">
              <iframe
                title="VLOCK STUDIO — Roseville Sky, Nikol, Ahmedabad on Google Maps"
                src={MAPS.embed}
                className="h-[300px] w-full border-0"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </Reveal>
          </div>
        </div>
      </section>
    </main>
  );
}
