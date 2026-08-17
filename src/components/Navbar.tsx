"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[100] transition-all duration-300",
        scrolled ? "border-b border-line-soft bg-background/90 shadow-soft backdrop-blur-md" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo height={34} />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "group relative text-[13px] font-medium tracking-wide transition-colors",
                  active ? "text-ink" : "text-ink-muted hover:text-ink"
                )}
              >
                {link.label}
                <span
                  className={cn(
                    "absolute -bottom-1.5 left-0 h-px bg-accent transition-all duration-300",
                    active ? "w-full" : "w-0 group-hover:w-full"
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="hidden text-[13px] font-medium text-ink-muted transition-colors hover:text-accent lg:inline-flex"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="hidden rounded-sm border border-ink/25 px-4 py-2.5 text-[13px] font-medium text-ink transition-all duration-300 hover:border-accent hover:text-accent lg:inline-flex"
          >
            Sign Up
          </Link>
          <Link
            href="/consultation"
            className="hidden items-center gap-2 rounded-sm bg-ink px-5 py-2.5 text-[13px] font-medium text-background transition-all duration-300 hover:bg-accent sm:inline-flex"
          >
            Start a Project
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
          <button
            className="rounded-sm p-2 text-ink lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[110] bg-background lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex h-[72px] items-center justify-between px-5">
              <Logo height={32} />
              <button className="rounded-sm p-2 text-ink" onClick={() => setOpen(false)} aria-label="Close menu">
                <X className="h-6 w-6" />
              </button>
            </div>
            <nav className="flex flex-col gap-1 px-6 pt-8" aria-label="Mobile">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.05, duration: 0.4, ease: [0.33, 1, 0.68, 1] }}
                >
                  <Link
                    href={link.href}
                    className={cn(
                      "block border-b border-line-soft py-4 serif-display text-3xl transition-colors",
                      pathname === link.href ? "text-accent" : "text-ink hover:text-accent"
                    )}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="pt-8"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/login"
                    className="inline-flex h-11 items-center rounded-sm border border-ink/25 px-6 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex h-11 items-center rounded-sm bg-ink px-6 text-sm font-medium text-background transition-colors hover:bg-accent"
                  >
                    Sign Up
                  </Link>
                  <Link
                    href="/consultation"
                    className="inline-flex h-11 items-center gap-2 rounded-sm border border-line px-6 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    Start a Project <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
