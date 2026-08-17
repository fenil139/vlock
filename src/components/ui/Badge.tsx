"use client";

import { cn } from "@/lib/utils";
import { CircleDot, CheckCircle2, Clock, XCircle, AlertTriangle, RotateCcw, Send } from "lucide-react";

/**
 * Status badge — colour is never the only indicator; a label and icon always accompany it.
 */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const s = (status || "—").replace(/_/g, " ").toUpperCase();

  const tones: Record<string, { cls: string; Icon: typeof Clock }> = {
    NEW: { cls: "bg-info-soft text-info", Icon: CircleDot },
    CONTACTED: { cls: "bg-info-soft text-info", Icon: Send },
    QUALIFIED: { cls: "bg-accent-wash text-accent", Icon: CircleDot },
    PROPOSAL: { cls: "bg-accent-wash text-accent", Icon: Clock },
    NEGOTIATION: { cls: "bg-warn-soft text-warn", Icon: Clock },
    WON: { cls: "bg-ok-soft text-ok", Icon: CheckCircle2 },
    LOST: { cls: "bg-danger-soft text-danger", Icon: XCircle },
    PENDING: { cls: "bg-warn-soft text-warn", Icon: Clock },
    CONFIRMED: { cls: "bg-ok-soft text-ok", Icon: CheckCircle2 },
    COMPLETED: { cls: "bg-ok-soft text-ok", Icon: CheckCircle2 },
    CANCELLED: { cls: "bg-danger-soft text-danger", Icon: XCircle },
    RESCHEDULED: { cls: "bg-warn-soft text-warn", Icon: RotateCcw },
    IN_PROGRESS: { cls: "bg-info-soft text-info", Icon: Clock },
    DRAFT: { cls: "bg-surface-deep text-ink-muted", Icon: Clock },
    SENT: { cls: "bg-info-soft text-info", Icon: Send },
    PARTIALLY_PAID: { cls: "bg-warn-soft text-warn", Icon: Clock },
    PAID: { cls: "bg-ok-soft text-ok", Icon: CheckCircle2 },
    OVERDUE: { cls: "bg-danger-soft text-danger", Icon: AlertTriangle },
    ACTIVE: { cls: "bg-ok-soft text-ok", Icon: CheckCircle2 },
    INACTIVE: { cls: "bg-danger-soft text-danger", Icon: XCircle },
  };

  const tone = tones[s] ?? { cls: "bg-surface-deep text-ink-muted", Icon: CircleDot };
  const Icon = tone.Icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide",
        tone.cls,
        className
      )}
    >
      <Icon className="h-3 w-3" aria-hidden />
      {s}
    </span>
  );
}

export function RatingStars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5 text-accent", className)} aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={cn("h-3.5 w-3.5", i < rating ? "fill-accent" : "fill-line")} aria-hidden>
          <path d="M10 1.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L10 14.9l-5.3 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
        </svg>
      ))}
    </span>
  );
}
