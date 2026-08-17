"use client";

import { cn } from "@/lib/utils";

export function ProgressBar({ value, className, label }: { value: number; className?: string; label?: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs text-ink-faint">{label ?? "Progress"}</span>
        <span className="text-xs font-semibold text-ink">{Math.round(value)}%</span>
      </div>
      <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-surface-deep", className)} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} aria-label={label ?? "Progress"}>
        <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
    </div>
  );
}
