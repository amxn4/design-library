"use client";

import { useMemo, useState } from "react";

/* ─────────────────────────────────────────────────────────
 * FILTER TABLE
 * A compact task table with a row of status chips above it.
 * Each chip shows a live count and filters the table in place;
 * rows that drop out collapse smoothly instead of popping.
 *
 * Props
 *   rows      table rows: id, title, date, status key, owner
 *   statuses  the status vocabulary: key, label and colour tone
 *   columns   header labels for the four columns
 *   allLabel  label of the "show everything" chip
 *   emptyText shown when a filter matches no rows
 *
 * Themed with the shadcn variables (card, muted, border,
 * foreground); status pills use Tailwind palette tints with
 * dark variants, so light and dark both work.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

export type FilterTableTone = "amber" | "sky" | "emerald" | "violet" | "rose" | "zinc";

export type FilterTableStatus = {
  key: string;
  label: string;
  /** colour of the chip dot and the status pill */
  tone: FilterTableTone;
};

export type FilterTableRow = {
  id: string;
  title: string;
  date: string;
  /** must match a `statuses[].key` */
  status: string;
  owner: string;
};

export type FilterTableColumns = { title: string; date: string; status: string; owner: string };

export type FilterTableProps = {
  rows: FilterTableRow[];
  statuses: FilterTableStatus[];
  columns: FilterTableColumns;
  /** Label of the chip that clears the filter. */
  allLabel?: string;
  /** Shown when the active filter matches nothing. */
  emptyText?: string;
  /** Status key selected on first render ("all" shows every row). */
  defaultFilter?: string;
  className?: string;
};

const TONES: Record<FilterTableTone, { dot: string; pill: string }> = {
  amber: {
    dot: "bg-amber-500",
    pill: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-amber-400/15 dark:bg-amber-400/15 dark:text-amber-300",
  },
  sky: {
    dot: "bg-sky-500",
    pill: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:border-sky-400/15 dark:bg-sky-400/15 dark:text-sky-300",
  },
  emerald: {
    dot: "bg-emerald-500",
    pill: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/15 dark:bg-emerald-400/15 dark:text-emerald-300",
  },
  violet: {
    dot: "bg-violet-500",
    pill: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:border-violet-400/15 dark:bg-violet-400/15 dark:text-violet-300",
  },
  rose: {
    dot: "bg-rose-500",
    pill: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/15 dark:bg-rose-400/15 dark:text-rose-300",
  },
  zinc: {
    dot: "bg-zinc-400",
    pill: "border-border bg-muted text-muted-foreground",
  },
};

const GRID = "grid grid-cols-[minmax(0,1.6fr)_minmax(0,0.55fr)_minmax(0,0.85fr)_minmax(0,0.9fr)]";
const LINE = "border-border/70";
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

export default function FilterTable({
  rows,
  statuses,
  columns,
  allLabel = "All",
  emptyText = "No tasks with this status",
  defaultFilter = "all",
  className = "",
}: FilterTableProps) {
  const [filter, setFilter] = useState(defaultFilter);

  const byKey = useMemo(() => new Map(statuses.map((s) => [s.key, s])), [statuses]);
  const chips = useMemo(
    () => [
      { key: "all", label: allLabel, tone: null as FilterTableTone | null, count: rows.length },
      ...statuses.map((s) => ({ key: s.key, label: s.label, tone: s.tone, count: rows.filter((r) => r.status === s.key).length })),
    ],
    [rows, statuses, allLabel],
  );
  const shownCount = filter === "all" ? rows.length : rows.filter((r) => r.status === filter).length;

  return (
    <div className={`w-full max-w-[560px] ${className}`}>
      {/* filter chips */}
      <div role="group" aria-label="Filter by status" className="-mx-1 mb-1.5 flex items-center gap-1 overflow-x-auto px-1 py-1 [scrollbar-width:none]">
        {chips.map((chip) => {
          const active = filter === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(chip.key)}
              className={`flex h-[26px] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium outline-none transition-[background-color,box-shadow,color] duration-200 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] ${
                active
                  ? "bg-card text-foreground shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)] dark:bg-muted dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.3)]"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {chip.tone && <span aria-hidden className={`size-1.5 rounded-full ${TONES[chip.tone].dot}`} />}
              {chip.label}
              <span
                className={`rounded-[4px] px-1 text-[10.5px] tabular-nums transition-colors duration-200 ${
                  active ? "bg-muted text-muted-foreground dark:bg-background/60" : "text-muted-foreground/80"
                }`}
              >
                {chip.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* table */}
      <div
        role="region"
        aria-label="Task table"
        tabIndex={0}
        className="overflow-x-auto rounded-[10px] border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_2px_6px_rgba(0,0,0,0.03)] outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring dark:shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
      >
        <div role="table" aria-rowcount={shownCount + 1} className="-mb-px min-w-[500px]">
          <div role="row" className={`${GRID} border-b ${LINE} text-[12.5px] font-medium text-muted-foreground`}>
            <span role="columnheader" className={`border-r ${LINE} px-3 py-2`}>{columns.title}</span>
            <span role="columnheader" className={`border-r ${LINE} px-3 py-2`}>{columns.date}</span>
            <span role="columnheader" className={`border-r ${LINE} px-3 py-2`}>{columns.status}</span>
            <span role="columnheader" className="px-3 py-2">{columns.owner}</span>
          </div>

          {rows.map((row) => {
            const shown = filter === "all" || row.status === filter;
            const status = byKey.get(row.status);
            const tone = TONES[status?.tone ?? "zinc"];
            return (
              <div
                key={row.id}
                aria-hidden={!shown}
                className="grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none"
                style={{ gridTemplateRows: shown ? "1fr" : "0fr", opacity: shown ? 1 : 0, transitionTimingFunction: EASE }}
              >
                <div className="overflow-hidden">
                  <div role="row" className={`${GRID} border-b ${LINE} text-[13px] transition-colors duration-100 hover:bg-muted/50`}>
                    <span role="cell" className={`flex min-w-0 items-center border-r ${LINE} px-3 py-2`}>
                      <span className="truncate font-medium text-foreground">{row.title}</span>
                    </span>
                    <span role="cell" className={`flex items-center whitespace-nowrap border-r ${LINE} px-3 py-2 tabular-nums text-muted-foreground`}>
                      {row.date}
                    </span>
                    <span role="cell" className={`flex min-w-0 items-center border-r ${LINE} px-3 py-2`}>
                      <span className={`inline-flex h-[22px] shrink-0 items-center whitespace-nowrap rounded-[7px] border px-[7px] text-[12.5px] font-medium ${tone.pill}`}>
                        {status?.label ?? row.status}
                      </span>
                    </span>
                    <span role="cell" className="flex min-w-0 items-center px-3 py-2 text-muted-foreground">
                      <span className="truncate">{row.owner}</span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* empty state — same collapse motion as the rows */}
          <div
            className="grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none"
            style={{ gridTemplateRows: shownCount === 0 ? "1fr" : "0fr", opacity: shownCount === 0 ? 1 : 0, transitionTimingFunction: EASE }}
          >
            <div className="overflow-hidden">
              <div role="row" className={`border-b ${LINE} px-3 py-5 text-center text-[12.5px] text-muted-foreground`}>
                <span role="cell">{emptyText}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
