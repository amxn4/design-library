// This is file of your component
// You can use any dependencies from npm; we import them automatically in package.json

"use client";

/**
 * Calendar Heatmap
 *
 * Dependencies: none besides React and Tailwind CSS.
 * A GitHub-style activity grid: one square per day, darker means busier. It has
 * month and weekday labels, a hover tooltip, a legend and a short summary. Use
 * the arrow keys to move between days. With no props it shows a year of sample
 * activity ending today.
 */

import * as React from "react";
import { cn } from "@/lib/utils";



/* ------------------------------------------------------------------ */
/* Types and defaults                                                  */
/* ------------------------------------------------------------------ */

export interface HeatmapDay {
  /** Day in YYYY-MM-DD format. */
  date: string;
  /** How much happened on that day. Zero or a missing day counts as none. */
  count: number;
}

export interface ComponentProps {
  /** Activity per day. Days that are not listed count as zero. Sample data is used when left out. */
  data?: HeatmapDay[];
  /** Last day shown. Defaults to today. */
  endDate?: Date;
  /** How many weeks to show. Defaults to 52. */
  weeks?: number;
  /** First day of the week: 0 is Sunday and 1 is Monday. Defaults to 0. */
  weekStartsOn?: 0 | 1;
  /** Word for one unit of activity, for example "commit". Defaults to "contribution". */
  unit?: string;
  /** Called when a day is clicked or chosen with Enter. */
  onDayClick?: (day: HeatmapDay) => void;
  className?: string;
}

const CELL = 12; // square size in pixels
const GAP = 3; // space between squares in pixels

// Five shades, from no activity to the busiest days
const LEVELS = ["bg-muted", "bg-primary/25", "bg-primary/50", "bg-primary/75", "bg-primary"];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];



/* ------------------------------------------------------------------ */
/* Date helpers                                                        */
/* ------------------------------------------------------------------ */

const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (d: Date) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());

function addDays(d: Date, days: number) {
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// A small repeatable random number generator, so the sample data looks the same on every load
function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleData(end: Date, days: number): HeatmapDay[] {
  const random = seeded(2026);
  const out: HeatmapDay[] = [];
  let streak = 0;
  for (let i = days; i >= 0; i--) {
    const day = addDays(end, -i);
    const weekend = day.getDay() === 0 || day.getDay() === 6;
    // Busy stretches come and go, weekends are quieter
    if (random() < 0.06) streak = 3 + Math.floor(random() * 5);
    const chance = weekend ? 0.3 : 0.72;
    let count = random() < chance ? 1 + Math.floor(random() * 5) : 0;
    if (streak > 0) {
      count += 3 + Math.floor(random() * 6);
      streak -= 1;
    }
    out.push({ date: keyOf(day), count });
  }
  return out;
}



/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

interface Cell {
  date: Date;
  key: string;
  count: number;
  level: number;
}

export function Component({ data, endDate, weeks = 52, weekStartsOn = 0, unit = "contribution", onDayClick, className }: ComponentProps) {
  const end = React.useMemo(() => startOfDay(endDate ?? new Date()), [endDate]);

  const counts = React.useMemo(() => {
    const source = data ?? sampleData(end, weeks * 7);
    const map = new Map<string, number>();
    source.forEach((d) => map.set(d.date, (map.get(d.date) ?? 0) + Math.max(0, d.count)));
    return map;
  }, [data, end, weeks]);

  // Builds the grid: rows are weekdays, columns are weeks
  const { rows, monthLabels, total, activeDays, max } = React.useMemo(() => {
    const lastWeekStart = addDays(end, -((end.getDay() - weekStartsOn + 7) % 7));
    const firstWeekStart = addDays(lastWeekStart, -(weeks - 1) * 7);

    let peak = 0;
    let sum = 0;
    let active = 0;
    const grid: (Cell | null)[][] = Array.from({ length: 7 }, () => []);
    const labels: (string | null)[] = [];
    let lastMonth = -1;

    for (let c = 0; c < weeks; c++) {
      const weekStart = addDays(firstWeekStart, c * 7);
      const month = weekStart.getMonth();
      labels.push(month !== lastMonth ? MONTHS[month] : null);
      lastMonth = month;

      for (let r = 0; r < 7; r++) {
        const date = addDays(weekStart, r);
        if (date > end) {
          grid[r].push(null);
          continue;
        }
        const count = counts.get(keyOf(date)) ?? 0;
        peak = Math.max(peak, count);
        sum += count;
        if (count > 0) active += 1;
        grid[r].push({ date, key: keyOf(date), count, level: 0 });
      }
    }

    grid.forEach((row) =>
      row.forEach((cell) => {
        if (cell && cell.count > 0) cell.level = Math.min(4, Math.max(1, Math.ceil((cell.count / peak) * 4)));
      })
    );

    // Hide a month name when it would sit on top of the one before it
    const spaced = labels.map((label, i) => (label && labels.slice(Math.max(0, i - 2), i).every((l) => !l) ? label : null));
    return { rows: grid, monthLabels: spaced, total: sum, activeDays: active, max: peak };
  }, [counts, end, weeks, weekStartsOn]);

  const frame = React.useRef<HTMLDivElement>(null);
  const scroller = React.useRef<HTMLDivElement>(null);
  const [ready, setReady] = React.useState(false);
  const [tip, setTip] = React.useState<{ cell: Cell; x: number; y: number } | null>(null);

  // The most recent day is where keyboard focus starts
  const lastPos = React.useMemo(() => {
    for (let c = weeks - 1; c >= 0; c--) for (let r = 6; r >= 0; r--) if (rows[r][c]) return { r, c };
    return { r: 0, c: 0 };
  }, [rows, weeks]);
  const [active, setActive] = React.useState(lastPos);
  React.useEffect(() => setActive(lastPos), [lastPos]);

  // Fade the squares in after the first paint, and show the newest weeks first
  React.useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
    return () => cancelAnimationFrame(id);
  }, []);

  const describe = (cell: Cell) =>
    (cell.count === 0 ? "No" : cell.count.toLocaleString()) + " " + unit + (cell.count === 1 ? "" : "s") + " on " + WEEKDAYS[cell.date.getDay()] + ", " + MONTHS[cell.date.getMonth()] + " " + cell.date.getDate() + ", " + cell.date.getFullYear();

  const showTip = (cell: Cell, el: HTMLElement) => {
    if (!frame.current) return;
    const f = frame.current.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    setTip({ cell, x: b.left - f.left + b.width / 2, y: b.top - f.top });
  };

  const focusCell = (r: number, c: number) => {
    const el = frame.current?.querySelector<HTMLElement>('[data-pos="' + r + "-" + c + '"]');
    el?.focus();
  };

  const onKey = (e: React.KeyboardEvent, r: number, c: number) => {
    const move: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const step = move[e.key];
    if (!step) return;
    e.preventDefault();
    const nr = r + step[0];
    const nc = c + step[1];
    if (nr < 0 || nr > 6 || nc < 0 || nc >= weeks || !rows[nr][nc]) return;
    setActive({ r: nr, c: nc });
    focusCell(nr, nc);
  };

  // Weekday names go beside rows 1, 3 and 5 of the week
  const weekdayLabel = (r: number) => {
    const day = (r + weekStartsOn) % 7;
    return day === 1 || day === 3 || day === 5 ? WEEKDAYS[day] : "";
  };

  return (
    <div className={cn("w-full max-w-4xl rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm", className)}>
      <p className="text-sm">
        <span className="font-semibold tabular-nums">{total.toLocaleString()}</span> {unit}s in the last {weeks >= 52 ? "year" : weeks + " weeks"}
        <span className="text-muted-foreground"> · {activeDays} active {activeDays === 1 ? "day" : "days"}</span>
      </p>

      <div ref={frame} className="relative mt-4">
        <div className="flex gap-2">
          {/* Weekday names stay in place while the grid scrolls */}
          <div className="shrink-0 pt-[22px]" aria-hidden="true" style={{ display: "grid", rowGap: GAP }}>
            {rows.map((_, r) => (
              <span key={r} className="pr-1 text-right text-[10px] text-muted-foreground" style={{ height: CELL, lineHeight: CELL + "px" }}>
                {weekdayLabel(r)}
              </span>
            ))}
          </div>

          <div ref={scroller} className="min-w-0 flex-1 overflow-x-auto pb-2" onScroll={() => setTip(null)}>
            <div role="grid" aria-label="Activity calendar" style={{ width: "max-content" }}>
              {/* Month names */}
              <div className="mb-1.5 flex" style={{ gap: GAP, height: 16 }} aria-hidden="true">
                {monthLabels.map((label, c) => (
                  <span key={c} className="relative shrink-0 text-[10px] text-muted-foreground" style={{ width: CELL }}>
                    {label && <span className="absolute left-0 top-0 whitespace-nowrap">{label}</span>}
                  </span>
                ))}
              </div>

              {/* The squares */}
              <div style={{ display: "grid", rowGap: GAP }}>
                {rows.map((row, r) => (
                  <div key={r} role="row" className="flex" style={{ gap: GAP }}>
                    {row.map((cell, c) =>
                      cell ? (
                        <div
                          key={c}
                          role="gridcell"
                          data-pos={r + "-" + c}
                          tabIndex={active.r === r && active.c === c ? 0 : -1}
                          aria-label={describe(cell)}
                          onMouseEnter={(e) => showTip(cell, e.currentTarget)}
                          onMouseLeave={() => setTip(null)}
                          onFocus={(e) => {
                            setActive({ r, c });
                            showTip(cell, e.currentTarget);
                          }}
                          onBlur={() => setTip(null)}
                          onKeyDown={(e) => {
                            onKey(e, r, c);
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              onDayClick?.({ date: cell.key, count: cell.count });
                            }
                          }}
                          onClick={() => onDayClick?.({ date: cell.key, count: cell.count })}
                          className={cn(
                            "shrink-0 cursor-pointer rounded-[3px] transition-[opacity,transform] duration-300 ease-out hover:ring-2 hover:ring-ring/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                            LEVELS[cell.level],
                            ready ? "scale-100 opacity-100" : "scale-50 opacity-0"
                          )}
                          style={{ width: CELL, height: CELL, transitionDelay: ready ? Math.min(c * 8, 500) + "ms" : "0ms" }}
                        />
                      ) : (
                        <div key={c} aria-hidden="true" className="shrink-0" style={{ width: CELL, height: CELL }} />
                      )
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tooltip */}
        {tip && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md"
            style={{ left: tip.x, top: tip.y - 8 }}
          >
            <span className="font-semibold">{tip.cell.count === 0 ? "No" : tip.cell.count.toLocaleString()}</span> {unit}
            {tip.cell.count === 1 ? "" : "s"}
            <span className="text-muted-foreground"> · {MONTHS[tip.cell.date.getMonth()]} {tip.cell.date.getDate()}, {tip.cell.date.getFullYear()}</span>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-2 flex items-center justify-end gap-1.5 text-[11px] text-muted-foreground" aria-hidden="true">
        <span>Less</span>
        {LEVELS.map((level) => (
          <span key={level} className={cn("rounded-[3px]", level)} style={{ width: CELL, height: CELL }} />
        ))}
        <span>More{max > 0 ? " (up to " + max + ")" : ""}</span>
      </div>
    </div>
  );
}

export default Component;
