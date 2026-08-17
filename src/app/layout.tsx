import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { SiteShell } from "@/components/SiteShell";
import { ADDRESS, SITE } from "@/lib/constants";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://vlockstudio.example.com"),
  title: {
    default: `${SITE.fullName} | Architecture, Interiors & Construction — Ahmedabad`,
    template: `%s | ${SITE.fullName}`,
  },
  description: SITE.description,
  keywords: [
    "interior design Ahmedabad",
    "architecture studio Ahmedabad",
    "turnkey construction",
    "luxury interiors",
    "commercial design",
    "hospitality design",
    "residential architecture",
    "3D visualization",
    "VLOCK STUDIO",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: SITE.fullName,
    title: `${SITE.fullName} | Architecture, Interiors & Construction`,
    description: SITE.description,
    images: [{ url: "/og-image.jpg", width: 1200, height: 1200, alt: SITE.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.fullName} | Architecture, Interiors & Construction`,
    description: SITE.description,
    images: ["/og-image.jpg"],
  },
  icons: {
    icon: "/icon.png",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="overflow-safe bg-background font-sans text-ink antialiased">
        <ToastProvider>
          <SiteShell>{children}</SiteShell>
        </ToastProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              name: SITE.fullName,
              description: SITE.description,
              telephone: "+91 97251 11472",
              email: ["info@vlockstudio.com", "rc@vlockstudio.com"],
              address: {
                "@type": "PostalAddress",
                streetAddress: `${ADDRESS.building}, ${ADDRESS.line1}, ${ADDRESS.line2}`,
                addressLocality: ADDRESS.city,
                addressRegion: ADDRESS.region,
                addressCountry: ADDRESS.country,
              },
              url: process.env.NEXT_PUBLIC_SITE_URL || "https://vlockstudio.example.com",
              image: "/og-image.jpg",
              priceRange: "$$$$",
              areaServed: "Ahmedabad, Gujarat, India",
            }),
          }}
        />
      </body>
    </html>
  );
}
