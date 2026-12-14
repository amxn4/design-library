"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarDays, Check, RotateCcw, Target } from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type HabitAccent = "sky" | "violet" | "amber" | "emerald" | "rose";

export type Habit = {
  id: string;
  name: string;
  accent?: HabitAccent;
  /** Days per week the habit aims for, from 1 to 7. @default 7 */
  target?: number;
};

export type HabitTrackerProps = React.ComponentProps<"div"> & {
  habits: Habit[];
  /** Seven short day labels, Monday first. */
  days?: string[];
  /** Completion map: habit id to seven booleans. */
  initialEntries?: Record<string, boolean[]>;
  /** Index of the highlighted day, from 0 to 6. @default 2 */
  todayIndex?: number;
  /** Label of the visible week, e.g. "Nov 24 – Nov 30". */
  weekLabel?: string;
  title?: string;
  description?: string;
  /** Called after a day cell is toggled. */
  onToggle?: (habitId: string, dayIndex: number, done: boolean) => void;
  /** Called when the week is cleared. */
  onClear?: () => void;
};

const DEFAULT_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const ACCENTS: Record<
  HabitAccent,
  { dot: string; cell: string; bar: string }
> = {
  sky: {
    dot: "bg-sky-500",
    cell: "border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300",
    bar: "bg-sky-500",
  },
  violet: {
    dot: "bg-violet-500",
    cell: "border-violet-500/40 bg-violet-500/15 text-violet-700 dark:text-violet-300",
    bar: "bg-violet-500",
  },
  amber: {
    dot: "bg-amber-500",
    cell: "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300",
    bar: "bg-amber-500",
  },
  emerald: {
    dot: "bg-emerald-500",
    cell: "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    bar: "bg-emerald-500",
  },
  rose: {
    dot: "bg-rose-500",
    cell: "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300",
    bar: "bg-rose-500",
  },
};

const ACCENT_KEYS: HabitAccent[] = ["sky", "violet", "amber", "emerald", "rose"];

function accentFor(habit: Habit, index: number): HabitAccent {
  return habit.accent ?? ACCENT_KEYS[index % ACCENT_KEYS.length] ?? "sky";
}

function makeEntries(
  habits: Habit[],
  initial: Record<string, boolean[]> | undefined,
  length: number,
): Record<string, boolean[]> {
  const result: Record<string, boolean[]> = {};
  habits.forEach((habit) => {
    const source = initial?.[habit.id];
    result[habit.id] = Array.from({ length }, (_, index) =>
      Boolean(source?.[index]),
    );
  });
  return result;
}

function clampTarget(habit: Habit, length: number): number {
  return Math.max(1, Math.min(length, habit.target ?? length));
}

/**
 * A weekly habit tracker with a checkable day grid, per-habit target bars,
 * animated check marks, arrow-key navigation between cells, a clear-week
 * action with undo and weighted week statistics.
 *
 * @requires react, motion/react, lucide-react
 */
export function HabitTracker({
  habits,
  days = DEFAULT_DAYS,
  initialEntries,
  todayIndex = 2,
  weekLabel,
  title = "Weekly habits",
  description = "Small daily check-ins, tracked across the week.",
  onToggle,
  onClear,
  className,
  ...props
}: HabitTrackerProps) {
  const reduce = useHydratedReducedMotion();
  const dayLabels = days.length > 0 ? days : DEFAULT_DAYS;
  const length = dayLabels.length;
  const today = Math.max(0, Math.min(length - 1, todayIndex));
  const [entries, setEntries] = React.useState<Record<string, boolean[]>>(() =>
    makeEntries(habits, initialEntries, length),
  );
  const [focused, setFocused] = React.useState<string>(() =>
    habits[0] ? `${habits[0].id}:0` : "",
  );
  const [snapshot, setSnapshot] = React.useState<Record<
    string,
    boolean[]
  > | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const cellRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const clearTimer = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (clearTimer.current !== null) window.clearTimeout(clearTimer.current);
    },
    [],
  );

  const totalCells = habits.length * length;
  const doneCells = habits.reduce(
    (total, habit) =>
      total + (entries[habit.id] ?? []).filter(Boolean).length,
    0,
  );
  const percent = totalCells === 0 ? 0 : Math.round((doneCells / totalCells) * 100);
  const onTarget = habits.filter((habit) => {
    const count = (entries[habit.id] ?? []).filter(Boolean).length;
    return count >= clampTarget(habit, length);
  }).length;

  const firstKey = habits[0] ? `${habits[0].id}:0` : "";
  const focusedExists = habits.some((habit) =>
    dayLabels.some((_, dayIndex) => `${habit.id}:${dayIndex}` === focused),
  );
  const tabbableKey = focusedExists ? focused : firstKey;

  const toggle = (habitId: string, dayIndex: number) => {
    const list = entries[habitId] ?? [];
    const current = Boolean(list[dayIndex]);
    setEntries((previous) => {
      const source = previous[habitId] ?? [];
      const next = Array.from({ length }, (_, index) =>
        index === dayIndex ? !current : Boolean(source[index]),
      );
      return { ...previous, [habitId]: next };
    });
    onToggle?.(habitId, dayIndex, !current);
  };

  const clearWeek = () => {
    setSnapshot(entries);
    setEntries(makeEntries(habits, undefined, length));
    onClear?.();
    setAnnouncement("Week cleared. Undo is available for a few seconds.");
    if (clearTimer.current !== null) window.clearTimeout(clearTimer.current);
    clearTimer.current = window.setTimeout(() => setSnapshot(null), 5000);
  };

  const undoClear = () => {
    if (!snapshot) return;
    setEntries(snapshot);
    setSnapshot(null);
    setAnnouncement("Week restored.");
    if (clearTimer.current !== null) window.clearTimeout(clearTimer.current);
  };

  const handleCellKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    habitIndex: number,
    dayIndex: number,
  ) => {
    let nextHabit = habitIndex;
    let nextDay = dayIndex;

    if (event.key === "ArrowLeft") nextDay = Math.max(0, dayIndex - 1);
    else if (event.key === "ArrowRight") nextDay = Math.min(length - 1, dayIndex + 1);
    else if (event.key === "ArrowUp") nextHabit = Math.max(0, habitIndex - 1);
    else if (event.key === "ArrowDown")
      nextHabit = Math.min(habits.length - 1, habitIndex + 1);
    else if (event.key === "Home") nextDay = 0;
    else if (event.key === "End") nextDay = length - 1;
    else return;

    event.preventDefault();
    const habit = habits[nextHabit];
    if (!habit) return;
    const key = `${habit.id}:${nextDay}`;
    setFocused(key);
    cellRefs.current.get(key)?.focus();
  };

  return (
    <div
      data-slot="habit-tracker"
      className={cn(
        "flex w-full max-w-2xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-md bg-primary/10 text-primary">
              <CalendarDays className="size-3.5" aria-hidden="true" />
            </span>
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
          {weekLabel ? (
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {weekLabel}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={clearWeek}
          disabled={doneCells === 0}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Clear week
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/20 p-3 sm:grid-cols-[1fr_1fr_1.2fr]">
        <div className="flex flex-col gap-0.5">
          <p className="text-2xl font-semibold tabular-nums">
            {doneCells}
            <span className="text-sm font-normal text-muted-foreground">
              /{totalCells}
            </span>
          </p>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
            Check-ins this week
          </p>
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="flex items-center gap-1 text-2xl font-semibold tabular-nums">
            {onTarget}
            <span className="text-sm font-normal text-muted-foreground">
              /{habits.length}
            </span>
            <Target className="size-4 text-muted-foreground" aria-hidden="true" />
          </p>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
            Habits on target
          </p>
        </div>
        <div className="col-span-2 flex flex-col justify-center gap-1 sm:col-span-1">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span>Week completion</span>
            <span className="font-medium tabular-nums text-foreground">{percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Week completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={reduce ? false : { width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 150, damping: 24 }
              }
            />
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {snapshot ? (
          <motion.div
            key="undo"
            initial={reduce ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs"
          >
            <span className="truncate">Week cleared.</span>
            <button
              type="button"
              onClick={undoClear}
              className="shrink-0 rounded px-1.5 py-0.5 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Undo
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {habits.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          No habits were provided.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[560px] border-separate border-spacing-y-1 px-2 py-1">
            <caption className="sr-only">
              Weekly habit tracker{weekLabel ? ` for ${weekLabel}` : ""}
            </caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="w-[38%] px-2 py-1 text-left text-[10px] font-medium uppercase tracking-wide text-muted-foreground"
                >
                  Habit
                </th>
                {dayLabels.map((label, dayIndex) => (
                  <th
                    key={label}
                    scope="col"
                    className={cn(
                      "px-1 py-1 text-center text-[10px] font-medium",
                      dayIndex === today
                        ? "text-primary"
                        : "text-muted-foreground",
                    )}
                  >
                    <span className="block">{label}</span>
                    <span
                      className={cn(
                        "mx-auto mt-0.5 block size-1 rounded-full",
                        dayIndex === today ? "bg-primary" : "bg-transparent",
                      )}
                      aria-hidden="true"
                    />
                  </th>
                ))}
                <th
                  scope="col"
                  className="px-2 py-1 text-right text-[10px] font-medium uppercase tracking-wide text-muted-foreground"
                >
                  Done
                </th>
              </tr>
            </thead>
            <tbody>
              {habits.map((habit, habitIndex) => {
                const accent = ACCENTS[accentFor(habit, habitIndex)];
                const list = entries[habit.id] ?? [];
                const count = list.filter(Boolean).length;
                const target = clampTarget(habit, length);
                const ratio = Math.min(100, Math.round((count / target) * 100));
                return (
                  <tr key={habit.id}>
                    <th
                      scope="row"
                      className="rounded-l-lg bg-muted/25 px-2.5 py-2 text-left align-middle"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={cn("size-1.5 shrink-0 rounded-full", accent.dot)}
                          aria-hidden="true"
                        />
                        <span className="truncate text-xs font-medium">{habit.name}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="h-1 w-14 overflow-hidden rounded-full bg-muted">
                          <motion.span
                            className={cn("block h-full rounded-full", accent.bar)}
                            initial={reduce ? false : { width: 0 }}
                            animate={{ width: `${ratio}%` }}
                            transition={
                              reduce
                                ? { duration: 0 }
                                : { type: "spring", stiffness: 180, damping: 24 }
                            }
                          />
                        </span>
                        <span className="text-[10px] tabular-nums text-muted-foreground">
                          {count}/{target}
                        </span>
                      </div>
                    </th>
                    {dayLabels.map((label, dayIndex) => {
                      const key = `${habit.id}:${dayIndex}`;
                      const done = Boolean(list[dayIndex]);
                      return (
                        <td key={key} className="p-0 text-center align-middle">
                          <button
                            ref={(element) => {
                              if (element) cellRefs.current.set(key, element);
                              else cellRefs.current.delete(key);
                            }}
                            type="button"
                            role="checkbox"
                            aria-checked={done}
                            aria-label={`${habit.name} on ${label}${dayIndex === today ? ", today" : ""}: ${done ? "done" : "not done"}`}
                            tabIndex={tabbableKey === key ? 0 : -1}
                            onClick={() => toggle(habit.id, dayIndex)}
                            onFocus={() => setFocused(key)}
                            onKeyDown={(event) =>
                              handleCellKeyDown(event, habitIndex, dayIndex)
                            }
                            className={cn(
                              "mx-auto grid size-7 place-items-center rounded-lg border transition-colors",
                              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                              done
                                ? accent.cell
                                : "border-border bg-background hover:bg-muted",
                              dayIndex === today && "ring-1 ring-primary/40",
                            )}
                          >
                            <AnimatePresence initial={false}>
                              {done ? (
                                <motion.span
                                  key="check"
                                  initial={reduce ? false : { scale: 0, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={
                                    reduce
                                      ? { opacity: 0 }
                                      : { scale: 0, opacity: 0 }
                                  }
                                  transition={
                                    reduce
                                      ? { duration: 0 }
                                      : { type: "spring", stiffness: 520, damping: 24 }
                                  }
                                >
                                  <Check
                                    className="size-3.5"
                                    strokeWidth={3}
                                    aria-hidden="true"
                                  />
                                </motion.span>
                              ) : null}
                            </AnimatePresence>
                          </button>
                        </td>
                      );
                    })}
                    <td className="rounded-r-lg bg-muted/25 px-2 text-right align-middle">
                      <span
                        className={cn(
                          "inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums",
                          count >= target
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-muted-foreground",
                        )}
                      >
                        {count >= target ? (
                          <Check className="size-3" aria-hidden="true" />
                        ) : null}
                        {count}/{target}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Use the arrow keys to move between days and Space to toggle a check-in.
      </p>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default HabitTracker;

