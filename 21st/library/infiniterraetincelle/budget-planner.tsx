"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CircleDollarSign,
  RotateCcw,
  Save,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Undo2,
  Wallet,
} from "lucide-react";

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

export type BudgetTone = "sky" | "violet" | "amber" | "emerald" | "rose" | "teal";

export type BudgetCategory = {
  id: string;
  name: string;
  /** Amount already spent this month. */
  spent: number;
  /** Starting allocation before the visitor edits it. */
  limit: number;
  tone: BudgetTone;
  icon?: React.ReactNode;
  note?: string;
  /** Optional month-by-month spend series drawn as a sparkline. */
  trend?: number[];
};

export type BudgetPlannerProps = React.ComponentProps<"div"> & {
  income: number;
  categories: BudgetCategory[];
  monthLabel: string;
  currency?: string;
  title?: string;
  description?: string;
  /** Surface style: "plain" drops the card frame and "glass" adds a translucent backdrop. @default "card" */
  variant?: "card" | "plain" | "glass";
  /** Risk filter applied on mount. @default "all" */
  defaultFilter?: "all" | "over" | "under";
  /** Draft allocations restored on mount; any value different from the category limit counts as an unsaved change. */
  defaultAllocations?: Record<string, number>;
  onSave?: (plan: Record<string, number>) => void;
};

const TONES: Record<BudgetTone, { bar: string; soft: string; text: string; bg: string }> = {
  sky: { bar: "bg-sky-500", soft: "bg-sky-500/10 border-sky-500/30", text: "text-sky-600 dark:text-sky-300", bg: "bg-sky-500" },
  violet: { bar: "bg-violet-500", soft: "bg-violet-500/10 border-violet-500/30", text: "text-violet-600 dark:text-violet-300", bg: "bg-violet-500" },
  amber: { bar: "bg-amber-500", soft: "bg-amber-500/10 border-amber-500/30", text: "text-amber-600 dark:text-amber-300", bg: "bg-amber-500" },
  emerald: { bar: "bg-emerald-500", soft: "bg-emerald-500/10 border-emerald-500/30", text: "text-emerald-600 dark:text-emerald-300", bg: "bg-emerald-500" },
  rose: { bar: "bg-rose-500", soft: "bg-rose-500/10 border-rose-500/30", text: "text-rose-600 dark:text-rose-300", bg: "bg-rose-500" },
  teal: { bar: "bg-teal-500", soft: "bg-teal-500/10 border-teal-500/30", text: "text-teal-600 dark:text-teal-300", bg: "bg-teal-500" },
};

type Filter = "all" | "over" | "under";

function money(value: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function AnimatedMoney({ value, currency, reduce }: { value: number; currency: string; reduce: boolean }) {
  const formatter = React.useMemo(
    () => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }),
    [currency],
  );
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (current) => formatter.format(current));

  React.useEffect(() => {
    if (reduce) {
      motionValue.set(value);
      return;
    }
    const controls = animate(motionValue, value, { type: "spring", stiffness: 170, damping: 26 });
    return () => controls.stop();
  }, [motionValue, reduce, value]);

  return <motion.span className="tabular-nums">{text}</motion.span>;
}

function Sparkline({ values, className }: { values: number[]; className?: string }) {
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = Math.max(1, max - min);
  const points = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * 100;
      const y = 28 - ((value - min) / span) * 24;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      className={cn("h-6 w-16", className)}
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function statusFor(spent: number, allocation: number) {
  if (allocation <= 0) return spent > 0 ? "over" : "under";
  if (spent > allocation) return "over";
  if (spent / allocation >= 0.85) return "near";
  return "under";
}

export function BudgetPlanner({
  income,
  categories,
  monthLabel,
  currency = "USD",
  title = "Monthly budget",
  description,
  variant = "card",
  defaultFilter = "all",
  defaultAllocations,
  onSave,
  className,
  ...props
}: BudgetPlannerProps) {
  const reduce = useHydratedReducedMotion();
  const [allocations, setAllocations] = React.useState<Record<string, number>>(
    () => ({
      ...Object.fromEntries(categories.map((category) => [category.id, category.limit])),
      ...(defaultAllocations ?? {}),
    }),
  );
  const [saved, setSaved] = React.useState<Record<string, number>>(() =>
    Object.fromEntries(categories.map((category) => [category.id, category.limit])),
  );
  const [filter, setFilter] = React.useState<Filter>(defaultFilter);
  const [notice, setNotice] = React.useState("");
  const noticeTimer = React.useRef<number | null>(null);
  const filterRefs = React.useRef(new Map<Filter, HTMLButtonElement>());

  React.useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3800);
  };

  const allocated = categories.reduce((sum, category) => sum + (allocations[category.id] ?? 0), 0);
  const spent = categories.reduce((sum, category) => sum + category.spent, 0);
  const remaining = income - allocated;
  const over = remaining < 0;
  const dirty = categories.some((category) => (allocations[category.id] ?? 0) !== (saved[category.id] ?? 0));
  const overCategories = categories.filter(
    (category) => (allocations[category.id] ?? 0) < category.spent,
  );

  const visible = categories.filter((category) => {
    const status = statusFor(category.spent, allocations[category.id] ?? 0);
    if (filter === "over") return status === "over" || status === "near";
    if (filter === "under") return status === "under";
    return true;
  });

  const setAllocation = (id: string, value: number) => {
    setAllocations((current) => ({ ...current, [id]: Math.max(0, Math.round(value)) }));
  };

  const autoBalance = () => {
    const weights = categories.map((category) => Math.max(1, category.spent || category.limit));
    const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
    const next: Record<string, number> = {};
    let left = income;
    categories.forEach((category, index) => {
      const raw = (weights[index] ?? 1) / weightTotal;
      const amount = index === categories.length - 1 ? left : Math.round((income * raw) / 5) * 5;
      const capped = Math.min(amount, left);
      next[category.id] = Math.max(0, capped);
      left -= capped;
    });
    setAllocations(next);
    announce("Envelopes balanced against the monthly income.");
  };

  const savePlan = () => {
    setSaved(allocations);
    announce(`Plan saved for ${monthLabel}.`);
    onSave?.(allocations);
  };

  const reset = () => {
    setAllocations(Object.fromEntries(categories.map((category) => [category.id, category.limit])));
    announce("Allocations restored to the starting plan.");
  };

  const onFilterKey = (event: React.KeyboardEvent, current: Filter) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const order: Filter[] = ["all", "over", "under"];
    const index = order.indexOf(current);
    event.preventDefault();
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = order.length - 1;
    else if (event.key === "ArrowRight") next = index === order.length - 1 ? 0 : index + 1;
    else next = index === 0 ? order.length - 1 : index - 1;
    const target = order[next] ?? "all";
    setFilter(target);
    filterRefs.current.get(target)?.focus();
  };

  return (
    <div
      data-slot="budget-planner"
      data-variant={variant}
      data-allocated={allocated}
      data-remaining={remaining}
      data-over={overCategories.length}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4",
        variant === "plain"
          ? "text-foreground"
          : variant === "glass"
            ? "rounded-2xl border border-border/60 bg-card/70 p-4 text-card-foreground shadow-xl shadow-foreground/5 backdrop-blur-xl sm:p-6"
            : "rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500/15 via-emerald-500/10 to-emerald-500/5 text-emerald-600 ring-1 ring-inset ring-emerald-500/10 dark:text-emerald-300">
            <Wallet className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            {description ? (
              <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-sm font-medium uppercase tracking-wide text-muted-foreground">{monthLabel}</span>
          <span className="text-xl font-semibold">
            <AnimatedMoney value={remaining} currency={currency} reduce={reduce} />
          </span>
          <span className={cn("text-sm", over ? "text-rose-600 dark:text-rose-300" : "text-muted-foreground")}>
            {over ? "Over income by" : "Left to allocate"}
          </span>
        </div>
      </header>

      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-background p-3">
          <p className="inline-flex items-center gap-1 text-sm font-medium uppercase tracking-wide text-muted-foreground">
            <CircleDollarSign className="size-3" aria-hidden="true" />
            Income
          </p>
          <p className="mt-0.5 text-lg font-semibold">{money(income, currency)}</p>
        </div>
        <div className="rounded-xl border border-border bg-background p-3">
          <p className="inline-flex items-center gap-1 text-sm font-medium uppercase tracking-wide text-muted-foreground">
            <Target className="size-3" aria-hidden="true" />
            Allocated
          </p>
          <p className="mt-0.5 text-lg font-semibold">
            <AnimatedMoney value={allocated} currency={currency} reduce={reduce} />
          </p>
        </div>
        <div className={cn("rounded-xl border p-3", over ? "border-rose-500/30 bg-rose-500/10" : "border-border bg-background")}>
          <p className="inline-flex items-center gap-1 text-sm font-medium uppercase tracking-wide text-muted-foreground">
            {over ? <TrendingDown className="size-3" aria-hidden="true" /> : <TrendingUp className="size-3" aria-hidden="true" />}
            Spent so far
          </p>
          <p className={cn("mt-0.5 text-lg font-semibold", over ? "text-rose-700 dark:text-rose-300" : "")}>
            {money(spent, currency)}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-background p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-muted-foreground">Income covered by envelopes</span>
          <span className={cn("text-sm font-semibold tabular-nums", over ? "text-rose-600 dark:text-rose-300" : "text-foreground")}>
            {Math.round((allocated / Math.max(1, income)) * 100)}%
          </span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
          <motion.div
            className={cn("h-full rounded-full", over ? "bg-rose-500" : "bg-primary")}
            animate={{ width: `${Math.min(100, (allocated / Math.max(1, income)) * 100)}%` }}
            initial={false}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 24 }}
          />
        </div>
        {over ? (
          <p className="mt-1.5 text-sm text-rose-600 dark:text-rose-300">
            The plan is {money(allocated - income, currency)} above income. Lower an envelope or switch to auto-balance.
          </p>
        ) : (
          <p className="mt-1.5 text-sm text-muted-foreground">
            {money(remaining, currency)} is still free. Unassigned money carries into the next month.
          </p>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-start">
        <section className="min-w-0" aria-label="Budget categories">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold">Envelopes</h4>
            <div role="radiogroup" aria-label="Filter envelopes" className="flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5">
              {(["all", "over", "under"] as Filter[]).map((value) => {
                const label = value === "all" ? "All" : value === "over" ? "At risk" : "On track";
                const selected = filter === value;
                return (
                  <button
                    key={value}
                    ref={(node) => {
                      if (node) filterRefs.current.set(value, node);
                      else filterRefs.current.delete(value);
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setFilter(value)}
                    onKeyDown={(event) => onFilterKey(event, value)}
                    className={cn(
                      "relative rounded-md px-2 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {selected ? (
                      <motion.span
                        layoutId={reduce ? undefined : "budget-filter"}
                        className="absolute inset-0 rounded-md bg-primary"
                        transition={{ type: "spring", stiffness: 340, damping: 30 }}
                      />
                    ) : null}
                    <span className="relative">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <ul className="space-y-2">
            <AnimatePresence initial={false}>
              {visible.map((category) => {
                const allocation = allocations[category.id] ?? 0;
                const status = statusFor(category.spent, allocation);
                const percent = allocation > 0 ? Math.min(100, (category.spent / allocation) * 100) : 100;
                return (
                  <motion.li
                    key={category.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                    className="rounded-xl border border-border bg-background p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-2">
                        <span className={cn("mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg", TONES[category.tone].soft, TONES[category.tone].text)}>
                          {category.icon ?? <CircleDollarSign className="size-3.5" aria-hidden="true" />}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{category.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {money(category.spent, currency)} spent · {money(allocation, currency)} planned
                          </p>
                          {category.note ? (
                            <p className="mt-0.5 text-sm leading-4 text-muted-foreground">{category.note}</p>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span
                          className={cn(
                            "rounded-full border px-1.5 py-px text-sm font-medium uppercase tracking-wide",
                            status === "over"
                              ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                              : status === "near"
                                ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300"
                                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
                          )}
                        >
                          {status === "over" ? "Over" : status === "near" ? "Near limit" : "On track"}
                        </span>
                        {category.trend && category.trend.length > 1 ? (
                          <Sparkline values={category.trend} className={TONES[category.tone].text} />
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                      <motion.div
                        className={cn("h-full rounded-full", status === "over" ? "bg-rose-500" : TONES[category.tone].bar)}
                        animate={{ width: `${percent}%` }}
                        initial={false}
                        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 26 }}
                      />
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="range"
                        min={0}
                        max={Math.max(income, category.limit * 2, category.spent * 1.5, 100)}
                        step={5}
                        value={allocation}
                        aria-label={`Allocation for ${category.name}`}
                        onChange={(event) => setAllocation(category.id, Number(event.target.value))}
                        className="h-1.5 flex-1 cursor-pointer accent-primary"
                      />
                      <label className="inline-flex shrink-0 items-center gap-1">
                        <span className="sr-only">Exact allocation for {category.name}</span>
                        <span className="text-sm text-muted-foreground">{currency}</span>
                        <input
                          type="number"
                          min={0}
                          value={allocation}
                          onChange={(event) => setAllocation(category.id, Number(event.target.value))}
                          className="w-20 rounded-md border border-border bg-background px-2 py-0.5 text-right text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </label>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          {visible.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center">
              <p className="text-sm font-medium">Nothing in this view</p>
              <p className="mt-0.5 text-sm text-muted-foreground">Switch the filter to see every envelope.</p>
            </div>
          ) : null}
        </section>

        <aside className="flex flex-col gap-3">
          <section className="rounded-xl border border-border bg-background p-3" aria-label="Envelope mix">
            <h4 className="text-sm font-semibold">Envelope mix</h4>
            <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-muted">
              {categories.map((category) => {
                const share = allocated > 0 ? ((allocations[category.id] ?? 0) / allocated) * 100 : 0;
                return (
                  <motion.span
                    key={category.id}
                    className={cn("h-full", TONES[category.tone].bg)}
                    animate={{ width: `${share}%` }}
                    initial={false}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 150, damping: 24 }}
                    title={`${category.name}: ${money(allocations[category.id] ?? 0, currency)}`}
                  />
                );
              })}
            </div>
            <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
              {categories.map((category) => (
                <li key={category.id} className="flex items-center justify-between gap-1 text-sm">
                  <span className="inline-flex min-w-0 items-center gap-1 text-muted-foreground">
                    <span className={cn("size-1.5 rounded-full", TONES[category.tone].bg)} aria-hidden="true" />
                    <span className="truncate">{category.name}</span>
                  </span>
                  <span className="shrink-0 tabular-nums">{Math.round(((allocations[category.id] ?? 0) / Math.max(1, allocated)) * 100)}%</span>
                </li>
              ))}
            </ul>
          </section>

          <AnimatePresence initial={false}>
            {overCategories.length > 0 ? (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3"
              >
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="size-3.5" aria-hidden="true" />
                  {overCategories.length} envelope{overCategories.length === 1 ? "" : "s"} already spent past the plan
                </p>
                <ul className="mt-1.5 space-y-0.5">
                  {overCategories.slice(0, 4).map((category) => (
                    <li key={category.id} className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                      <span>{category.name}</span>
                      <span className="tabular-nums text-foreground">
                        {money(category.spent - (allocations[category.id] ?? 0), currency)} over
                      </span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ) : (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  <Check className="size-3.5" aria-hidden="true" />
                  Every envelope still has room
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Keep an eye on the categories above 85 percent as the month closes.
                </p>
              </div>
            )}
          </AnimatePresence>

          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={autoBalance}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Sparkles className="size-3.5" aria-hidden="true" />
              Auto-balance income
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={savePlan}
                disabled={!dirty}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Save className="size-3.5" aria-hidden="true" />
                Save plan
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {dirty ? (
              <motion.div
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/[0.04] px-3 py-2 text-sm">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <ArrowRight className="size-3" aria-hidden="true" />
                    Unsaved allocation changes
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAllocations(saved);
                      announce("Changes discarded.");
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Undo2 className="size-3" aria-hidden="true" />
                    Discard
                  </button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </aside>
      </div>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

export default BudgetPlanner;
