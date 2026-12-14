"use client";

import { useEffect, useState, type ReactNode } from "react";

/* ─────────────────────────────────────────────────────────
 * TASK ROWS — agent tasks with live status and drop-down detail
 *
 * Each task is a row with a status badge, a label, a quiet
 * metric and a status pill. Clicking a row drops down its
 * detail steps on a hairline rail.
 *
 * Statuses:
 *   done      green check + "Completed" pill
 *   running   spinning ring around the step number
 *   pending   still ring around the step number
 *   failed    red cross + "Failed" pill
 *   sequence  plays once: pending → failed (retrying) → completed
 *
 * Timeline (once): rows enter staggered, rows flagged
 * `autoExpand` open at 1.5s and close at 3.9s, sequence rows
 * flip to Failed at 3.9s and resolve at 5.3s.
 *
 * Props: rows (TaskRow[]), title / subtitle / progressLabel
 * (heading with a segmented progress bar), layout ("capsules" | "list"),
 * labels, onToggleRow, className. Themed with the shadcn
 * variables; status colours use emerald / rose with dark
 * variants. Reduced motion skips the entrance and spinners.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes tr-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes tr-pop{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:scale(1)}}
@keyframes tr-fade{from{opacity:0}to{opacity:1}}
@keyframes tr-spin{to{transform:rotate(360deg)}}
@keyframes tr-pulse{0%,100%{opacity:1}50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){[style*="tr-up"],[style*="tr-pop"],[style*="tr-fade"],[style*="tr-spin"],[style*="tr-pulse"]{animation:none!important}}
`;

const EASE = "cubic-bezier(0.23,1,0.32,1)";
const TICKS = [600, 900, 2400, 1400, 2400, 600];

export type TaskStatus = "done" | "running" | "pending" | "failed" | "sequence";

/** one line shown when a task row is expanded */
export type TaskDetail = { label: string; meta: string };

export type TaskRow = {
  /** stable id, passed to onToggleRow */
  key: string;
  label: string;
  /** quiet trailing metric, e.g. "12 suppliers" */
  meta: string;
  status: TaskStatus;
  /** number shown inside the ring for running / pending / sequence */
  step?: number;
  /** open this row briefly during the intro to show its detail */
  autoExpand?: boolean;
  details: TaskDetail[];
};

export type TaskRowsLabels = { completed: string; failed: string; running: string; pending: string };

export type TaskRowsProps = {
  rows: TaskRow[];
  /** heading above the rows; with it comes an overall progress bar */
  title?: string;
  /** quiet line beside the progress count, e.g. "Started 2 min ago" */
  subtitle?: string;
  /** progress copy, e.g. (2, 4) => "2 of 4 done" */
  progressLabel?: (done: number, total: number) => string;
  /** capsules: separate floating pills; list: one card with divided rows */
  layout?: "capsules" | "list";
  labels?: Partial<TaskRowsLabels>;
  onToggleRow?: (key: string, open: boolean) => void;
  className?: string;
};

function useTick(intervals: number[]) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (tick >= intervals.length - 1) return;
    const t = setTimeout(() => setTick((x) => x + 1), intervals[tick]);
    return () => clearTimeout(t);
  }, [tick, intervals]);
  return tick;
}

function Svg({ children, size, sw }: { children: ReactNode; size: number; sw: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

const CheckIcon = <Svg size={13} sw={3.5}><path d="M20 6L9 17l-5-5" /></Svg>;
const XIcon = <Svg size={12} sw={3.5}><path d="M18 6L6 18M6 6l12 12" /></Svg>;
const RetryIcon = <Svg size={12} sw={3}><path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" /></Svg>;

function SpinnerRing({ active, children }: { active?: boolean; children?: ReactNode }) {
  const size = 24, stroke = 2;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-flex size-6 shrink-0 items-center justify-center">
      <svg width={size} height={size} className="absolute inset-0" aria-hidden style={active ? { animation: "tr-spin 1.1s linear infinite" } : undefined}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-border" />
        {active && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${c * 0.28} ${c * 0.72}`}
            className="text-muted-foreground"
          />
        )}
      </svg>
      <span className="relative text-[12px] font-semibold tabular-nums text-foreground">{children}</span>
    </span>
  );
}

function Badge({ tone, children }: { tone: "red" | "green"; children: ReactNode }) {
  return (
    <span
      className={`flex size-[22px] shrink-0 items-center justify-center rounded-full text-white ${tone === "red" ? "bg-rose-500" : "bg-emerald-500"}`}
      style={{ animation: `tr-pop 300ms ${EASE} both` }}
    >
      {children}
    </span>
  );
}

const PILL_TONES = {
  red: "bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400",
  green: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  blue: "bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400",
  muted: "bg-muted text-muted-foreground",
};

function Pill({ tone, children }: { tone: keyof typeof PILL_TONES; children: ReactNode }) {
  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium ${PILL_TONES[tone]}`}
      style={{ animation: "tr-fade 200ms ease-out both" }}
    >
      {children}
    </span>
  );
}

export default function TaskRows({
  rows,
  title,
  subtitle,
  progressLabel = (done, total) => `${done} of ${total} done`,
  layout = "capsules",
  labels,
  onToggleRow,
  className = "",
}: TaskRowsProps) {
  const tick = useTick(TICKS);
  const [manualOpen, setManualOpen] = useState<Record<string, boolean>>({});
  const copy: TaskRowsLabels = { completed: "Completed", failed: "Failed", running: "Running", pending: "Pending", ...labels };
  const list = layout === "list";

  /* resolve the live status of a row from the timeline */
  const statusOf = (row: TaskRow): Exclude<TaskStatus, "sequence"> => {
    if (row.status !== "sequence") return row.status;
    return tick < 3 ? "pending" : tick === 3 ? "failed" : "done";
  };

  const badgeFor = (row: TaskRow, s: ReturnType<typeof statusOf>) => {
    if (s === "done") return <Badge tone="green">{CheckIcon}</Badge>;
    if (s === "failed") return <Badge tone="red">{XIcon}</Badge>;
    return <SpinnerRing active={s === "running"}>{row.step}</SpinnerRing>;
  };

  const pillFor = (row: TaskRow, s: ReturnType<typeof statusOf>) => {
    if (s === "done") return <Pill tone="green">{copy.completed}</Pill>;
    if (s === "failed")
      return (
        <Pill tone="red">
          {copy.failed}
          <span className="flex" style={row.status === "sequence" ? { animation: "tr-spin 1.2s linear infinite" } : undefined}>
            {RetryIcon}
          </span>
        </Pill>
      );
    if (s === "running")
      return (
        <Pill tone="blue">
          <span className="size-1.5 rounded-full bg-current" style={{ animation: "tr-pulse 1.4s ease-in-out infinite" }} />
          {copy.running}
        </Pill>
      );
    return <Pill tone="muted">{copy.pending}</Pill>;
  };

  const done = rows.filter((row) => statusOf(row) === "done").length;

  return (
    <div
      className={`flex w-full max-w-[600px] flex-col text-foreground ${
        list ? "overflow-hidden rounded-xl border border-border bg-card shadow-sm" : "min-h-[196px] gap-2"
      } ${className}`}
    >
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />
      {title && (
        <div className={list ? "border-b border-border px-4 pb-3.5 pt-4" : "mb-2 px-1"} style={{ animation: `tr-fade 300ms ease-out both` }}>
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-foreground">{title}</h3>
            <span className="text-[13px] tabular-nums text-muted-foreground" aria-live="polite">
              {progressLabel(done, rows.length)}
              {subtitle && <span className="hidden sm:inline"> · {subtitle}</span>}
            </span>
          </div>
          <div className="mt-2.5 flex h-1.5 gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={rows.length} aria-valuenow={done}>
            {rows.map((row) => {
              const st = statusOf(row);
              return (
                <span key={row.key} className="relative flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className={`absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-500 ${
                      st === "done" ? "bg-emerald-500" : st === "failed" ? "bg-rose-500" : st === "running" ? "bg-sky-500" : "bg-transparent"
                    }`}
                    style={{ width: st === "done" || st === "failed" ? "100%" : st === "running" ? "55%" : "0%", transitionTimingFunction: EASE }}
                  />
                </span>
              );
            })}
          </div>
                  </div>
      )}
      {rows.map((row, i) => {
        const open = manualOpen[row.key] ?? (Boolean(row.autoExpand) && tick === 2);
        const s = statusOf(row);
        const detailId = `task-detail-${row.key}`;
        return (
          <div
            key={row.key}
            className={`self-stretch overflow-hidden transition-[border-radius,background-color] duration-300 ${
              list
                ? "border-b border-border last:border-0 hover:bg-muted/40"
                : "border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_2px_8px_-2px_rgba(0,0,0,0.05)] hover:bg-muted/40 dark:shadow-none"
            }`}
            style={{ borderRadius: list ? 0 : open ? 14 : 22, animation: `tr-up 450ms ${EASE} ${i * 80}ms both` }}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-controls={detailId}
              onClick={() => {
                setManualOpen((cur) => ({ ...cur, [row.key]: !open }));
                onToggleRow?.(row.key, !open);
              }}
              className="flex h-12 w-full items-center gap-3 px-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              style={{ borderRadius: "inherit" }}
            >
              <span className="flex size-6 shrink-0 items-center justify-center" role="img" aria-label={s === "done" ? copy.completed : copy[s]}>
                {badgeFor(row, s)}
              </span>
              <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-foreground">{row.label}</span>
              <span className="shrink-0 text-[14px] tabular-nums text-muted-foreground">{row.meta}</span>
              {pillFor(row, s)}
              <span aria-hidden className="-ml-1.5 flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground">
                <svg
                  width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
                  className="transition-transform duration-300"
                  style={{ transform: open ? "rotate(180deg)" : "none" }}
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </button>

            <div
              id={detailId}
              className="grid transition-[grid-template-rows,opacity] duration-300"
              style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0, transitionTimingFunction: EASE }}
              aria-hidden={!open}
            >
              <div className="overflow-hidden">
                <div className="mb-3 grid grid-cols-[24px_1fr] gap-3 px-3">
                  <span aria-hidden className="mx-auto h-full w-px bg-border" />
                  <div className="flex flex-col gap-1.5 pr-1">
                    {row.details.map((d, j) => (
                      <div
                        key={`${d.label}-${j}`}
                        className="flex items-center justify-between gap-3"
                        style={open ? { animation: `tr-up 300ms ${EASE} ${120 + j * 100}ms both` } : undefined}
                      >
                        <span className="truncate text-[13.5px] text-muted-foreground">{d.label}</span>
                        <span className="shrink-0 font-mono text-[13px] tabular-nums text-muted-foreground/80">{d.meta}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
