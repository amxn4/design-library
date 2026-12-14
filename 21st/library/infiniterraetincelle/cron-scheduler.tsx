"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CalendarClock,
  Check,
  Clock3,
  Play,
  Plus,
  RotateCcw,
  Save,
  Terminal,
  Trash2,
  Undo2,
  Zap,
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

export type ScheduleMode = "minutes" | "hourly" | "daily" | "weekly" | "monthly";

export type Schedule = {
  id: string;
  name: string;
  task: string;
  mode: ScheduleMode;
  interval: number;
  hour: number;
  minute: number;
  weekdays: number[];
  dayOfMonth: number;
  timezone: string;
  enabled: boolean;
  lastRun: string;
};

export type CronSchedulerProps = React.ComponentProps<"div"> & {
  schedules: Schedule[];
  timezones: string[];
  title?: string;
  description?: string;
  onSaveSchedule?: (schedule: Schedule) => void;
};

type Draft = {
  name: string;
  task: string;
  mode: ScheduleMode;
  interval: number;
  hour: number;
  minute: number;
  weekdays: number[];
  dayOfMonth: number;
  timezone: string;
};

type RunLog = { id: string; schedule: string; time: string; status: "success" | "skipped"; duration: string };

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MODES: { id: ScheduleMode; label: string }[] = [
  { id: "minutes", label: "Every N minutes" },
  { id: "hourly", label: "Hourly" },
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
];

function draftFrom(schedule: Schedule): Draft {
  return {
    name: schedule.name,
    task: schedule.task,
    mode: schedule.mode,
    interval: schedule.interval,
    hour: schedule.hour,
    minute: schedule.minute,
    weekdays: [...schedule.weekdays],
    dayOfMonth: schedule.dayOfMonth,
    timezone: schedule.timezone,
  };
}

function cronFor(draft: Draft): string {
  const minute = draft.minute;
  const hour = draft.hour;
  if (draft.mode === "minutes") return `*/${Math.max(1, draft.interval)} * * * *`;
  if (draft.mode === "hourly") return `${minute} * * * *`;
  if (draft.mode === "daily") return `${minute} ${hour} * * *`;
  if (draft.mode === "weekly") return `${minute} ${hour} * * ${draft.weekdays.join(",") || "1"}`;
  return `${minute} ${hour} ${draft.dayOfMonth} * *`;
}

function nextRuns(draft: Draft, count = 4): Date[] {
  const runs: Date[] = [];
  let cursor = new Date();
  cursor.setSeconds(0, 0);

  const nextAfter = (from: Date): Date => {
    const next = new Date(from.getTime());
    if (draft.mode === "minutes") {
      next.setMinutes(next.getMinutes() + Math.max(1, draft.interval));
      return next;
    }
    if (draft.mode === "hourly") {
      next.setMinutes(draft.minute, 0, 0);
      if (next.getTime() <= from.getTime()) next.setHours(next.getHours() + 1, draft.minute, 0, 0);
      return next;
    }
    if (draft.mode === "daily") {
      next.setHours(draft.hour, draft.minute, 0, 0);
      if (next.getTime() <= from.getTime()) next.setDate(next.getDate() + 1);
      return next;
    }
    if (draft.mode === "weekly") {
      const days = draft.weekdays.length > 0 ? draft.weekdays : [1];
      for (let step = 0; step < 8; step += 1) {
        next.setDate(next.getDate() + 1);
        next.setHours(draft.hour, draft.minute, 0, 0);
        if (days.includes(next.getDay()) && next.getTime() > from.getTime()) return next;
      }
      return next;
    }
    next.setDate(1);
    next.setHours(draft.hour, draft.minute, 0, 0);
    next.setMonth(next.getMonth() + 1);
    next.setDate(Math.min(draft.dayOfMonth, 28));
    return next;
  };

  for (let index = 0; index < count; index += 1) {
    cursor = nextAfter(cursor);
    runs.push(new Date(cursor.getTime()));
  }
  return runs;
}

const RUN_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function CronScheduler({
  schedules: initialSchedules,
  timezones,
  title = "Scheduled jobs",
  description = "Build a recurring schedule with a readable expression and a preview of the next runs before it goes live.",
  onSaveSchedule,
  className,
  ...props
}: CronSchedulerProps) {
  const reduce = useHydratedReducedMotion();
  const [schedules, setSchedules] = React.useState<Schedule[]>(initialSchedules);
  const [selectedId, setSelectedId] = React.useState<string | null>(initialSchedules[0]?.id ?? null);
  const [draft, setDraft] = React.useState<Draft | null>(() =>
    initialSchedules[0] ? draftFrom(initialSchedules[0]) : null,
  );
  const [logs, setLogs] = React.useState<RunLog[]>(() =>
    initialSchedules.slice(0, 4).map((schedule) => ({
      id: `log-${schedule.id}`,
      schedule: schedule.name,
      time: schedule.lastRun,
      status: "success",
      duration: "1.2s",
    })),
  );
  const [undo, setUndo] = React.useState<{ schedule: Schedule; index: number } | null>(null);
  const [notice, setNotice] = React.useState("");
  const noticeTimer = React.useRef<number | null>(null);
  const undoTimer = React.useRef<number | null>(null);
  const modeRefs = React.useRef(new Map<ScheduleMode, HTMLButtonElement>());

  React.useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
      if (undoTimer.current) window.clearTimeout(undoTimer.current);
    },
    [],
  );

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3800);
  };

  const selected = schedules.find((schedule) => schedule.id === selectedId) ?? schedules[0] ?? null;
  const base = selected ? draftFrom(selected) : null;
  const dirty = Boolean(draft && base && JSON.stringify(draft) !== JSON.stringify(base));
  const activeCount = schedules.filter((schedule) => schedule.enabled).length;
  const preview = draft ? nextRuns(draft) : [];
  const expression = draft ? cronFor(draft) : "";

  const selectSchedule = (id: string) => {
    const schedule = schedules.find((entry) => entry.id === id);
    setSelectedId(id);
    setDraft(schedule ? draftFrom(schedule) : null);
    announce(`${schedule?.name ?? "Schedule"} selected.`);
  };

  const patchDraft = (patch: Partial<Draft>) => {
    setDraft((current) => (current ? { ...current, ...patch } : current));
  };

  const onModeKey = (event: React.KeyboardEvent, current: ScheduleMode) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const order = MODES.map((mode) => mode.id);
    const index = order.indexOf(current);
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = order.length - 1;
    else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index === order.length - 1 ? 0 : index + 1;
    else next = index === 0 ? order.length - 1 : index - 1;
    const target = order[next];
    if (!target) return;
    patchDraft({ mode: target });
    modeRefs.current.get(target)?.focus();
  };

  const toggleWeekday = (day: number) => {
    setDraft((current) => {
      if (!current) return current;
      const has = current.weekdays.includes(day);
      return { ...current, weekdays: has ? current.weekdays.filter((entry) => entry !== day) : [...current.weekdays, day] };
    });
  };

  const save = () => {
    if (!selected || !draft) return;
    if (!draft.name.trim()) {
      announce("Give the schedule a name.");
      return;
    }
    if (draft.mode === "weekly" && draft.weekdays.length === 0) {
      announce("Pick at least one weekday.");
      return;
    }
    const next: Schedule = {
      ...selected,
      ...draft,
      name: draft.name.trim(),
      task: draft.task.trim(),
    };
    setSchedules((current) => current.map((schedule) => (schedule.id === selected.id ? next : schedule)));
    setDraft(draftFrom(next));
    announce(`${next.name} saved. Next run ${RUN_FORMAT.format(preview[0] ?? new Date())}.`);
    onSaveSchedule?.(next);
  };

  const toggleEnabled = (schedule: Schedule) => {
    const next = { ...schedule, enabled: !schedule.enabled };
    setSchedules((current) => current.map((entry) => (entry.id === schedule.id ? next : entry)));
    announce(`${schedule.name} ${next.enabled ? "resumed" : "paused"}.`);
  };

  const addSchedule = () => {
    const schedule: Schedule = {
      id: `schedule-${Date.now()}`,
      name: "New schedule",
      task: "Describe the job this schedule should run.",
      mode: "daily",
      interval: 15,
      hour: 9,
      minute: 0,
      weekdays: [1, 2, 3, 4, 5],
      dayOfMonth: 1,
      timezone: timezones[0] ?? "UTC",
      enabled: false,
      lastRun: "Never",
    };
    setSchedules((current) => [...current, schedule]);
    setSelectedId(schedule.id);
    setDraft(draftFrom(schedule));
    announce("New schedule added.");
  };

  const deleteSchedule = () => {
    if (!selected) return;
    const index = schedules.findIndex((entry) => entry.id === selected.id);
    setSchedules((current) => current.filter((entry) => entry.id !== selected.id));
    const next = schedules[Math.min(index, schedules.length - 2)];
    setSelectedId(next?.id ?? null);
    setDraft(next ? draftFrom(next) : null);
    setUndo({ schedule: selected, index });
    if (undoTimer.current) window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setUndo(null), 6000);
    announce(`${selected.name} deleted.`);
  };

  const undoDelete = () => {
    if (!undo) return;
    setSchedules((current) => {
      const next = [...current];
      next.splice(Math.min(undo.index, next.length), 0, undo.schedule);
      return next;
    });
    setSelectedId(undo.schedule.id);
    setDraft(draftFrom(undo.schedule));
    setUndo(null);
    announce("Schedule restored.");
  };

  const runNow = () => {
    if (!selected) return;
    if (!selected.enabled) {
      announce("Enable the schedule before running it.");
      return;
    }
    setLogs((current) => [
      { id: `run-${Date.now()}`, schedule: selected.name, time: "Just now", status: "success", duration: "0.8s" },
      ...current,
    ]);
    setSchedules((current) =>
      current.map((entry) => (entry.id === selected.id ? { ...entry, lastRun: "Just now" } : entry)),
    );
    announce(`${selected.name} ran successfully.`);
  };

  const reset = () => {
    setSchedules(initialSchedules);
    setSelectedId(initialSchedules[0]?.id ?? null);
    setDraft(initialSchedules[0] ? draftFrom(initialSchedules[0]) : null);
    setLogs(
      initialSchedules.slice(0, 4).map((schedule) => ({
        id: `log-${schedule.id}`,
        schedule: schedule.name,
        time: schedule.lastRun,
        status: "success",
        duration: "1.2s",
      })),
    );
    setUndo(null);
    announce("Schedules reset.");
  };

  return (
    <div
      data-slot="cron-scheduler"
      data-schedule={selected?.id ?? ""}
      data-mode={draft?.mode ?? ""}
      data-enabled={activeCount}
      data-dirty={dirty ? "true" : "false"}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <CalendarClock className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="rounded-full border border-border bg-background px-2 py-1 text-[10px] text-muted-foreground">
            {activeCount} of {schedules.length} active
          </span>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={addSchedule}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            New schedule
          </button>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-start">
        <section className="min-w-0" aria-label="Schedule list">
          <ul className="space-y-1.5">
            <AnimatePresence initial={false}>
              {schedules.map((schedule) => {
                const active = selected?.id === schedule.id;
                return (
                  <motion.li
                    key={schedule.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                  >
                    <div
                      className={cn(
                        "rounded-xl border p-2.5 transition-colors",
                        active ? "border-primary/40 bg-primary/[0.04]" : "border-border bg-background",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => selectSchedule(schedule.id)}
                          aria-current={active ? "true" : undefined}
                          className="min-w-0 flex-1 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="flex items-center gap-1.5">
                            <span className={cn("size-1.5 rounded-full", schedule.enabled ? "bg-emerald-500" : "bg-muted-foreground/40")} aria-hidden="true" />
                            <span className="truncate text-xs font-semibold">{schedule.name}</span>
                          </span>
                          <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{schedule.task}</span>
                          <span className="mt-1 flex items-center justify-between gap-2 text-[9px]">
                            <code className="rounded bg-muted px-1 py-px font-mono">{cronFor(draftFrom(schedule))}</code>
                            <span className="text-muted-foreground">{schedule.enabled ? "Active" : "Paused"}</span>
                          </span>
                        </button>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={schedule.enabled}
                          aria-label={`${schedule.enabled ? "Pause" : "Resume"} ${schedule.name}`}
                          onClick={() => toggleEnabled(schedule)}
                          className={cn(
                            "mt-0.5 inline-flex h-4 w-7 shrink-0 items-center rounded-full border p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            schedule.enabled ? "justify-end border-primary/40 bg-primary/20" : "justify-start border-border bg-muted",
                          )}
                        >
                          <motion.span
                            layout={reduce ? false : true}
                            className={cn("size-3 rounded-full", schedule.enabled ? "bg-primary" : "bg-muted-foreground/60")}
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          />
                        </button>
                      </div>
                      <p className="mt-1.5 text-[9px] text-muted-foreground">Last run {schedule.lastRun}</p>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {schedules.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center">
              <p className="text-xs font-medium">No schedule yet</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Create one to give a job a rhythm.</p>
            </div>
          ) : null}
        </section>

        <section className="min-w-0 rounded-xl border border-border bg-background" aria-label="Schedule builder">
          {draft && selected ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-3">
                <div className="min-w-0">
                  <h4 className="truncate text-sm font-semibold">{selected.name}</h4>
                  <p className="text-[9px] text-muted-foreground">Builder for the selected job</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={runNow}
                    className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Play className="size-3" aria-hidden="true" />
                    Run now
                  </button>
                  <button
                    type="button"
                    onClick={deleteSchedule}
                    aria-label={`Delete ${selected.name}`}
                    className="grid size-6 place-items-center rounded-md border border-rose-500/30 text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
                  >
                    <Trash2 className="size-3" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-[10px] font-medium">
                    Schedule name
                    <input
                      value={draft.name}
                      onChange={(event) => patchDraft({ name: event.target.value })}
                      className="rounded-md border border-border bg-background px-2 py-1.5 text-[11px] font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[10px] font-medium">
                    Timezone
                    <select
                      value={draft.timezone}
                      onChange={(event) => patchDraft({ timezone: event.target.value })}
                      className="rounded-md border border-border bg-background px-2 py-1.5 text-[11px] font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {timezones.map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="flex flex-col gap-1 text-[10px] font-medium">
                  What should run?
                  <input
                    value={draft.task}
                    onChange={(event) => patchDraft({ task: event.target.value })}
                    className="rounded-md border border-border bg-background px-2 py-1.5 text-[11px] font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>

                <div>
                  <p className="text-[10px] font-medium">Frequency</p>
                  <div role="radiogroup" aria-label="Frequency" className="mt-1 grid grid-cols-2 gap-1 sm:grid-cols-5">
                    {MODES.map((mode) => {
                      const active = draft.mode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          ref={(node) => {
                            if (node) modeRefs.current.set(mode.id, node);
                            else modeRefs.current.delete(mode.id);
                          }}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          tabIndex={active ? 0 : -1}
                          onClick={() => patchDraft({ mode: mode.id })}
                          onKeyDown={(event) => onModeKey(event, mode.id)}
                          className={cn(
                            "rounded-md border px-1.5 py-1 text-[9px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "border-primary/40 bg-primary/10 text-primary"
                              : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        >
                          {mode.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {draft.mode === "minutes" ? (
                  <label className="flex flex-col gap-1 text-[10px] font-medium">
                    Repeat every
                    <span className="inline-flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={1440}
                        value={draft.interval}
                        onChange={(event) => patchDraft({ interval: Math.max(1, Number(event.target.value)) })}
                        className="w-20 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-normal tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <span className="font-normal text-muted-foreground">minutes</span>
                    </span>
                  </label>
                ) : null}

                {draft.mode === "hourly" ? (
                  <label className="flex flex-col gap-1 text-[10px] font-medium">
                    At minute
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={draft.minute}
                      onChange={(event) => patchDraft({ minute: Math.max(0, Math.min(59, Number(event.target.value))) })}
                      className="w-20 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-normal tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                ) : null}

                {draft.mode !== "minutes" && draft.mode !== "hourly" ? (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1 text-[10px] font-medium">
                      Hour
                      <input
                        type="number"
                        min={0}
                        max={23}
                        value={draft.hour}
                        onChange={(event) => patchDraft({ hour: Math.max(0, Math.min(23, Number(event.target.value))) })}
                        className="rounded-md border border-border bg-background px-2 py-1 text-[11px] font-normal tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-[10px] font-medium">
                      Minute
                      <input
                        type="number"
                        min={0}
                        max={59}
                        value={draft.minute}
                        onChange={(event) => patchDraft({ minute: Math.max(0, Math.min(59, Number(event.target.value))) })}
                        className="rounded-md border border-border bg-background px-2 py-1 text-[11px] font-normal tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>
                  </div>
                ) : null}

                {draft.mode === "weekly" ? (
                  <div>
                    <p className="text-[10px] font-medium">Weekdays</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {WEEKDAYS.map((label, day) => {
                        const active = draft.weekdays.includes(day);
                        return (
                          <button
                            key={label}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleWeekday(day)}
                            className={cn(
                              "rounded-md border px-1.5 py-1 text-[9px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              active
                                ? "border-primary/40 bg-primary/10 text-primary"
                                : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                            )}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {draft.mode === "monthly" ? (
                  <label className="flex flex-col gap-1 text-[10px] font-medium">
                    Day of month
                    <input
                      type="number"
                      min={1}
                      max={28}
                      value={draft.dayOfMonth}
                      onChange={(event) => patchDraft({ dayOfMonth: Math.max(1, Math.min(28, Number(event.target.value))) })}
                      className="w-20 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-normal tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                ) : null}

                <div className="rounded-lg border border-border bg-muted/40 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1 text-[10px] font-medium">
                      <Terminal className="size-3 text-muted-foreground" aria-hidden="true" />
                      Expression
                    </p>
                    <code className="rounded bg-background px-1.5 py-0.5 font-mono text-[10px]">{expression}</code>
                  </div>
                  <p className="mt-1 text-[9px] text-muted-foreground">
                    {preview.length > 0 ? `Next run ${RUN_FORMAT.format(preview[0])} · ${draft.timezone}` : "No upcoming run"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-medium">Next runs</p>
                  <ul className="mt-1 grid gap-1 sm:grid-cols-2">
                    {preview.map((date, index) => (
                      <li key={`${date.toISOString()}-${index}`} className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-[10px]">
                        <span className="grid size-4 place-items-center rounded-full bg-muted text-[8px] font-semibold text-muted-foreground">
                          {index + 1}
                        </span>
                        <span className="min-w-0 flex-1 truncate">{RUN_FORMAT.format(date)}</span>
                        {index === 0 ? <Zap className="size-2.5 text-primary" aria-label="Next" /> : null}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={save}
                    disabled={!dirty}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Save className="size-3.5" aria-hidden="true" />
                    Save schedule
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(selected ? draftFrom(selected) : null);
                      announce("Draft discarded.");
                    }}
                    disabled={!dirty}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-56 flex-col items-center justify-center gap-1 p-4 text-center">
              <CalendarClock className="size-5 text-muted-foreground" aria-hidden="true" />
              <p className="text-xs font-medium">No schedule selected</p>
              <p className="text-[10px] text-muted-foreground">Create one to start building a cadence.</p>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-border bg-background" aria-label="Recent runs">
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
          <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <Clock3 className="size-3.5 text-muted-foreground" aria-hidden="true" />
            Recent runs
          </h4>
          <span className="text-[9px] text-muted-foreground">{logs.length} entries</span>
        </div>
        <ul className="max-h-28 divide-y divide-border overflow-y-auto">
          <AnimatePresence initial={false}>
            {logs.slice(0, 6).map((entry) => (
              <motion.li
                key={entry.id}
                initial={reduce ? false : { opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between gap-2 px-3 py-1.5 text-[10px]"
              >
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <Check className="size-2.5 shrink-0 text-emerald-500" aria-hidden="true" />
                  <span className="truncate font-medium">{entry.schedule}</span>
                  <span className="text-muted-foreground">{entry.time}</span>
                </span>
                <span className="shrink-0 text-[9px] text-muted-foreground">{entry.duration}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <AnimatePresence>
        {undo ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs"
          >
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Trash2 className="size-3.5 text-rose-500" aria-hidden="true" />
              {undo.schedule.name} deleted
            </span>
            <button
              type="button"
              onClick={undoDelete}
              className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Undo2 className="size-3.5" aria-hidden="true" />
              Undo
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

export default CronScheduler;
