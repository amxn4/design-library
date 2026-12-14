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
  ArrowDown,
  ArrowUp,
  Backpack,
  Bus,
  CalendarDays,
  Check,
  Clock,
  Landmark,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  TriangleAlert,
  UtensilsCrossed,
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

export type TripCategory = "transport" | "food" | "sightseeing" | "activity" | "stay";

export type TripDay = {
  id: number;
  label: string;
  date: string;
};

export type TripActivity = {
  id: string;
  day: number;
  /** 24-hour time, e.g. "09:30". */
  time: string;
  title: string;
  category: TripCategory;
  /** Duration in minutes. */
  duration: number;
  cost: number;
};

export type TripItineraryPlannerProps = React.ComponentProps<"div"> & {
  destination: string;
  days: TripDay[];
  activities: TripActivity[];
  travelers?: number;
  budget: number;
  currency?: string;
  title?: string;
  description?: string;
  onSave?: (payload: { activities: TripActivity[]; total: number }) => void;
};

const CATEGORY_META: Record<
  TripCategory,
  { label: string; icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>; tone: string; dot: string }
> = {
  transport: { label: "Transport", icon: Bus, tone: "bg-sky-500/15 text-sky-700 dark:text-sky-300", dot: "bg-sky-500" },
  food: { label: "Food", icon: UtensilsCrossed, tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300", dot: "bg-amber-500" },
  sightseeing: { label: "Sightseeing", icon: Landmark, tone: "bg-violet-500/15 text-violet-700 dark:text-violet-300", dot: "bg-violet-500" },
  activity: { label: "Activity", icon: Backpack, tone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300", dot: "bg-emerald-500" },
  stay: { label: "Stay", icon: MapPin, tone: "bg-rose-500/15 text-rose-700 dark:text-rose-300", dot: "bg-rose-500" },
};

const CATEGORIES = Object.keys(CATEGORY_META) as TripCategory[];

function formatMoney(value: number, currency: string) {
  return `${currency}${Math.round(value).toLocaleString("en-US")}`;
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map((part) => Number(part));
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return -1;
  return hours * 60 + minutes;
}

function isValidTime(time: string): boolean {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  return Boolean(match);
}

function Money({ value, currency, reduce }: { value: number; currency: string; reduce: boolean }) {
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (latest) => formatMoney(latest, currency));
  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.5, ease: EASE });
    return () => controls.stop();
  }, [motionValue, reduce, value]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

export function TripItineraryPlanner({
  destination,
  days,
  activities,
  travelers = 2,
  budget,
  currency = "$",
  title = "Build the day-by-day itinerary",
  description = "Add plans to each day, keep an eye on overlaps and watch the budget as you go.",
  onSave,
  className,
  ...props
}: TripItineraryPlannerProps) {
  const reduce = useHydratedReducedMotion();
  const [items, setItems] = React.useState<TripActivity[]>(activities);
  const [activeDay, setActiveDay] = React.useState(days[0]?.id ?? 1);
  const [formOpen, setFormOpen] = React.useState(false);
  const [draft, setDraft] = React.useState({
    title: "",
    time: "09:00",
    category: "activity" as TripCategory,
    duration: "60",
    cost: "0",
    day: days[0]?.id ?? 1,
  });
  const [removed, setRemoved] = React.useState<TripActivity | null>(null);
  const [saved, setSaved] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");
  const undoRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (undoRef.current) window.clearTimeout(undoRef.current);
    };
  }, []);

  const total = items.reduce((sum, item) => sum + item.cost, 0);
  const overBudget = total > budget;
  const budgetPct = Math.min(100, (total / Math.max(1, budget)) * 100);

  const dayItems = items.filter((item) => item.day === activeDay).slice();
  const dayTotal = dayItems.reduce((sum, item) => sum + item.cost, 0);

  const conflicts = React.useMemo(() => {
    const pairs: { a: TripActivity; b: TripActivity }[] = [];
    const byDay = new Map<number, TripActivity[]>();
    items.forEach((item) => {
      const list = byDay.get(item.day) ?? [];
      list.push(item);
      byDay.set(item.day, list);
    });
    byDay.forEach((list) => {
      for (let i = 0; i < list.length; i += 1) {
        for (let j = i + 1; j < list.length; j += 1) {
          const a = list[i];
          const b = list[j];
          const aStart = toMinutes(a.time);
          const bStart = toMinutes(b.time);
          if (aStart < 0 || bStart < 0) continue;
          if (aStart < bStart + b.duration && bStart < aStart + a.duration) {
            pairs.push({ a, b });
          }
        }
      }
    });
    return pairs;
  }, [items]);

  const conflictIds = new Set(conflicts.flatMap((pair) => [pair.a.id, pair.b.id]));

  const dirty = saved !== JSON.stringify(items);

  const categoryTotals = CATEGORIES.map((category) => ({
    category,
    value: items
      .filter((item) => item.category === category)
      .reduce((sum, item) => sum + item.cost, 0),
  })).filter((entry) => entry.value > 0);

  const dayTotalFor = (dayId: number) =>
    items.filter((item) => item.day === dayId).reduce((sum, item) => sum + item.cost, 0);

  const switchDay = (id: number) => {
    setActiveDay(id);
    setDraft((current) => ({ ...current, day: id }));
  };

  const removeItem = (item: TripActivity) => {
    setItems((current) => current.filter((entry) => entry.id !== item.id));
    setRemoved(item);
    if (undoRef.current) window.clearTimeout(undoRef.current);
    undoRef.current = window.setTimeout(() => setRemoved(null), 6000);
    setAnnouncement(`${item.title} removed. You can undo for a few seconds.`);
  };

  const undoRemove = () => {
    if (!removed) return;
    setItems((current) => [...current, removed]);
    setAnnouncement(`${removed.title} restored.`);
    setRemoved(null);
    if (undoRef.current) window.clearTimeout(undoRef.current);
  };

  const move = (id: string, direction: -1 | 1) => {
    setItems((current) => {
      const index = current.findIndex((item) => item.id === id);
      if (index < 0) return current;
      const dayId = current[index].day;
      const sameDayIndexes = current
        .map((item, idx) => ({ item, idx }))
        .filter((entry) => entry.item.day === dayId)
        .map((entry) => entry.idx);
      const position = sameDayIndexes.indexOf(index);
      const targetPosition = position + direction;
      if (targetPosition < 0 || targetPosition >= sameDayIndexes.length) return current;
      const targetIndex = sameDayIndexes[targetPosition];
      const next = [...current];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return next;
    });
    setAnnouncement(direction < 0 ? "Plan moved earlier." : "Plan moved later.");
  };

  const addItem = () => {
    const cleanTitle = draft.title.trim();
    if (!cleanTitle || !isValidTime(draft.time)) {
      setAnnouncement("Add a title and a valid time before saving the plan.");
      return;
    }
    const cost = Number(draft.cost);
    const duration = Number(draft.duration);
    const item: TripActivity = {
      id: `plan-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      day: draft.day,
      time: draft.time,
      title: cleanTitle,
      category: draft.category,
      duration: Number.isFinite(duration) && duration > 0 ? duration : 60,
      cost: Number.isFinite(cost) && cost >= 0 ? cost : 0,
    };
    setItems((current) => [...current, item]);
    setActiveDay(draft.day);
    setDraft((current) => ({ ...current, title: "", cost: "0", duration: "60" }));
    setFormOpen(false);
    setAnnouncement(`${cleanTitle} added to day ${draft.day}.`);
  };

  const reset = () => {
    setItems(activities);
    setActiveDay(days[0]?.id ?? 1);
    setSaved("");
    setRemoved(null);
    setDraft({
      title: "",
      time: "09:00",
      category: "activity",
      duration: "60",
      cost: "0",
      day: days[0]?.id ?? 1,
    });
    setAnnouncement("Itinerary reset to the starting plan.");
  };

  const save = () => {
    setSaved(JSON.stringify(items));
    setAnnouncement(
      `Itinerary saved with ${items.length} plans and a total of ${formatMoney(total, currency)}.`,
    );
    onSave?.({ activities: items, total });
  };

  return (
    <div
      data-slot="trip-itinerary-planner"
      data-day={activeDay}
      data-activities={items.length}
      data-spent={total}
      data-conflicts={conflicts.length}
      data-budget-state={overBudget ? "over" : "ok"}
      data-dirty={dirty ? "true" : "false"}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <MapPin className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
              <p className="text-xs text-muted-foreground">
                {destination} · {days.length} days · {travelers} travellers
              </p>
            </div>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2 rounded-xl border bg-background px-3 py-1.5">
            <Wallet className="size-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Trip total</p>
              <p className={cn("text-sm font-semibold", overBudget && "text-rose-600 dark:text-rose-400")}>
                <Money value={total} currency={currency} reduce={reduce} />
                <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                  of {formatMoney(budget, currency)}
                </span>
              </p>
            </div>
          </div>
          <div className="h-1.5 w-44 overflow-hidden rounded-full bg-muted">
            <motion.div
              className={cn("h-full rounded-full", overBudget ? "bg-rose-500" : "bg-sky-500")}
              animate={{ width: `${budgetPct}%` }}
              transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
            />
          </div>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Itinerary days"
        className="flex gap-1.5 overflow-x-auto rounded-xl border bg-muted/40 p-1"
      >
        {days.map((day) => {
          const active = day.id === activeDay;
          return (
            <button
              key={day.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`trip-day-${day.id}`}
              tabIndex={active ? 0 : -1}
              id={`trip-tab-${day.id}`}
              onClick={() => switchDay(day.id)}
              onKeyDown={(event) => {
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                event.preventDefault();
                const index = days.findIndex((entry) => entry.id === day.id);
                let nextIndex = index;
                if (event.key === "ArrowLeft") nextIndex = (index - 1 + days.length) % days.length;
                if (event.key === "ArrowRight") nextIndex = (index + 1) % days.length;
                if (event.key === "Home") nextIndex = 0;
                if (event.key === "End") nextIndex = days.length - 1;
                const next = days[nextIndex];
                if (next) {
                  switchDay(next.id);
                  document.getElementById(`trip-tab-${next.id}`)?.focus();
                }
              }}
              className={cn(
                "relative flex min-w-24 flex-col items-start rounded-lg px-3 py-1.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active ? (
                <motion.span
                  layoutId={reduce ? undefined : "trip-day-pill"}
                  className="absolute inset-0 rounded-lg bg-sky-600"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              ) : null}
              <span className="relative z-10 font-semibold">{day.label}</span>
              <span className={cn("relative z-10 text-[10px]", active ? "text-sky-50/90" : "text-muted-foreground")}>
                {day.date}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section
          id={`trip-day-${activeDay}`}
          role="tabpanel"
          aria-labelledby={`trip-tab-${activeDay}`}
          className="flex min-h-[20rem] flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold">
              <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
              {days.find((day) => day.id === activeDay)?.label} plan
            </h3>
            <span className="text-xs text-muted-foreground">
              {dayItems.length} plans · {formatMoney(dayTotal, currency)}
            </span>
          </div>

          {conflicts.some((pair) => pair.a.day === activeDay) ? (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] leading-4 text-amber-700 dark:text-amber-300">
              <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              Some plans overlap on this day. Adjust the times so the day stays realistic.
            </div>
          ) : null}

          <ol className="relative flex flex-col gap-2 pl-5">
            <span className="absolute bottom-2 left-[7px] top-2 w-px bg-border" aria-hidden="true" />
            <AnimatePresence initial={false}>
              {dayItems.map((item) => {
                const meta = CATEGORY_META[item.category];
                const Icon = meta.icon;
                const hasConflict = conflictIds.has(item.id);
                return (
                  <motion.li
                    key={item.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, x: 8 }}
                    transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                    className="relative"
                  >
                    <span
                      className={cn(
                        "absolute -left-[17px] top-4 z-10 size-2.5 rounded-full ring-2 ring-card",
                        hasConflict ? "bg-amber-500" : meta.dot,
                      )}
                      aria-hidden="true"
                    />
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-background px-3 py-2">
                      <span className="w-11 shrink-0 text-xs font-semibold tabular-nums">{item.time}</span>
                      <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", meta.tone)}>
                        <Icon className="size-3.5" aria-hidden={true} />
                      </span>
                      <div className="min-w-[8rem] flex-1">
                        <p className="truncate text-sm font-medium">{item.title}</p>
                        <p className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                          <span>{meta.label}</span>
                          <span className="flex items-center gap-0.5">
                            <Clock className="size-2.5" aria-hidden="true" />
                            {item.duration} min
                          </span>
                        </p>
                      </div>
                      <span className="w-14 text-right text-xs font-semibold tabular-nums">
                        {formatMoney(item.cost, currency)}
                      </span>
                      <div className="ml-auto flex items-center gap-0.5 sm:ml-0">
                        <button
                          type="button"
                          onClick={() => move(item.id, -1)}
                          aria-label={`Move ${item.title} earlier`}
                          className="grid size-6 place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <ArrowUp className="size-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(item.id, 1)}
                          aria-label={`Move ${item.title} later`}
                          className="grid size-6 place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <ArrowDown className="size-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item)}
                          aria-label={`Remove ${item.title}`}
                          className="grid size-6 place-items-center rounded text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Trash2 className="size-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {dayItems.length === 0 ? (
              <li className="rounded-xl border border-dashed px-4 py-8 text-center text-xs text-muted-foreground">
                Nothing planned yet. Add the first stop for this day.
              </li>
            ) : null}
          </ol>

          <div className="rounded-xl border border-dashed p-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setFormOpen((open) => !open)}
                aria-expanded={formOpen}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Add activity
              </button>
              {removed ? (
                <button
                  type="button"
                  onClick={undoRemove}
                  className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-1 text-[11px] font-medium text-amber-700 transition-colors hover:bg-amber-500/25 dark:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Undo remove {removed.title}
                </button>
              ) : null}
            </div>

            <AnimatePresence initial={false}>
              {formOpen ? (
                <motion.div
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
                  className="overflow-hidden"
                >
                  <div className="mt-2 grid gap-2 border-t pt-2 sm:grid-cols-2">
                    <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
                      Title
                      <input
                        value={draft.title}
                        onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                        placeholder="Old town walking loop"
                        className="rounded-md border bg-background px-2 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
                        Time
                        <input
                          type="time"
                          value={draft.time}
                          onChange={(event) => setDraft((current) => ({ ...current, time: event.target.value }))}
                          className="rounded-md border bg-background px-2 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
                        Duration (min)
                        <input
                          type="number"
                          min={5}
                          step={5}
                          value={draft.duration}
                          onChange={(event) => setDraft((current) => ({ ...current, duration: event.target.value }))}
                          className="rounded-md border bg-background px-2 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
                        Category
                        <select
                          value={draft.category}
                          onChange={(event) =>
                            setDraft((current) => ({ ...current, category: event.target.value as TripCategory }))
                          }
                          className="rounded-md border bg-background px-2 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                              {CATEGORY_META[category].label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
                        Cost
                        <input
                          type="number"
                          min={0}
                          step={5}
                          value={draft.cost}
                          onChange={(event) => setDraft((current) => ({ ...current, cost: event.target.value }))}
                          className="rounded-md border bg-background px-2 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </label>
                    </div>
                    <div className="flex items-end gap-2">
                      <label className="flex flex-1 flex-col gap-1 text-[11px] font-medium text-muted-foreground">
                        Day
                        <select
                          value={draft.day}
                          onChange={(event) => setDraft((current) => ({ ...current, day: Number(event.target.value) }))}
                          className="rounded-md border bg-background px-2 py-1.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {days.map((day) => (
                            <option key={day.id} value={day.id}>
                              {day.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        onClick={addItem}
                        className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        <Check className="size-3.5" aria-hidden="true" />
                        Add plan
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </section>

        <aside className="flex flex-col gap-3" aria-label="Trip overview">
          <div className="rounded-xl border bg-background p-3">
            <p className="text-xs font-semibold">Budget by category</p>
            {categoryTotals.length === 0 ? (
              <p className="mt-2 text-[11px] text-muted-foreground">No costs recorded yet.</p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {categoryTotals.map((entry) => {
                  const meta = CATEGORY_META[entry.category];
                  return (
                    <li key={entry.category} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="flex items-center gap-1.5">
                          <span className={cn("size-2 rounded-full", meta.dot)} aria-hidden="true" />
                          {meta.label}
                        </span>
                        <span className="font-medium tabular-nums">{formatMoney(entry.value, currency)}</span>
                      </div>
                      <div className="h-1 overflow-hidden rounded-full bg-muted">
                        <motion.div
                          className={cn("h-full rounded-full", meta.dot)}
                          animate={{ width: `${(entry.value / Math.max(1, total)) * 100}%` }}
                          transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-xl border bg-background p-3">
            <p className="text-xs font-semibold">Day totals</p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {days.map((day) => {
                const sum = dayTotalFor(day.id);
                return (
                  <li key={day.id} className="flex items-center justify-between text-[11px]">
                    <button
                      type="button"
                      onClick={() => switchDay(day.id)}
                      className="rounded px-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {day.label}
                    </button>
                    <span className="font-medium tabular-nums">{formatMoney(sum, currency)}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-xl border bg-background p-3 text-[11px] text-muted-foreground">
            <p className="flex items-center justify-between">
              <span>Plans total</span>
              <span className="font-semibold text-foreground tabular-nums">{items.length}</span>
            </p>
            <p className="mt-1 flex items-center justify-between">
              <span>Overlaps</span>
              <span className={cn("font-semibold tabular-nums", conflicts.length ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400")}>
                {conflicts.length}
              </span>
            </p>
            <p className="mt-1 flex items-center justify-between">
              <span>Per traveller</span>
              <span className="font-semibold text-foreground tabular-nums">
                {formatMoney(total / Math.max(1, travelers), currency)}
              </span>
            </p>
          </div>
        </aside>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground">
          {dirty ? "Unsaved changes" : saved ? "Itinerary saved" : "Not saved yet"}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Save className="size-3.5" aria-hidden="true" />
            Save itinerary
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default TripItineraryPlanner;
