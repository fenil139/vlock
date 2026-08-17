import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Service", robots: { index: false } };

export default function TermsPage() {
  return (
    <main className="pt-[72px]">
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <p className="eyebrow mb-4">Legal</p>
        <h1 className="serif-display text-5xl text-ink">Terms of Service</h1>
        <div className="prose-light mt-10 space-y-6 text-sm">
          <p>
            By using the VLOCK STUDIO by RC website and client portal you agree to these terms.
          </p>
          <h2 className="serif-display text-2xl text-ink">Use of the Site</h2>
          <p>
            The public website is provided for information. Project imagery and content are the
            property of the Studio and may not be reproduced without written permission.
          </p>
          <h2 className="serif-display text-2xl text-ink">Client Portal</h2>
          <p>
            Access to the client portal is limited to authorised clients and Studio staff. Account
            credentials are personal and must not be shared. The Studio may suspend access that
            violates these terms.
          </p>
          <h2 className="serif-display text-2xl text-ink">Services</h2>
          <p>
            Estimates and consultations provided through the website are informational. Detailed
            scope, fees and timelines are agreed in a written engagement agreement.
          </p>
          <h2 className="serif-display text-2xl text-ink">Contact</h2>
          <p>
            For questions about these terms, contact the studio at Roseville Sky, 511, Nikol -
            Naroda Rd, opp. Pushkar Icon, New Naroda, Nikol, Ahmedabad, Gujarat 382350, India.
          </p>
        </div>
      </div>
    </main>
  );
}
