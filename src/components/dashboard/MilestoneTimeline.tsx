"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type Milestone = {
  id: string;
  title: string;
  description?: string | null;
  dueDate?: string | null;
  completedDate?: string | null;
  status: string;
  progress: number;
  sortOrder: number;
};

function MilestoneIcon({ status }: { status: string }) {
  if (status === "COMPLETED") return <CheckCircle2 className="h-5 w-5 text-ok" aria-hidden />;
  if (status === "IN_PROGRESS") return <Loader2 className="h-5 w-5 animate-spin text-accent" aria-hidden />;
  return <Circle className="h-5 w-5 text-line" aria-hidden />;
}

export function MilestoneTimeline({ milestones }: { milestones: Milestone[] }) {
  const reduce = useReducedMotion();
  const completed = milestones.filter((m) => m.status === "COMPLETED").length;
  const overall = milestones.length ? Math.round((completed / milestones.length) * 100) : 0;

  return (
    <div>
      {milestones.length === 0 && (
        <p className="rounded-sm border border-dashed border-line px-6 py-10 text-center text-sm text-ink-muted">
          The project timeline is being prepared.
        </p>
      )}

      <ol className="relative space-y-8 before:absolute before:left-[22px] before:top-2 before:h-[calc(100%-2rem)] before:w-px before:bg-line sm:space-y-10">
        {milestones.map((m, i) => (
          <motion.li
            key={m.id}
            className="relative flex gap-5 pl-0"
            initial={reduce ? false : { opacity: 0, x: -16 }}
            whileInView={reduce ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: i * 0.06, ease: [0.33, 1, 0.68, 1] }}
          >
            <span
              className={cn(
                "z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border bg-surface shadow-soft",
                m.status === "COMPLETED" ? "border-ok/40" : m.status === "IN_PROGRESS" ? "border-accent/50" : "border-line"
              )}
            >
              <MilestoneIcon status={m.status} />
            </span>
            <div className={cn("min-w-0 flex-1 rounded-sm border p-5", m.status === "IN_PROGRESS" ? "border-accent/40 bg-accent-wash/40" : "border-line-soft bg-surface")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  Phase {String(m.sortOrder + 1).padStart(2, "0")}
                </p>
                {m.completedDate && <span className="text-xs text-ok">Completed {m.completedDate}</span>}
                {m.dueDate && !m.completedDate && <span className="text-xs text-ink-faint">Due {m.dueDate}</span>}
              </div>
              <h3 className="serif-display mt-2 text-2xl text-ink">{m.title}</h3>
              {m.description && <p className="mt-2 text-sm leading-relaxed text-ink-muted">{m.description}</p>}
              <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-[11px]">
                  <span className="text-ink-faint">{m.status.replace(/_/g, " ")}</span>
                  <span className="font-semibold text-ink">{m.progress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-deep">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-700"
                    style={{ width: `${Math.min(100, Math.max(0, m.progress))}%` }}
                  />
                </div>
              </div>
            </div>
          </motion.li>
        ))}
      </ol>

      {milestones.length > 0 && (
        <div className="mt-10 rounded-sm border border-line bg-surface-muted p-6 text-center">
          <p className="eyebrow">Overall Project Progress</p>
          <p className="serif-display mt-2 text-5xl text-ink">{overall}%</p>
          <p className="mt-1 text-xs text-ink-faint">{completed} of {milestones.length} phases completed</p>
        </div>
      )}
    </div>
  );
}
