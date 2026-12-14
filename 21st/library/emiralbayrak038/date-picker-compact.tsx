"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface DatePickerCompactProps {
  /** Initial selected range. Defaults to the last 5 days. */
  defaultRange?: DateRange;
  /** First day of the week: 0 = Sunday, 1 = Monday. */
  weekStartsOn?: 0 | 1;
  /** Called when the user presses Apply. */
  onApply?: (range: { start: Date; end: Date }) => void;
  className?: string;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a: Date | null, b: Date | null) => !!a && !!b && a.getTime() === b.getTime();
const fmt = (d: Date, withYear = false) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(withYear ? { year: "numeric" } : {}) });
const diffDays = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86_400_000);

type Preset = "today" | "last7" | "month";

function presetRange(p: Preset, today: Date): { start: Date; end: Date } {
  if (p === "today") return { start: today, end: today };
  if (p === "last7") return { start: addDays(today, -6), end: today };
  return {
    start: new Date(today.getFullYear(), today.getMonth(), 1),
    end: new Date(today.getFullYear(), today.getMonth() + 1, 0),
  };
}

export function DatePickerCompact({ defaultRange, weekStartsOn = 1, onApply, className }: DatePickerCompactProps) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [range, setRange] = useState<DateRange>(() => defaultRange ?? { start: addDays(today, -4), end: today });
  const [view, setView] = useState(() => {
    const base = defaultRange?.start ?? today;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [direction, setDirection] = useState(0);
  const [hover, setHover] = useState<Date | null>(null);
  const [focused, setFocused] = useState<Date>(() => range.end ?? range.start ?? today);
  const [applied, setApplied] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const weekdays = useMemo(() => [...WEEKDAYS.slice(weekStartsOn), ...WEEKDAYS.slice(0, weekStartsOn)], [weekStartsOn]);

  const days = useMemo(() => {
    const offset = (view.getDay() - weekStartsOn + 7) % 7;
    const first = addDays(view, -offset);
    return Array.from({ length: 42 }, (_, i) => addDays(first, i));
  }, [view, weekStartsOn]);

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    const el = gridRef.current?.querySelector<HTMLButtonElement>(`[data-view="${view.getFullYear()}-${view.getMonth()}"] [data-day="${focused.getTime()}"]`);
    el?.focus();
  }, [focused, view]);

  const goMonth = (delta: number) => {
    setDirection(delta);
    setView((v) => new Date(v.getFullYear(), v.getMonth() + delta, 1));
  };

  const showDate = (d: Date) => {
    if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()) {
      const delta = (d.getFullYear() - view.getFullYear()) * 12 + d.getMonth() - view.getMonth();
      setDirection(Math.sign(delta));
      setView(new Date(d.getFullYear(), d.getMonth(), 1));
    }
  };

  const select = (d: Date) => {
    setApplied(false);
    setFocused(d);
    if (!range.start || range.end) {
      setRange({ start: d, end: null });
    } else if (d < range.start) {
      setRange({ start: d, end: range.start });
    } else {
      setRange({ start: range.start, end: d });
    }
    showDate(d);
  };

  const applyPreset = (p: Preset) => {
    const r = presetRange(p, today);
    setRange(r);
    setApplied(false);
    setFocused(r.end);
    showDate(r.start);
  };

  const activePreset = (["today", "last7", "month"] as Preset[]).find((p) => {
    const r = presetRange(p, today);
    return sameDay(r.start, range.start) && sameDay(r.end, range.end);
  });

  // Effective range including hover preview
  const previewEnd = range.start && !range.end && hover ? hover : range.end;
  const lo = range.start && previewEnd ? (previewEnd < range.start ? previewEnd : range.start) : range.start;
  const hi = range.start && previewEnd ? (previewEnd < range.start ? range.start : previewEnd) : range.start;
  const isPreview = !!(range.start && !range.end && hover);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    let next: Date | null = null;
    if (e.key in moves) next = addDays(focused, moves[e.key]);
    else if (e.key === "PageUp") next = new Date(focused.getFullYear(), focused.getMonth() - 1, focused.getDate());
    else if (e.key === "PageDown") next = new Date(focused.getFullYear(), focused.getMonth() + 1, focused.getDate());
    else if (e.key === "Home") next = addDays(focused, -((focused.getDay() - weekStartsOn + 7) % 7));
    else if (e.key === "End") next = addDays(focused, 6 - ((focused.getDay() - weekStartsOn + 7) % 7));
    if (!next) return;
    e.preventDefault();
    shouldFocus.current = true;
    setFocused(next);
    if (range.start && !range.end) setHover(next);
    showDate(next);
  };

  const count = range.start && range.end ? diffDays(range.start, range.end) + 1 : range.start ? 1 : 0;
  const focusInView = days.some((d) => sameDay(d, focused) && d.getMonth() === view.getMonth());

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
            <CalendarDays className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
          </div>
          <div className="relative h-6 w-40 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.h3
                key={`${view.getFullYear()}-${view.getMonth()}`}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ y: d >= 0 ? 14 : -14, opacity: 0 }),
                  center: { y: 0, opacity: 1 },
                  exit: (d: number) => ({ y: d >= 0 ? -14 : 14, opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
                aria-live="polite"
              >
                {MONTHS[view.getMonth()]} <span className="font-normal text-zinc-400 dark:text-zinc-500">{view.getFullYear()}</span>
              </motion.h3>
            </AnimatePresence>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => goMonth(-1)}
            className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => goMonth(1)}
            className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex gap-1.5" role="group" aria-label="Quick ranges">
        {(
          [
            ["today", "Today"],
            ["last7", "Last 7 days"],
            ["month", "This month"],
          ] as [Preset, string][]
        ).map(([p, label]) => (
          <button
            key={p}
            type="button"
            aria-pressed={activePreset === p}
            onClick={() => applyPreset(p)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60",
              activePreset === p
                ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-7" aria-hidden>
        {weekdays.map((w) => (
          <span key={w} className="py-1 text-center text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
            {w}
          </span>
        ))}
      </div>

      <div ref={gridRef} className="relative overflow-hidden" onMouseLeave={() => setHover(null)}>
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={`${view.getFullYear()}-${view.getMonth()}`}
            data-view={`${view.getFullYear()}-${view.getMonth()}`}
            role="grid"
            aria-label={`${MONTHS[view.getMonth()]} ${view.getFullYear()}`}
            custom={direction}
            variants={{
              enter: (d: number) => ({ x: d >= 0 ? 40 : -40, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d >= 0 ? -40 : 40, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            onKeyDown={onKeyDown}
            className="grid grid-cols-7 gap-y-0.5"
          >
            {days.map((d, i) => {
              const inMonth = d.getMonth() === view.getMonth();
              const isStart = sameDay(d, lo);
              const isEnd = sameDay(d, hi);
              const inRange = !!lo && !!hi && d >= lo && d <= hi;
              const isEdge = isStart || isEnd;
              const col = i % 7;
              const isToday = sameDay(d, today);
              const tabbable = focusInView ? sameDay(d, focused) : inMonth && d.getDate() === 1;
              return (
                <div key={d.getTime()} role="gridcell" aria-selected={inRange} className="relative h-9">
                  {inRange && lo && hi && !sameDay(lo, hi) && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-y-0.5",
                        isPreview
                          ? "bg-violet-50/70 dark:bg-violet-500/[0.07]"
                          : "bg-violet-50 dark:bg-violet-500/10",
                        isStart ? "left-1/2" : "left-0",
                        isEnd ? "right-1/2" : "right-0",
                        !isStart && col === 0 && "rounded-l-xl",
                        !isEnd && col === 6 && "rounded-r-xl",
                      )}
                    />
                  )}
                  <button
                    type="button"
                    data-day={d.getTime()}
                    tabIndex={tabbable ? 0 : -1}
                    aria-label={`${d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}${isToday ? ", today" : ""}`}
                    aria-current={isToday ? "date" : undefined}
                    onClick={() => select(d)}
                    onMouseEnter={() => setHover(d)}
                    onFocus={() => setFocused(d)}
                    className={cn(
                      "relative mx-auto grid h-8 w-8 place-items-center rounded-xl text-[13px] tabular-nums transition-colors duration-150",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70",
                      isEdge
                        ? isPreview && sameDay(d, hover) && !sameDay(d, range.start)
                          ? "bg-violet-200 font-semibold text-violet-900 dark:bg-violet-500/40 dark:text-violet-50"
                          : "bg-violet-600 font-semibold text-white shadow-[0_4px_12px_-4px_rgba(124,58,237,0.6)] dark:bg-violet-500"
                        : inRange
                          ? "text-violet-700 hover:bg-violet-100 dark:text-violet-200 dark:hover:bg-violet-500/20"
                          : inMonth
                            ? "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            : "text-zinc-300 hover:bg-zinc-50 dark:text-zinc-600 dark:hover:bg-zinc-800/60",
                      isToday && !isEdge && "ring-1 ring-inset ring-zinc-900/70 dark:ring-zinc-100/70",
                    )}
                  >
                    {d.getDate()}
                    {isToday && (
                      <span
                        aria-hidden
                        className={cn(
                          "absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full",
                          isEdge ? "bg-white" : "bg-violet-500 dark:bg-violet-400",
                        )}
                      />
                    )}
                  </button>
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">Selected</p>
          <p className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-100" aria-live="polite">
            {range.start ? (
              <>
                {fmt(range.start)}
                {range.end && !sameDay(range.start, range.end) && <> – {fmt(range.end, true)}</>}
                {(!range.end || sameDay(range.start, range.end)) && <>, {range.start.getFullYear()}</>}
                <span className="ml-1.5 text-xs font-normal text-zinc-400 dark:text-zinc-500">
                  {range.end ? `${count} ${count === 1 ? "day" : "days"}` : "pick an end date"}
                </span>
              </>
            ) : (
              <span className="text-zinc-400 dark:text-zinc-500">No dates selected</span>
            )}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setRange({ start: null, end: null });
              setApplied(false);
            }}
            disabled={!range.start}
            className="h-8 rounded-lg px-2.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 disabled:pointer-events-none disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            Clear
          </button>
          <motion.button
            type="button"
            layout
            whileTap={{ scale: 0.97 }}
            disabled={!range.start || !range.end}
            onClick={() => {
              if (!range.start || !range.end) return;
              onApply?.({ start: range.start, end: range.end });
              setApplied(true);
              window.clearTimeout(timer.current);
              timer.current = window.setTimeout(() => setApplied(false), 1600);
            }}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-900",
              applied
                ? "bg-emerald-500 text-white focus-visible:ring-emerald-400"
                : "bg-zinc-900 text-white hover:bg-zinc-800 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-400 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500",
            )}
          >
            {applied && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            {applied ? "Applied" : "Apply"}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export default DatePickerCompact;
