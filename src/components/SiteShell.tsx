"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

/**
 * Public site chrome (navbar + footer). Hidden inside the Admin Console
 * and Client Portal, which have their own shells.
 */
export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const privateArea = pathname.startsWith("/admin") || pathname.startsWith("/dashboard");

  return (
    <>
      {!privateArea && <Navbar />}
      {children}
      {!privateArea && <Footer />}
    </>
  );
}
