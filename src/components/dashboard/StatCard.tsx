"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function StatCard({
  label,
  value,
  href,
  note,
}: {
  label: string;
  value: React.ReactNode;
  href?: string;
  note?: string;
}) {
  const body = (
    <div className="card h-full rounded-lg p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card">
      <p className="eyebrow !text-[10px]">{label}</p>
      <p className="serif-display mt-3 text-3xl text-ink">{value}</p>
      {note && <p className="mt-1 text-xs text-ink-faint">{note}</p>}
      {href && (
        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
          View <ArrowRight className="h-3 w-3" aria-hidden />
        </span>
      )}
    </div>
  );
  return href ? <Link href={href} className="block h-full">{body}</Link> : body;
}
