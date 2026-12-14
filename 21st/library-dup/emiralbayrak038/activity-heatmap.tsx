"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { animate, AnimatePresence, motion } from "framer-motion";
import { Activity, CalendarDays, GitCommitHorizontal, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ActivityHeatmapProps {
  title?: string;
  /** Number of weeks to display. */
  weeks?: number;
  /** Selectable years. The current year shows the trailing range ending today. */
  years?: number[];
  defaultYear?: number;
  /** Optional real data keyed by "YYYY-MM-DD". Falls back to generated activity. */
  data?: Record<string, number>;
  today?: Date;
  className?: string;
}

interface Cell {
  key: string;
  date: Date;
  count: number;
  future: boolean;
  col: number;
  row: number;
}

const LEVELS = [
  "bg-zinc-100 dark:bg-zinc-800",
  "bg-emerald-100 dark:bg-emerald-900/70",
  "bg-emerald-300 dark:bg-emerald-700",
  "bg-emerald-500 dark:bg-emerald-500",
  "bg-emerald-700 dark:bg-emerald-300",
];

const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-zinc-500 dark:focus-visible:ring-offset-zinc-900";

function level(count: number) {
  if (count <= 0) return 0;
  if (count <= 3) return 1;
  if (count <= 6) return 2;
  if (count <= 9) return 3;
  return 4;
}

function dateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generatedCount(d: Date) {
  const rand = seeded(hash(dateKey(d)));
  const dayIndex = Math.floor(d.getTime() / 86400000);
  const weekend = d.getDay() === 0 || d.getDay() === 6;
  const energy = 0.55 + 0.45 * Math.sin(dayIndex / 9 + d.getFullYear());
  const active = rand() < (weekend ? 0.32 : 0.82) * energy + 0.1;
  if (!active) return 0;
  return Math.max(1, Math.round(rand() ** 1.5 * 15 * energy));
}

function formatDay(d: Date) {
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function describe(c: Cell) {
  const n = c.count === 0 ? "No" : c.count.toLocaleString("en-US");
  return `${n} contribution${c.count === 1 ? "" : "s"} on ${formatDay(c.date)}`;
}

function useCountUp(value: number) {
  const [display, setDisplay] = useState(0);
  const current = useRef(0);
  useEffect(() => {
    const c = animate(current.current, value, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        current.current = v;
        setDisplay(v);
      },
    });
    return () => c.stop();
  }, [value]);
  return Math.round(display);
}

export function ActivityHeatmap({
  title = "Contributions",
  weeks = 20,
  years,
  defaultYear,
  data,
  today: todayProp,
  className,
}: ActivityHeatmapProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const today = useMemo(() => {
    const t = todayProp ? new Date(todayProp) : new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, [todayProp]);
  const currentYear = today.getFullYear();
  const yearOptions = years ?? [currentYear - 2, currentYear - 1, currentYear];
  const [year, setYear] = useState<number>(defaultYear ?? yearOptions[yearOptions.length - 1]);
  const [active, setActive] = useState<number | null>(null);

  const { cells, months, rangeLabel } = useMemo(() => {
    const endDate = year >= currentYear ? new Date(today) : new Date(year, 11, 31);
    const gridEnd = new Date(endDate);
    gridEnd.setDate(gridEnd.getDate() + (6 - gridEnd.getDay()));
    const start = new Date(gridEnd);
    start.setDate(start.getDate() - (weeks * 7 - 1));

    const list: Cell[] = [];
    for (let i = 0; i < weeks * 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const future = d.getTime() > endDate.getTime();
      const key = dateKey(d);
      const count = future ? 0 : data ? data[key] ?? 0 : generatedCount(d);
      list.push({ key, date: d, count, future, col: Math.floor(i / 7), row: i % 7 });
    }

    const monthMarks: { col: number; label: string }[] = [];
    let lastMonth = -1;
    for (let c = 0; c < weeks; c++) {
      const first = list[c * 7].date;
      const m = first.getMonth();
      if (m !== lastMonth) {
        const prev = monthMarks[monthMarks.length - 1];
        const label = first.toLocaleDateString("en-US", { month: "short" });
        if (!prev || c - prev.col >= 3) monthMarks.push({ col: c, label });
        else if (prev.col === 0) monthMarks[monthMarks.length - 1] = { col: c, label };
        lastMonth = m;
      }
    }

    const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const firstReal = list[0].date;
    return {
      cells: list,
      months: monthMarks,
      rangeLabel: `${fmt(firstReal)} – ${fmt(endDate)}, ${endDate.getFullYear()}`,
    };
  }, [year, currentYear, today, weeks, data]);

  const stats = useMemo(() => {
    const real = cells.filter((c) => !c.future);
    const total = real.reduce((a, c) => a + c.count, 0);
    let longest = 0;
    let run = 0;
    for (const c of real) {
      run = c.count > 0 ? run + 1 : 0;
      longest = Math.max(longest, run);
    }
    let current = 0;
    for (let i = real.length - 1; i >= 0 && real[i].count > 0; i--) current++;
    const best = real.reduce<Cell | null>((b, c) => (!b || c.count > b.count ? c : b), null);
    return { total, longest, current, best };
  }, [cells]);

  useEffect(() => setActive(null), [year]);

  const total = useCountUp(stats.total);

  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    const deltas: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 };
    if (e.key === "Escape") {
      setActive(null);
      return;
    }
    const d = deltas[e.key];
    if (d === undefined) return;
    e.preventDefault();
    setActive((a) => {
      const lastReal = cells.reduce((acc, c, i) => (!c.future ? i : acc), 0);
      if (a === null) return lastReal;
      const next = a + d;
      if (next < 0 || next > lastReal) return a;
      return next;
    });
  };

  const activeCell = active !== null ? cells[active] : null;

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
            <GitCommitHorizontal className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">{title}</p>
            <p className="text-lg font-semibold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50">
              <span className="tabular-nums">{total.toLocaleString("en-US")}</span>
              <span className="ml-1.5 text-xs font-normal text-zinc-400 dark:text-zinc-500">in {weeks} weeks</span>
            </p>
          </div>
        </div>
        <div
          role="tablist"
          aria-label="Year"
          className="flex shrink-0 rounded-xl border border-zinc-200 bg-zinc-100/70 p-0.5 dark:border-zinc-700 dark:bg-zinc-800/70"
        >
          {yearOptions.map((y) => (
            <button
              key={y}
              type="button"
              role="tab"
              aria-selected={y === year}
              onClick={() => setYear(y)}
              className={cn(
                "relative rounded-[10px] px-2 py-1 text-xs font-medium tabular-nums transition-colors",
                y === year
                  ? "text-zinc-900 dark:text-zinc-50"
                  : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200",
                focusRing,
              )}
            >
              {y === year && (
                <motion.span
                  layoutId={`${uid}-year`}
                  className="absolute inset-0 rounded-[10px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06),0_2px_6px_-2px_rgba(0,0,0,0.08)] dark:bg-zinc-700"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{y}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-3 text-[11px] text-zinc-400 dark:text-zinc-500">{rangeLabel}</p>

      <div className="mt-2 pl-7">
        <div className="min-w-0">
          <div className="relative h-[14px]">
            {months.map((m) => (
              <span
                key={`${m.col}-${m.label}`}
                className="absolute top-0 text-[10px] leading-[14px] text-zinc-500 dark:text-zinc-400"
                style={{ left: `${(m.col / weeks) * 100}%` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div
            tabIndex={0}
            role="group"
            aria-label={`${title} heatmap. Use arrow keys to explore days.`}
            onKeyDown={move}
            onBlur={() => setActive(null)}
            onMouseLeave={() => setActive(null)}
            className={cn("relative mt-1.5 rounded-md", focusRing)}
          >
            <div className="pointer-events-none absolute inset-y-0 right-full mr-2 grid grid-rows-7 gap-[3px]" aria-hidden>
              {WEEKDAY_LABELS.map((l, i) => (
                <span key={i} className="flex items-center text-[9px] leading-none text-zinc-400 dark:text-zinc-500">
                  {l}
                </span>
              ))}
            </div>
            <motion.div
              key={year}
              className="grid grid-flow-col gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))`, gridTemplateRows: "repeat(7, minmax(0, 1fr))" }}
            >
              {cells.map((c, i) => (
                <motion.div
                  key={c.key}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: c.future ? 0 : 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: c.col * 0.018 + c.row * 0.01, ease: "easeOut" }}
                  onMouseEnter={() => !c.future && setActive(i)}
                  className={cn(
                    "aspect-square rounded-[3px] transition-[box-shadow] duration-150",
                    LEVELS[level(c.count)],
                    active === i && "ring-2 ring-zinc-900/70 ring-offset-1 ring-offset-white dark:ring-white/80 dark:ring-offset-zinc-900",
                  )}
                />
              ))}
            </motion.div>

            <AnimatePresence>
              {activeCell && (
                <motion.div
                  key="tip"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-zinc-900 px-2 py-1 text-[11px] font-medium text-white shadow-lg dark:bg-white dark:text-zinc-900"
                  style={{
                    left: `${((activeCell.col + 0.5) / weeks) * 100}%`,
                    top: `${(activeCell.row / 7) * 100}%`,
                    transform: `translate(${
                      activeCell.col < 4 ? "-12%" : activeCell.col > weeks - 5 ? "-88%" : "-50%"
                    }, calc(-100% - 6px))`,
                  }}
                >
                  {describe(activeCell)}
                </motion.div>
              )}
            </AnimatePresence>
            <span className="sr-only" aria-live="polite">
              {activeCell ? describe(activeCell) : ""}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-zinc-400 dark:text-zinc-500">
            <span>Less</span>
            {LEVELS.map((l, i) => (
              <span key={i} className={cn("h-2.5 w-2.5 rounded-[3px]", l)} />
            ))}
            <span>More</span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { icon: Activity, label: "Current streak", value: `${stats.current} day${stats.current === 1 ? "" : "s"}`, tone: "text-amber-500 dark:text-amber-400" },
          { icon: CalendarDays, label: "Longest streak", value: `${stats.longest} days`, tone: "text-violet-500 dark:text-violet-400" },
          {
            icon: TrendingUp,
            label: "Best day",
            value: stats.best && stats.best.count > 0 ? `${stats.best.count} on ${stats.best.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : "—",
            tone: "text-emerald-500 dark:text-emerald-400",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-zinc-200/70 bg-zinc-50/60 px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-800/40"
          >
            <span className="flex items-center gap-1 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
              <s.icon className={cn("h-3 w-3", s.tone)} />
              <span className="truncate">{s.label}</span>
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`${year}-${s.value}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="mt-0.5 truncate text-[13px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-50"
              >
                {s.value}
              </motion.p>
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ActivityHeatmap;
