"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { SITE } from "@/lib/constants";

const DEFAULT_HERO = "/images/hero-01.jpg";

/**
 * Cinematic light hero with editorial text reveals.
 * The background image is driven by Admin → Settings → Hero Image, so studio
 * staff can swap it and the change appears on the public homepage.
 */
export function Hero() {
  const [hero, setHero] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const img = d?.settings?.site?.heroImage;
        if (typeof img === "string" && img) setHero(img);
      })
      .catch(() => {});
  }, []);

  const src = hero || DEFAULT_HERO;

  return (
    <section className="relative flex min-h-[92vh] items-end overflow-hidden bg-background">
      <div className="absolute inset-0">
        <Image
          key={src}
          src={src}
          alt="VLOCK STUDIO — architectural interior"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/55 via-background/25 to-background" aria-hidden />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-40 sm:px-8 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.33, 1, 0.68, 1] }}
        >
          <p className="eyebrow mb-6 !text-ink/70">Crafted with purpose</p>
          <h1 className="serif-display max-w-3xl text-5xl text-ink sm:text-7xl">VLOCK STUDIO</h1>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.3em] text-ink/60">
            Architecture · Interiors · Construction
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.33, 1, 0.68, 1] }}
          className="mt-8 max-w-xl"
        >
          <p className="text-lg leading-relaxed text-ink/80">{SITE.heroLine}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.28, ease: [0.33, 1, 0.68, 1] }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <Link
            href="/projects"
            className="inline-flex h-12 items-center gap-2 rounded-sm bg-ink px-7 text-sm font-medium text-background transition-all duration-300 hover:bg-accent"
          >
            Explore Projects <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/consultation"
            className="inline-flex h-12 items-center rounded-sm border border-ink/25 bg-background/70 px-7 text-sm font-medium text-ink backdrop-blur transition-all duration-300 hover:border-accent hover:text-accent"
          >
            Start a Project
          </Link>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="mt-16 inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-ink/50"
        >
          <span className="inline-block h-8 w-px bg-accent" aria-hidden />
          Scroll
        </motion.p>
      </div>
    </section>
  );
}
