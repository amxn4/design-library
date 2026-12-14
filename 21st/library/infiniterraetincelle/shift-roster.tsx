"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CalendarDays,
  Check,
  Moon,
  RotateCcw,
  Search,
  Send,
  Sunrise,
  Sunset,
  TriangleAlert,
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

export type RosterStaff = { id: string; name: string; role: string };
export type RosterDay = { id: string; label: string; date: string };
export type ShiftId = "morning" | "evening" | "night" | "off";

export type ShiftDefinition = {
  id: ShiftId;
  label: string;
  hours: string;
};

export type ShiftRosterProps = React.ComponentProps<"div"> & {
  staff: RosterStaff[];
  days: RosterDay[];
  shifts: ShiftDefinition[];
  /** Required headcount per shift for every day. */
  coverage: Record<ShiftId, number>;
  /** Initial assignments keyed as `staffId:dayId`. */
  initialAssignments?: Record<string, ShiftId>;
  title?: string;
  onPublish?: (assignments: Record<string, ShiftId>) => void;
};

const SHIFT_ICON = {
  morning: Sunrise,
  evening: Sunset,
  night: Moon,
  off: Check,
} as const;

const TONE: Record<ShiftId, string> = {
  morning: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25",
  evening: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/25",
  night: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/25",
  off: "bg-muted text-muted-foreground border-border",
};

export function ShiftRoster({
  staff,
  days,
  shifts,
  coverage,
  initialAssignments = {},
  title = "Weekly shift roster",
  onPublish,
  className,
  ...props
}: ShiftRosterProps) {
  const reduce = useHydratedReducedMotion();
  const [assignments, setAssignments] = React.useState<Record<string, ShiftId>>(initialAssignments);
  const [paint, setPaint] = React.useState<ShiftId>("morning");
  const [cell, setCell] = React.useState<{ staffId: string; dayId: string } | null>(null);
  const [query, setQuery] = React.useState("");
  const [published, setPublished] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");
  const cellRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const visibleStaff = staff.filter(
    (person) =>
      person.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      person.role.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const countFor = (dayId: string, shiftId: ShiftId) =>
    staff.filter((person) => assignments[`${person.id}:${dayId}`] === shiftId).length;

  const understaffed = days.flatMap((day) =>
    (Object.keys(coverage) as ShiftId[])
      .filter((shiftId) => shiftId !== "off" && countFor(day.id, shiftId) < coverage[shiftId])
      .map((shiftId) => ({ day, shiftId, have: countFor(day.id, shiftId), need: coverage[shiftId] })),
  );

  const selectedShift = cell ? assignments[`${cell.staffId}:${cell.dayId}`] ?? "off" : "off";
  const selectedPerson = staff.find((person) => person.id === cell?.staffId);
  const selectedDay = days.find((day) => day.id === cell?.dayId);

  const assign = (staffId: string, dayId: string, shiftId: ShiftId) => {
    setAssignments((current) => ({ ...current, [`${staffId}:${dayId}`]: shiftId }));
    const person = staff.find((entry) => entry.id === staffId);
    const day = days.find((entry) => entry.id === dayId);
    const shift = shifts.find((entry) => entry.id === shiftId);
    setAnnouncement(`${person?.name} set to ${shift?.label.toLowerCase()} on ${day?.label}.`);
    if (published) setPublished(false);
  };

  const onCellKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    staffIndex: number,
    dayIndex: number,
  ) => {
    const offsets: Record<string, [number, number]> = {
      ArrowDown: [1, 0],
      ArrowUp: [-1, 0],
      ArrowRight: [0, 1],
      ArrowLeft: [0, -1],
    };
    let nextDay = dayIndex;
    let nextStaff = staffIndex;
    if (event.key === "Home") {
      nextDay = 0;
    } else if (event.key === "End") {
      nextDay = days.length - 1;
    } else {
      const offset = offsets[event.key];
      if (!offset) return;
      nextStaff = Math.max(0, Math.min(visibleStaff.length - 1, staffIndex + offset[0]));
      nextDay = Math.max(0, Math.min(days.length - 1, dayIndex + offset[1]));
    }
    event.preventDefault();
    const key = `${visibleStaff[nextStaff]?.id}:${days[nextDay]?.id}`;
    cellRefs.current.get(key)?.focus();
  };

  const publish = () => {
    if (understaffed.length > 0) {
      setAnnouncement(`${understaffed.length} shifts are still understaffed.`);
      return;
    }
    setPublished(true);
    setAnnouncement("Roster published to the team.");
    onPublish?.(assignments);
  };

  const reset = () => {
    setAssignments(initialAssignments);
    setCell(null);
    setPublished(false);
    setQuery("");
    setAnnouncement("Roster reset to the last saved week.");
  };

  const totalShifts = Object.values(assignments).filter((shift) => shift !== "off").length;

  return (
    <div
      data-slot="shift-roster"
      data-published={published}
      data-understaffed={understaffed.length}
      data-shifts={totalShifts}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <CalendarDays className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              Choose a shift, then click cells to paint the week. Coverage updates live.
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[9px] uppercase tracking-wide text-muted-foreground">Scheduled shifts</p>
          <p className="text-lg font-semibold tabular-nums">{totalShifts}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label="Shift to paint" className="flex flex-wrap gap-1 rounded-lg border bg-muted/30 p-0.5">
          {shifts.map((shift) => {
            const Icon = SHIFT_ICON[shift.id];
            return (
              <label
                key={shift.id}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-colors focus-within:ring-2 focus-within:ring-ring",
                  paint === shift.id ? TONE[shift.id] : "text-muted-foreground hover:text-foreground",
                )}
              >
                <input
                  type="radio"
                  name="roster-paint"
                  className="sr-only"
                  checked={paint === shift.id}
                  onChange={() => {
                    setPaint(shift.id);
                    setAnnouncement(`${shift.label} brush selected.`);
                  }}
                />
                <Icon className="size-3" aria-hidden="true" />
                {shift.label}
                <span className="text-[9px] opacity-70">{shift.hours}</span>
              </label>
            );
          })}
        </div>
        <div className="relative min-w-36 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search staff"
            aria-label="Search staff"
            className="w-full rounded-lg border bg-background py-1.5 pl-8 pr-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_15rem]">
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[34rem] border-collapse text-[11px]">
            <caption className="sr-only">Weekly shift roster</caption>
            <thead>
              <tr className="bg-muted/50">
                <th scope="col" className="px-2 py-2 text-left font-medium text-muted-foreground">Team</th>
                {days.map((day) => (
                  <th key={day.id} scope="col" className="px-1 py-2 text-center font-medium">
                    {day.label}
                    <span className="block text-[9px] font-normal text-muted-foreground">{day.date}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleStaff.map((person, staffIndex) => (
                <tr key={person.id} className="border-t">
                  <th scope="row" className="px-2 py-1.5 text-left font-normal">
                    <span className="flex flex-col">
                      <span className="text-[11px] font-medium">{person.name}</span>
                      <span className="text-[9px] text-muted-foreground">{person.role}</span>
                    </span>
                  </th>
                  {days.map((day, dayIndex) => {
                    const key = `${person.id}:${day.id}`;
                    const shiftId = assignments[key] ?? "off";
                    const shift = shifts.find((entry) => entry.id === shiftId);
                    const Icon = SHIFT_ICON[shiftId];
                    return (
                      <td key={key} className="p-0.5">
                        <button
                          ref={(node) => {
                            if (node) cellRefs.current.set(key, node);
                            else cellRefs.current.delete(key);
                          }}
                          type="button"
                          disabled={published}
                          onClick={() => {
                            assign(person.id, day.id, paint);
                            setCell({ staffId: person.id, dayId: day.id });
                          }}
                          onKeyDown={(event) => onCellKeyDown(event, staffIndex, dayIndex)}
                          aria-label={`${person.name} on ${day.label}: ${shift?.label ?? "Off"}`}
                          aria-pressed={selectedPerson?.id === person.id && selectedDay?.id === day.id}
                          className={cn(
                            "flex w-full items-center justify-center gap-1 rounded-md border px-1 py-1.5 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            TONE[shiftId],
                            published && "cursor-default opacity-80",
                          )}
                        >
                          <Icon className="size-2.5" aria-hidden="true" />
                          <span className="hidden sm:inline">{shift?.label.slice(0, 3)}</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
              {visibleStaff.length === 0 ? (
                <tr>
                  <td colSpan={days.length + 1} className="px-3 py-8 text-center text-muted-foreground">
                    No one matches “{query}”.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <p className="-mt-1 text-[9px] text-muted-foreground lg:hidden">
          Scroll sideways to see every day.
        </p>

        <div className="flex flex-col gap-2">
          <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Coverage</h3>
          <ul className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
            {days.map((day) => {
              const short = understaffed.filter((entry) => entry.day.id === day.id);
              return (
                <li key={day.id} className="rounded-lg border bg-muted/20 px-2.5 py-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium">{day.label}</span>
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-px text-[9px] font-semibold",
                        short.length === 0
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "bg-amber-500/10 text-amber-700 dark:text-amber-300",
                      )}
                    >
                      {short.length === 0 ? "Covered" : `${short.length} gap${short.length > 1 ? "s" : ""}`}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-col gap-0.5 text-[9px] text-muted-foreground">
                    {(Object.keys(coverage) as ShiftId[])
                      .filter((shiftId) => shiftId !== "off")
                      .map((shiftId) => {
                        const have = countFor(day.id, shiftId);
                        const need = coverage[shiftId];
                        return (
                          <span key={shiftId} className="flex items-center justify-between gap-2">
                            <span>{shifts.find((entry) => entry.id === shiftId)?.label}</span>
                            <span className="flex items-center gap-1 tabular-nums">
                              <span className={cn(have < need && "text-amber-600 dark:text-amber-300")}>
                                {have}/{need}
                              </span>
                              <span className="h-1 w-10 overflow-hidden rounded-full bg-muted">
                                <motion.span
                                  className={cn(
                                    "block h-full rounded-full",
                                    have < need ? "bg-amber-500" : "bg-emerald-500",
                                  )}
                                  initial={reduce ? false : { width: 0 }}
                                  animate={{ width: `${Math.min(100, (have / Math.max(1, need)) * 100)}%` }}
                                  transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                                />
                              </span>
                            </span>
                          </span>
                        );
                      })}
                  </div>
                </li>
              );
            })}
          </ul>

          <AnimatePresence initial={false}>
            {cell && selectedPerson && selectedDay ? (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-lg border bg-background p-2.5"
              >
                <p className="text-[10px] font-medium">{selectedPerson.name}</p>
                <p className="text-[9px] text-muted-foreground">
                  {selectedDay.label} {selectedDay.date} · {selectedPerson.role}
                </p>
                <div role="radiogroup" aria-label={`Shift for ${selectedPerson.name} on ${selectedDay.label}`} className="mt-1.5 flex flex-col gap-1">
                  {shifts.map((shift) => (
                    <label
                      key={shift.id}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-2 rounded-md border px-2 py-1 text-[10px] transition-colors",
                        selectedShift === shift.id ? TONE[shift.id] : "bg-background hover:bg-muted",
                      )}
                    >
                      <span className="flex items-center gap-1.5">
                        <input
                          type="radio"
                          name={`shift-${selectedPerson.id}-${selectedDay.id}`}
                          className="sr-only"
                          checked={selectedShift === shift.id}
                          onChange={() => assign(selectedPerson.id, selectedDay.id, shift.id)}
                        />
                        {shift.label}
                      </span>
                      <span className="text-[9px] opacity-70">{shift.hours}</span>
                    </label>
                  ))}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset week
          </button>
          {understaffed.length > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
              <TriangleAlert className="size-3" aria-hidden="true" />
              {understaffed.length} coverage gap{understaffed.length > 1 ? "s" : ""}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
              <Check className="size-3" aria-hidden="true" />
              Fully covered
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={published ? () => setPublished(false) : publish}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {published ? (
            <>
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Edit roster
            </>
          ) : (
            <>
              <Send className="size-3.5" aria-hidden="true" />
              Publish roster
            </>
          )}
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default ShiftRoster;
