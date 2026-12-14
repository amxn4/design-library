"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Ban,
  Check,
  ClipboardCheck,
  Clock3,
  Filter,
  GraduationCap,
  RotateCcw,
  Save,
  Undo2,
  UserCheck,
  Users,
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

export type AttendanceStatus = "present" | "late" | "absent" | "excused";

export type AttendanceStudent = {
  id: string;
  name: string;
  group?: string;
};

export type AttendanceDay = {
  id: string;
  label: string;
  date: string;
};

export type StudentAttendance = {
  status: AttendanceStatus;
  note?: string;
};

export type AttendanceMap = Record<string, Record<string, StudentAttendance>>;

export type AttendanceBoardProps = React.ComponentProps<"div"> & {
  students: AttendanceStudent[];
  days: AttendanceDay[];
  initialAttendance: AttendanceMap;
  classLabel?: string;
  teacher?: string;
  title?: string;
  description?: string;
  onSave?: (payload: { dayId: string; attendance: AttendanceMap }) => void;
};

const STATUS_META: Record<
  AttendanceStatus,
  { label: string; short: string; dot: string; chip: string; ring: string }
> = {
  present: {
    label: "Present",
    short: "P",
    dot: "bg-emerald-500",
    chip: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    ring: "ring-emerald-500/40",
  },
  late: {
    label: "Late",
    short: "L",
    dot: "bg-amber-500",
    chip: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    ring: "ring-amber-500/40",
  },
  absent: {
    label: "Absent",
    short: "A",
    dot: "bg-rose-500",
    chip: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    ring: "ring-rose-500/40",
  },
  excused: {
    label: "Excused",
    short: "E",
    dot: "bg-sky-500",
    chip: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    ring: "ring-sky-500/40",
  },
};

const ORDER: AttendanceStatus[] = ["present", "late", "absent", "excused"];

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AttendanceBoard({
  students,
  days,
  initialAttendance,
  classLabel = "Grade 7 · Section B",
  teacher = "Ms. R. Alvarez",
  title = "Daily attendance",
  description = "Mark the register, add a note where it matters, and keep the week consistent.",
  onSave,
  className,
  ...props
}: AttendanceBoardProps) {
  const reduce = useHydratedReducedMotion();
  const initialDay = days[0]?.id ?? "";
  const [activeDay, setActiveDay] = React.useState(initialDay);
  const [attendance, setAttendance] = React.useState<AttendanceMap>(() => initialAttendance);
  const [filter, setFilter] = React.useState<"all" | "attention" | "unmarked">("all");
  const [saved, setSaved] = React.useState(() => JSON.stringify(initialAttendance));
  const [lastChange, setLastChange] = React.useState<{
    dayId: string;
    studentId: string;
    previous?: StudentAttendance;
  } | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const tabRef = React.useRef<Array<HTMLButtonElement | null>>([]);

  const record = attendance[activeDay] ?? {};

  const entryOf = (studentId: string): StudentAttendance | undefined => record[studentId];

  const counts = React.useMemo(() => {
    const base: Record<AttendanceStatus | "unmarked", number> = {
      present: 0,
      late: 0,
      absent: 0,
      excused: 0,
      unmarked: 0,
    };
    for (const student of students) {
      const entry = record[student.id];
      if (!entry) base.unmarked += 1;
      else base[entry.status] += 1;
    }
    return base;
  }, [students, record]);

  const total = students.length;
  const attended = counts.present + counts.late;
  const rate = total > 0 ? Math.round((attended / total) * 100) : 0;
  const attention = counts.late + counts.absent + counts.excused;

  const visible = React.useMemo(() => {
    if (filter === "attention")
      return students.filter((student) => {
        const entry = record[student.id];
        return entry && entry.status !== "present";
      });
    if (filter === "unmarked") return students.filter((student) => !record[student.id]);
    return students;
  }, [students, filter, record]);

  const dirty = saved !== JSON.stringify(attendance);

  const dayBadge = (dayId: string) => {
    const dayRecord = attendance[dayId] ?? {};
    let flagged = 0;
    for (const student of students) {
      const entry = dayRecord[student.id];
      if (entry && entry.status !== "present") flagged += 1;
    }
    return flagged;
  };

  const applyStatus = (studentId: string, status: AttendanceStatus) => {
    const previous = attendance[activeDay]?.[studentId];
    setLastChange({ dayId: activeDay, studentId, previous });
    setAttendance((current) => {
      const day = { ...(current[activeDay] ?? {}) };
      day[studentId] = { status, note: day[studentId]?.note ?? "" };
      return { ...current, [activeDay]: day };
    });
    setAnnouncement(`${students.find((student) => student.id === studentId)?.name ?? "Student"} marked ${status}.`);
  };

  const setNote = (studentId: string, note: string) => {
    setAttendance((current) => {
      const day = { ...(current[activeDay] ?? {}) };
      const existing = day[studentId];
      day[studentId] = { status: existing?.status ?? "present", note };
      return { ...current, [activeDay]: day };
    });
  };

  const markAllPresent = () => {
    setLastChange(null);
    setAttendance((current) => {
      const day: Record<string, StudentAttendance> = { ...(current[activeDay] ?? {}) };
      for (const student of students) {
        day[student.id] = { status: "present", note: day[student.id]?.note ?? "" };
      }
      return { ...current, [activeDay]: day };
    });
    setAnnouncement(`All ${students.length} students marked present.`);
  };

  const clearDay = () => {
    setLastChange(null);
    setAttendance((current) => ({ ...current, [activeDay]: {} }));
    setAnnouncement("Register cleared for this day.");
  };

  const undo = () => {
    if (!lastChange || lastChange.dayId !== activeDay) return;
    const target = lastChange;
    setAttendance((current) => {
      const day = { ...(current[activeDay] ?? {}) };
      if (target.previous) day[target.studentId] = target.previous;
      else delete day[target.studentId];
      return { ...current, [activeDay]: day };
    });
    setLastChange(null);
    setAnnouncement("Last attendance change undone.");
  };

  const save = () => {
    setSaved(JSON.stringify(attendance));
    setAnnouncement(
      `Register saved. ${attended} of ${total} students attended, ${attention} need attention.`,
    );
    onSave?.({ dayId: activeDay, attendance });
  };

  const reset = () => {
    setAttendance(initialAttendance);
    setSaved(JSON.stringify(initialAttendance));
    setActiveDay(initialDay);
    setFilter("all");
    setLastChange(null);
    setAnnouncement("Attendance board reset to the start of the week.");
  };

  const moveTab = (index: number, direction: number | "first" | "last") => {
    if (days.length === 0) return;
    let next = index;
    if (direction === "first") next = 0;
    else if (direction === "last") next = days.length - 1;
    else next = (index + direction + days.length) % days.length;
    const id = days[next]?.id;
    if (id) {
      setActiveDay(id);
      tabRef.current[next]?.focus();
    }
  };

  const activeDayMeta = days.find((day) => day.id === activeDay);

  const FILTERS: Array<{ id: "all" | "attention" | "unmarked"; label: string; count: number }> = [
    { id: "all", label: "All", count: total },
    { id: "attention", label: "Attention", count: attention + counts.unmarked },
    { id: "unmarked", label: "Unmarked", count: counts.unmarked },
  ];

  return (
    <div
      data-slot="attendance-board"
      data-day={activeDay}
      data-present={counts.present}
      data-late={counts.late}
      data-absent={counts.absent}
      data-excused={counts.excused}
      data-unmarked={counts.unmarked}
      data-filter={filter}
      data-dirty={dirty ? "true" : "false"}
      data-students={visible.length}
      data-rate={rate}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-5",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <GraduationCap className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
          <p className="text-[11px] text-muted-foreground">
            {classLabel} · {teacher} · {total} students
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative grid size-[64px] place-items-center">
            <svg viewBox="0 0 64 64" className="size-[64px] -rotate-90" aria-hidden="true">
              <circle cx="32" cy="32" r="26" fill="none" strokeWidth="6" className="stroke-muted" />
              <motion.circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                strokeWidth="6"
                strokeLinecap="round"
                className="stroke-emerald-500"
                initial={false}
                animate={{
                  strokeDasharray: `${(rate / 100) * (2 * Math.PI * 26)} ${2 * Math.PI * 26}`,
                }}
                transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
              />
            </svg>
            <span className="absolute text-sm font-semibold tabular-nums">{rate}%</span>
          </div>
          <div className="flex flex-col gap-0.5 text-[11px]">
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              {counts.present} present
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-amber-500" aria-hidden="true" />
              {counts.late} late
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-rose-500" aria-hidden="true" />
              {counts.absent} absent
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-sky-500" aria-hidden="true" />
              {counts.excused} excused
            </span>
          </div>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="School days"
        className="flex gap-1 overflow-x-auto rounded-lg border bg-muted/30 p-1"
      >
        {days.map((day, index) => {
          const selected = day.id === activeDay;
          const flagged = dayBadge(day.id);
          return (
            <button
              key={day.id}
              ref={(node) => {
                tabRef.current[index] = node;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveDay(day.id)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  moveTab(index, 1);
                } else if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  moveTab(index, -1);
                } else if (event.key === "Home") {
                  event.preventDefault();
                  moveTab(index, "first");
                } else if (event.key === "End") {
                  event.preventDefault();
                  moveTab(index, "last");
                }
              }}
              className={cn(
                "relative flex min-w-[3.4rem] flex-1 flex-col items-center gap-0.5 rounded-md px-1.5 py-1.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected ? "bg-background shadow-sm" : "hover:bg-background/60",
              )}
            >
              <span className="text-[11px] font-medium">{day.label}</span>
              <span className="text-[10px] text-muted-foreground">{day.date}</span>
              {flagged > 0 ? (
                <span
                  className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-amber-500"
                  aria-label={`${flagged} flagged`}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="radiogroup" aria-label="Filter students" className="flex gap-1">
          {FILTERS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={filter === option.id}
              onClick={() => setFilter(option.id)}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                  event.preventDefault();
                  const order = ["all", "attention", "unmarked"] as const;
                  const at = order.indexOf(filter);
                  setFilter(order[(at + (event.key === "ArrowRight" ? 1 : -1) + order.length) % order.length]);
                }
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                filter === option.id ? "bg-foreground text-background" : "bg-background hover:bg-muted",
              )}
            >
              {option.id === "attention" ? <Filter className="size-3" aria-hidden="true" /> : null}
              {option.label}
              <span className="tabular-nums opacity-70">{option.count}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={markAllPresent}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <UserCheck className="size-3.5" aria-hidden="true" />
            Mark all present
          </button>
          <button
            type="button"
            onClick={undo}
            disabled={!lastChange || lastChange.dayId !== activeDay}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Undo2 className="size-3.5" aria-hidden="true" />
            Undo
          </button>
          <button
            type="button"
            onClick={clearDay}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Ban className="size-3.5" aria-hidden="true" />
            Clear day
          </button>
        </div>
      </div>

      <section aria-label={`Register for ${activeDayMeta?.label ?? "the selected day"}`} className="min-w-0">
        <ul className="flex max-h-[30rem] flex-col gap-1.5 overflow-y-auto pr-0.5">
          <AnimatePresence initial={false}>
            {visible.length === 0 ? (
              <motion.li
                key="empty"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-xl border border-dashed px-3 py-8 text-center text-xs text-muted-foreground"
              >
                {filter === "unmarked"
                  ? "Everyone has been marked for this day."
                  : "No students match this filter."}
              </motion.li>
            ) : (
              visible.map((student) => {
                const entry = entryOf(student.id);
                const status = entry?.status;
                const showNote = status === "absent" || status === "excused";
                return (
                  <motion.li
                    key={student.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                    className={cn(
                      "flex flex-col gap-1.5 rounded-xl border bg-background px-3 py-2",
                      status && status !== "present" && "border-l-2",
                      status === "late" && "border-l-amber-500",
                      status === "absent" && "border-l-rose-500",
                      status === "excused" && "border-l-sky-500",
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "grid size-7 place-items-center rounded-full text-[10px] font-semibold",
                          status
                            ? cn("text-white", STATUS_META[status].dot)
                            : "bg-muted text-muted-foreground",
                        )}
                        aria-hidden="true"
                      >
                        {initials(student.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{student.name}</span>
                        <span className="block text-[10px] text-muted-foreground">
                          {student.group ?? "General"}{entry?.note ? ` · ${entry.note}` : ""}
                        </span>
                      </span>
                      <div
                        role="radiogroup"
                        aria-label={`Status for ${student.name}`}
                        className="flex overflow-hidden rounded-md border"
                      >
                        {ORDER.map((option) => {
                          const meta = STATUS_META[option];
                          const checked = status === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              role="radio"
                              aria-checked={checked}
                              aria-label={`${meta.label} for ${student.name}`}
                              onClick={() => applyStatus(student.id, option)}
                              onKeyDown={(event) => {
                                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                                  event.preventDefault();
                                  const at = ORDER.indexOf(option);
                                  const next =
                                    ORDER[(at + (event.key === "ArrowRight" ? 1 : -1) + ORDER.length) % ORDER.length];
                                  applyStatus(student.id, next);
                                }
                              }}
                              className={cn(
                                "grid size-7 place-items-center border-r text-[11px] font-semibold transition-colors last:border-r-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                                checked
                                  ? cn("text-white", meta.dot)
                                  : "bg-background text-muted-foreground hover:bg-muted",
                              )}
                            >
                              {meta.short}
                            </button>
                          );
                        })}
                      </div>
                      {status ? (
                        <span
                          className={cn(
                            "hidden rounded-full border px-1.5 py-0.5 text-[10px] font-medium sm:inline-flex",
                            STATUS_META[status].chip,
                          )}
                        >
                          {STATUS_META[status].label}
                        </span>
                      ) : (
                        <span className="hidden text-[10px] text-muted-foreground sm:inline">Unmarked</span>
                      )}
                    </div>
                    <AnimatePresence initial={false}>
                      {showNote ? (
                        <motion.div
                          initial={reduce ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <input
                            type="text"
                            value={entry?.note ?? ""}
                            aria-label={`Note for ${student.name}`}
                            placeholder={`Why is ${student.name.split(" ")[0]} ${status}?`}
                            onChange={(event) => setNote(student.id, event.target.value)}
                            className="w-full rounded-md border bg-background px-2 py-1 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </motion.li>
                );
              })
            )}
          </AnimatePresence>
        </ul>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Users className="size-3" aria-hidden="true" />
            {attended}/{total} attended
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="size-3" aria-hidden="true" />
            {counts.unmarked} unmarked
          </span>
          <span aria-hidden="true">·</span>
          <span className={cn(dirty && "text-amber-600 dark:text-amber-400")}>
            {dirty ? "Unsaved changes" : "Register in sync"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset week
          </button>
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Save className="size-3.5" aria-hidden="true" />
            Save register
          </button>
        </div>
      </footer>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default AttendanceBoard;
