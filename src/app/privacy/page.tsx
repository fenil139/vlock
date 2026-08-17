import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy", robots: { index: false } };

export default function PrivacyPage() {
  return (
    <main className="pt-[72px]">
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <p className="eyebrow mb-4">Legal</p>
        <h1 className="serif-display text-5xl text-ink">Privacy Policy</h1>
        <div className="prose-light mt-10 space-y-6 text-sm">
          <p>
            VLOCK STUDIO by RC (&ldquo;the Studio&rdquo;) respects your privacy. This policy explains what
            information we collect when you use our website and how it is used.
          </p>
          <h2 className="serif-display text-2xl text-ink">Information We Collect</h2>
          <p>
            When you submit a contact form, consultation request or estimate request, we collect the
            details you provide — name, email, phone and project information. Client portal accounts
            store the data you and the Studio add (projects, documents, invoices, messages).
          </p>
          <h2 className="serif-display text-2xl text-ink">How We Use It</h2>
          <p>
            Your information is used solely to respond to enquiries, deliver studio services,
            manage client projects and improve our website. We do not sell personal data to third
            parties.
          </p>
          <h2 className="serif-display text-2xl text-ink">Data Security</h2>
          <p>
            Passwords are stored as hashes. Access to the client portal and administrative areas is
            authenticated and authorization-checked on the server.
          </p>
          <h2 className="serif-display text-2xl text-ink">Contact</h2>
          <p>
            For privacy enquiries, contact the studio at Roseville Sky, 511, Nikol - Naroda Rd, opp.
            Pushkar Icon, New Naroda, Nikol, Ahmedabad, Gujarat 382350, India.
          </p>
        </div>
      </div>
    </main>
  );
}
