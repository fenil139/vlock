import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ADDRESS, CONTACT, MAPS, SITE } from "@/lib/constants";

const explore = [
  { label: "Projects", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "Materials", href: "/materials" },
  { label: "Before & After", href: "/before-after" },
  { label: "Journal", href: "/journal" },
];

const studio = [
  { label: "About", href: "/about" },
  { label: "Estimate", href: "/estimate" },
  { label: "Consultation", href: "/consultation" },
  { label: "Contact", href: "/contact" },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface-muted">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo height={38} />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ink-muted">
              {SITE.fullName} is a premium architecture, interior design and turnkey construction
              studio — uniting conceptual design, raw material engineering and site execution
              under one roof.
            </p>
            <p className="eyebrow mt-8">{SITE.tagline}</p>
          </div>

          <div className="md:col-span-2">
            <h3 className="eyebrow mb-5">Explore</h3>
            <ul className="space-y-3">
              {explore.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="group inline-flex items-center gap-1 text-sm text-ink-muted transition-colors hover:text-accent"
                  >
                    {l.label}
                    <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="eyebrow mb-5">Studio</h3>
            <ul className="space-y-3">
              {studio.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="group inline-flex items-center gap-1 text-sm text-ink-muted transition-colors hover:text-accent"
                  >
                    {l.label}
                    <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="eyebrow mb-5">Ahmedabad Studio</h3>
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
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent transition-colors hover:text-ink"
              >
                <MapPin className="h-4 w-4" aria-hidden />
                Open in Google Maps
              </a>
            </address>

            <h3 className="eyebrow mt-8 mb-4">Contact</h3>
            <ul className="space-y-2.5 text-sm">
              {CONTACT.people.map((p) => (
                <li key={p.name} className="flex items-start gap-2.5 text-ink-muted">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                  <span>
                    <span className="block font-medium text-ink">{p.name}</span>
                    <a href={`tel:${p.phone.replace(/\s/g, "")}`} className="transition-colors hover:text-accent">
                      {p.phone}
                    </a>
                  </span>
                </li>
              ))}
              <li className="flex items-start gap-2.5 text-ink-muted">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <span className="space-y-1">
                  {CONTACT.emails.map((e) => (
                    <a key={e} href={`mailto:${e}`} className="block transition-colors hover:text-accent">
                      {e}
                    </a>
                  ))}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row">
          <p className="text-xs text-ink-faint">
            © {new Date().getFullYear()} {SITE.fullName}. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="text-xs text-ink-faint transition-colors hover:text-accent">
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-xs text-ink-faint transition-colors hover:text-accent">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
