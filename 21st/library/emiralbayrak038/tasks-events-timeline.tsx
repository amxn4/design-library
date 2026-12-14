"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Check, MapPin, Plus, Video, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "violet" | "sky" | "amber" | "emerald" | "rose";

export interface AgendaItem {
  id: string;
  type: "meeting" | "task";
  title: string;
  /** Day of the displayed week, 0 = Monday. */
  day: number;
  /** Minutes from midnight. */
  start: number;
  end: number;
  attendees?: string[];
  location?: string;
  online?: boolean;
  done?: boolean;
  tone?: Tone;
}

export interface TasksEventsTimelineProps {
  title?: string;
  items?: AgendaItem[];
  startHour?: number;
  endHour?: number;
  now?: Date;
  className?: string;
}

const HOUR_PX = 60;

const TONES: Record<Tone, { card: string; bar: string; text: string }> = {
  violet: {
    card: "border-violet-100 bg-violet-50/80 dark:border-violet-500/20 dark:bg-violet-500/10",
    bar: "bg-violet-400 dark:bg-violet-400",
    text: "text-violet-900 dark:text-violet-100",
  },
  sky: {
    card: "border-sky-100 bg-sky-50/80 dark:border-sky-500/20 dark:bg-sky-500/10",
    bar: "bg-sky-400 dark:bg-sky-400",
    text: "text-sky-900 dark:text-sky-100",
  },
  amber: {
    card: "border-amber-100 bg-amber-50/80 dark:border-amber-500/20 dark:bg-amber-500/10",
    bar: "bg-amber-400 dark:bg-amber-300",
    text: "text-amber-900 dark:text-amber-100",
  },
  emerald: {
    card: "border-emerald-100 bg-emerald-50/80 dark:border-emerald-500/20 dark:bg-emerald-500/10",
    bar: "bg-emerald-400 dark:bg-emerald-400",
    text: "text-emerald-900 dark:text-emerald-100",
  },
  rose: {
    card: "border-rose-100 bg-rose-50/80 dark:border-rose-500/20 dark:bg-rose-500/10",
    bar: "bg-rose-400 dark:bg-rose-400",
    text: "text-rose-900 dark:text-rose-100",
  },
};

const av = (n: number) => `https://i.pravatar.cc/80?img=${n}`;
const h = (hour: number, min = 0) => hour * 60 + min;

const DEFAULT_ITEMS: AgendaItem[] = [
  // Monday
  { id: "m1", type: "meeting", title: "Weekly planning", day: 0, start: h(9, 30), end: h(10, 30), attendees: [av(47), av(12), av(33)], online: true, location: "Google Meet", tone: "violet" },
  { id: "m2", type: "task", title: "Review Q4 roadmap draft", day: 0, start: h(11), end: h(11, 30), tone: "amber" },
  { id: "m3", type: "meeting", title: "Lunch with Priya", day: 0, start: h(12, 30), end: h(13, 30), attendees: [av(45)], location: "Botanica", tone: "emerald" },
  { id: "m4", type: "task", title: "Send onboarding feedback", day: 0, start: h(15), end: h(15, 30), done: true, tone: "sky" },
  // Tuesday
  { id: "t1", type: "task", title: "Prepare usability script", day: 1, start: h(9), end: h(9, 30), done: true, tone: "amber" },
  { id: "t2", type: "meeting", title: "User interviews", day: 1, start: h(10), end: h(12), attendees: [av(32), av(59)], online: true, location: "Zoom", tone: "sky" },
  { id: "t3", type: "meeting", title: "Design review", day: 1, start: h(14), end: h(15), attendees: [av(44), av(12), av(47), av(33)], location: "Room 4B", tone: "violet" },
  // Wednesday
  { id: "w1", type: "meeting", title: "Standup", day: 2, start: h(9, 15), end: h(9, 45), attendees: [av(12), av(45), av(33)], online: true, location: "Slack huddle", tone: "sky" },
  { id: "w2", type: "task", title: "Ship pricing page copy", day: 2, start: h(11), end: h(11, 30), tone: "rose" },
  { id: "w3", type: "meeting", title: "1:1 with Maya", day: 2, start: h(13), end: h(13, 45), attendees: [av(47)], online: true, location: "Google Meet", tone: "emerald" },
  { id: "w4", type: "task", title: "Update design tokens", day: 2, start: h(16), end: h(16, 30), tone: "amber" },
  // Thursday
  { id: "r1", type: "meeting", title: "Sprint demo", day: 3, start: h(10), end: h(11), attendees: [av(33), av(44), av(59), av(32)], online: true, location: "Zoom", tone: "violet" },
  { id: "r2", type: "task", title: "Write release notes", day: 3, start: h(12), end: h(12, 30), tone: "sky" },
  { id: "r3", type: "meeting", title: "Hiring sync", day: 3, start: h(15), end: h(15, 45), attendees: [av(45), av(12)], location: "Room 2A", tone: "rose" },
  // Friday
  { id: "f1", type: "task", title: "Reply to partner emails", day: 4, start: h(9), end: h(9, 30), done: true, tone: "amber" },
  { id: "f2", type: "meeting", title: "Product strategy", day: 4, start: h(10), end: h(11), attendees: [av(47), av(12), av(44)], online: true, location: "Google Meet", tone: "violet" },
  { id: "f3", type: "task", title: "Finalize onboarding flow", day: 4, start: h(11, 30), end: h(12), tone: "emerald" },
  { id: "f4", type: "meeting", title: "Team lunch", day: 4, start: h(12, 30), end: h(13, 30), attendees: [av(33), av(45), av(59)], location: "Tavola", tone: "amber" },
  { id: "f5", type: "task", title: "Review analytics dashboard", day: 4, start: h(15), end: h(15, 30), tone: "sky" },
  { id: "f6", type: "meeting", title: "Weekly retro", day: 4, start: h(16), end: h(17), attendees: [av(12), av(32)], online: true, location: "Zoom", tone: "rose" },
  // Weekend
  { id: "s1", type: "task", title: "Grocery run", day: 5, start: h(10), end: h(10, 30), tone: "emerald" },
  { id: "s2", type: "meeting", title: "Brunch with Leo", day: 5, start: h(11, 30), end: h(12, 30), attendees: [av(33)], location: "Café Lumen", tone: "amber" },
  { id: "u1", type: "task", title: "Plan next week", day: 6, start: h(17), end: h(17, 30), tone: "violet" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-zinc-500 dark:focus-visible:ring-offset-zinc-900";

function fmt(min: number, withPeriod = true) {
  const hr = Math.floor(min / 60) % 24;
  const m = min % 60;
  const h12 = hr % 12 === 0 ? 12 : hr % 12;
  const time = m ? `${h12}:${String(m).padStart(2, "0")}` : `${h12}`;
  return withPeriod ? `${time} ${hr < 12 ? "AM" : "PM"}` : time;
}

function fmtRange(start: number, end: number) {
  const samePeriod = start < 720 === end < 720;
  return `${fmt(start, !samePeriod)} – ${fmt(end)}`;
}

function layout(items: AgendaItem[]) {
  const sorted = [...items].sort((a, b) => a.start - b.start || b.end - a.end);
  const laneEnds: number[] = [];
  const placed = sorted.map((it) => {
    let lane = laneEnds.findIndex((e) => e <= it.start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(it.end);
    } else {
      laneEnds[lane] = it.end;
    }
    return { it, lane };
  });
  return placed.map((p) => {
    const overlapping = placed.filter((q) => q.it.start < p.it.end && q.it.end > p.it.start);
    const cols = Math.max(...overlapping.map((q) => q.lane)) + 1;
    return { ...p, cols };
  });
}

export function TasksEventsTimeline({
  title = "Tasks & Events",
  items: initialItems = DEFAULT_ITEMS,
  startHour = 8,
  endHour = 19,
  now: nowProp,
  className,
}: TasksEventsTimelineProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [now, setNow] = useState(() => nowProp ?? new Date());
  useEffect(() => {
    if (nowProp) {
      setNow(nowProp);
      return;
    }
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, [nowProp]);

  const todayIndex = (now.getDay() + 6) % 7;
  const weekStart = useMemo(() => {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d;
  }, [now]);
  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        return d;
      }),
    [weekStart],
  );

  const [items, setItems] = useState(initialItems);
  const [selected, setSelected] = useState(todayIndex);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ title: "", type: "meeting" as AgendaItem["type"], start: h(14), duration: 30 });
  const scrollRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const dayItems = useMemo(() => items.filter((i) => i.day === selected), [items, selected]);
  const placed = useMemo(() => layout(dayItems), [dayItems]);
  const meetings = dayItems.filter((i) => i.type === "meeting").length;
  const tasks = dayItems.filter((i) => i.type === "task");
  const tasksDone = tasks.filter((t) => t.done).length;

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const isToday = selected === todayIndex;
  const showNow = isToday && nowMin >= startHour * 60 && nowMin <= endHour * 60;
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);
  const toY = (min: number) => ((min - startHour * 60) / 60) * HOUR_PX;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const first = [...dayItems].sort((a, b) => a.start - b.start)[0];
    const target = showNow ? toY(nowMin) - 70 : first ? toY(first.start) - 16 : 0;
    el.scrollTo({ top: Math.max(target, 0), behavior: "smooth" });
  }, [selected]);

  useEffect(() => {
    if (!adding) return;
    inputRef.current?.focus();
    const close = (e: MouseEvent) => {
      if (!popRef.current?.contains(e.target as Node)) setAdding(false);
    };
    const esc = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setAdding(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [adding]);

  const toggleTask = (id: string) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = draft.title.trim();
    if (!t) return;
    const tones: Tone[] = ["violet", "sky", "amber", "emerald", "rose"];
    const item: AgendaItem = {
      id: `new-${Date.now()}`,
      type: draft.type,
      title: t,
      day: selected,
      start: draft.start,
      end: Math.min(draft.start + draft.duration, endHour * 60),
      tone: tones[items.length % tones.length],
      ...(draft.type === "meeting" ? { attendees: [av(68)], online: true, location: "Google Meet" } : {}),
    };
    setItems((prev) => [...prev, item]);
    setDraft((d) => ({ ...d, title: "" }));
    setAdding(false);
    requestAnimationFrame(() =>
      scrollRef.current?.scrollTo({ top: Math.max(toY(item.start) - 40, 0), behavior: "smooth" }),
    );
  };

  const slotOptions = Array.from({ length: (endHour - startHour) * 2 }, (_, i) => startHour * 60 + i * 30);
  const selectedDate = days[selected];

  return (
    <div
      className={cn(
        "relative w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
            <CalendarDays className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-semibold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h3>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              {selectedDate.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
              {" · "}
              {meetings} event{meetings === 1 ? "" : "s"}, {tasksDone}/{tasks.length} tasks
            </p>
          </div>
        </div>
        <div ref={popRef} className="relative">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setAdding((a) => !a)}
            aria-label={adding ? "Close new item form" : "Add event"}
            aria-expanded={adding}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-xl bg-zinc-900 text-white shadow-[0_6px_16px_-6px_rgba(0,0,0,0.45)] transition-colors hover:bg-zinc-800",
              "dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100",
              focusRing,
            )}
          >
            <motion.span animate={{ rotate: adding ? 45 : 0 }} transition={{ type: "spring", stiffness: 400, damping: 22 }}>
              <Plus className="h-4 w-4" />
            </motion.span>
          </motion.button>

          <AnimatePresence>
            {adding && (
              <motion.form
                onSubmit={submit}
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                style={{ transformOrigin: "top right" }}
                className="absolute right-0 top-full z-30 mt-2 w-64 rounded-2xl border border-zinc-200 bg-white p-3 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.25)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-black/60"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-50">
                    New on {selectedDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                  </p>
                  <button
                    type="button"
                    onClick={() => setAdding(false)}
                    aria-label="Close"
                    className={cn("grid h-6 w-6 place-items-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300", focusRing)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-2 flex rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-800">
                  {(["meeting", "task"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, type: t }))}
                      aria-pressed={draft.type === t}
                      className={cn(
                        "relative flex-1 rounded-md py-1 text-xs font-medium capitalize transition-colors",
                        draft.type === t ? "text-zinc-900 dark:text-zinc-50" : "text-zinc-500 dark:text-zinc-400",
                        focusRing,
                      )}
                    >
                      {draft.type === t && (
                        <motion.span
                          layoutId={`${uid}-type`}
                          className="absolute inset-0 rounded-md bg-white shadow-sm dark:bg-zinc-700"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="relative">{t}</span>
                    </button>
                  ))}
                </div>
                <input
                  ref={inputRef}
                  value={draft.title}
                  onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                  placeholder={draft.type === "meeting" ? "Meeting title" : "What needs doing?"}
                  aria-label="Title"
                  className="mt-2 h-8 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-800"
                />
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <select
                    value={draft.start}
                    onChange={(e) => setDraft((d) => ({ ...d, start: Number(e.target.value) }))}
                    aria-label="Start time"
                    className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-xs text-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:ring-zinc-800"
                  >
                    {slotOptions.map((m) => (
                      <option key={m} value={m}>
                        {fmt(m)}
                      </option>
                    ))}
                  </select>
                  <select
                    value={draft.duration}
                    onChange={(e) => setDraft((d) => ({ ...d, duration: Number(e.target.value) }))}
                    aria-label="Duration"
                    className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-xs text-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:ring-zinc-800"
                  >
                    {[30, 45, 60, 90].map((m) => (
                      <option key={m} value={m}>
                        {m < 60 ? `${m} min` : `${m / 60} h`}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={!draft.title.trim()}
                  className={cn(
                    "mt-3 h-8 w-full rounded-lg bg-zinc-900 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40",
                    "dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100",
                    focusRing,
                  )}
                >
                  Add to schedule
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div role="tablist" aria-label="Day of week" className="mt-4 grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          const active = i === selected;
          const count = items.filter((it) => it.day === i).length;
          return (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
              onClick={() => setSelected(i)}
              className={cn(
                "relative flex flex-col items-center rounded-2xl py-2 transition-colors",
                !active && "hover:bg-zinc-50 dark:hover:bg-zinc-800/60",
                focusRing,
              )}
            >
              {active && (
                <motion.span
                  layoutId={`${uid}-day`}
                  className="absolute inset-0 rounded-2xl bg-zinc-900 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)] dark:bg-white"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span
                className={cn(
                  "relative text-[10px] font-medium uppercase tracking-wide",
                  "text-zinc-400 dark:text-zinc-500",
                )}
              >
                {d.toLocaleDateString("en-US", { weekday: "short" })}
              </span>
              <span
                className={cn(
                  "relative mt-0.5 text-sm font-semibold tabular-nums",
                  active
                    ? "text-white dark:text-zinc-900"
                    : i === todayIndex
                      ? "text-rose-500 dark:text-rose-400"
                      : "text-zinc-800 dark:text-zinc-200",
                )}
              >
                {d.getDate()}
              </span>
              <span className="relative mt-1 flex h-1 gap-0.5">
                {Array.from({ length: Math.min(count, 3) }, (_, k) => (
                  <span
                    key={k}
                    className={cn(
                      "h-1 w-1 rounded-full",
                      active ? "bg-white/60 dark:bg-zinc-900/50" : "bg-zinc-300 dark:bg-zinc-600",
                    )}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div
        ref={scrollRef}
        className="relative mt-3 h-[232px] overflow-y-auto rounded-2xl border border-zinc-200/70 bg-zinc-50/50 [scrollbar-width:thin] dark:border-zinc-800 dark:bg-zinc-800/20"
      >
        <div className="relative" style={{ height: (endHour - startHour) * HOUR_PX + 16 }}>
          {hours.map((hr) => (
            <div key={hr} className="absolute left-0 right-0 flex items-start" style={{ top: toY(hr * 60) + 8 }}>
              <span className="w-12 -translate-y-1/2 pr-2 text-right text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500">
                {fmt(hr * 60)}
              </span>
              <span className="mr-2 h-px flex-1 bg-zinc-200/80 dark:bg-zinc-800" />
            </div>
          ))}

          <AnimatePresence mode="popLayout">
            <motion.div
              key={selected}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22 }}
              className="absolute bottom-0 left-12 right-2 top-2"
            >
              {placed.length === 0 && (
                <div className="absolute inset-x-0 top-16 text-center text-xs text-zinc-400 dark:text-zinc-500">
                  Nothing planned. Enjoy the free time.
                </div>
              )}
              {placed.map(({ it, lane, cols }, idx) => {
                const top = toY(it.start);
                const height = Math.max(toY(it.end) - top - 3, 26);
                const tone = TONES[it.tone ?? "violet"];
                const past = isToday && it.end <= nowMin;
                const compact = height < 44;
                return (
                  <motion.div
                    key={it.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: past && !(it.type === "task" && !it.done) ? 0.6 : 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.04 }}
                    whileHover={{ y: -1 }}
                    className="absolute pr-1"
                    style={{ top, height, left: `${(lane / cols) * 100}%`, width: `${100 / cols}%` }}
                  >
                    {it.type === "meeting" ? (
                      <div
                        className={cn(
                          "relative flex h-full flex-col overflow-hidden rounded-xl border pl-3 pr-2 shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
                          compact ? "justify-center py-1" : "py-1.5",
                          tone.card,
                        )}
                      >
                        <span className={cn("absolute bottom-1.5 left-1 top-1.5 w-[3px] rounded-full", tone.bar)} />
                        <div className="flex min-w-0 items-center justify-between gap-2">
                          <p className={cn("truncate text-[12px] font-semibold leading-4", tone.text)}>{it.title}</p>
                          {compact && (
                            <span className="shrink-0 text-[10px] tabular-nums text-zinc-500 dark:text-zinc-400">
                              {fmtRange(it.start, it.end)}
                            </span>
                          )}
                        </div>
                        {!compact && (
                          <div className="mt-auto flex min-w-0 items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-1 text-[10px] text-zinc-500 dark:text-zinc-400">
                              {it.online ? <Video className="h-3 w-3 shrink-0" /> : <MapPin className="h-3 w-3 shrink-0" />}
                              <span className="truncate tabular-nums">
                                {fmtRange(it.start, it.end)}
                                {it.location ? ` · ${it.location}` : ""}
                              </span>
                            </span>
                            {it.attendees && it.attendees.length > 0 && (
                              <span className="flex shrink-0 -space-x-1.5">
                                {it.attendees.slice(0, 3).map((a, k) => (
                                  <img
                                    key={k}
                                    src={a}
                                    alt=""
                                    className="h-5 w-5 rounded-full object-cover ring-2 ring-white dark:ring-zinc-900"
                                  />
                                ))}
                                {it.attendees.length > 3 && (
                                  <span className="grid h-5 w-5 place-items-center rounded-full bg-zinc-200 text-[9px] font-medium text-zinc-600 ring-2 ring-white dark:bg-zinc-700 dark:text-zinc-200 dark:ring-zinc-900">
                                    +{it.attendees.length - 3}
                                  </span>
                                )}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleTask(it.id)}
                        aria-pressed={!!it.done}
                        aria-label={`${it.done ? "Mark as not done" : "Mark as done"}: ${it.title}`}
                        className={cn(
                          "flex h-full w-full items-center gap-2 rounded-xl border border-zinc-200 bg-white px-2 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:border-zinc-300",
                          "dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600",
                          focusRing,
                        )}
                      >
                        <span
                          className={cn(
                            "grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border transition-colors",
                            it.done
                              ? "border-emerald-500 bg-emerald-500 dark:border-emerald-400 dark:bg-emerald-400"
                              : "border-zinc-300 dark:border-zinc-600",
                          )}
                        >
                          <AnimatePresence>
                            {it.done && (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                transition={{ type: "spring", stiffness: 500, damping: 25 }}
                              >
                                <Check className="h-2.5 w-2.5 text-white dark:text-zinc-900" strokeWidth={3.5} />
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </span>
                        <span
                          className={cn(
                            "min-w-0 flex-1 truncate text-[12px] font-medium transition-colors",
                            it.done
                              ? "text-zinc-400 line-through decoration-zinc-300 dark:text-zinc-500 dark:decoration-zinc-600"
                              : "text-zinc-800 dark:text-zinc-100",
                          )}
                        >
                          {it.title}
                        </span>
                        <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", tone.bar)} />
                        <span className="shrink-0 text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500">{fmt(it.start)}</span>
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {showNow && (
            <div className="pointer-events-none absolute left-0 right-0 z-10 flex items-center" style={{ top: toY(nowMin) + 8 }}>
              <span className="ml-1 -translate-y-px rounded-md bg-rose-500 px-1 py-px text-[9px] font-semibold tabular-nums text-white">
                {fmt(nowMin, false)}
              </span>
              <span className="relative h-px flex-1 bg-rose-500/80">
                <span className="absolute -left-1 -top-[3px] h-[7px] w-[7px] rounded-full bg-rose-500" />
                <motion.span
                  className="absolute -left-1 -top-[3px] h-[7px] w-[7px] rounded-full bg-rose-500"
                  animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                />
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TasksEventsTimeline;
