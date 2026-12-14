"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Bell,
  CalendarDays,
  Check,
  Clock,
  Info,
  Pill,
  Plus,
  RotateCcw,
  X,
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

export type Medication = {
  id: string;
  name: string;
  dose: string;
  times: string[];
  instructions: string;
  refillLeft: number;
  color: string;
};

export type MedicationScheduleProps = React.ComponentProps<"div"> & {
  dayLabel: string;
  now: string;
  medications: Medication[];
  initialTaken?: Record<string, boolean>;
  title?: string;
  onRefill?: (medicationId: string) => void;
};

export function MedicationSchedule({
  dayLabel,
  now,
  medications,
  initialTaken = {},
  title = "Medication schedule",
  onRefill,
  className,
  ...props
}: MedicationScheduleProps) {
  const reduce = useHydratedReducedMotion();
  const [meds, setMeds] = React.useState<Medication[]>(medications);
  const [taken, setTaken] = React.useState<Record<string, boolean>>(initialTaken);
  const [filter, setFilter] = React.useState<"all" | "pending" | "taken">("all");
  const [selectedId, setSelectedId] = React.useState<string | null>(medications[0]?.id ?? null);
  const [refillRequested, setRefillRequested] = React.useState<Set<string>>(new Set());
  const [adding, setAdding] = React.useState(false);
  const [draft, setDraft] = React.useState({ name: "", dose: "", time: "08:00" });
  const [undoSnapshot, setUndoSnapshot] = React.useState<Record<string, boolean> | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const keyFor = (medId: string, time: string) => `${medId}-${time}`;
  const allDoses = meds.flatMap((med) => med.times.map((time) => ({ med, time, key: keyFor(med.id, time) })));
  const totalDoses = allDoses.length;
  const takenCount = allDoses.filter((dose) => taken[dose.key]).length;
  const adherence = totalDoses === 0 ? 100 : Math.round((takenCount / totalDoses) * 100);

  const times = React.useMemo(
    () => [...new Set(allDoses.map((dose) => dose.time))].sort(),
    [allDoses],
  );
  const filteredTimes =
    filter === "all"
      ? times
      : times.filter((time) => {
          const doses = allDoses.filter((dose) => dose.time === time);
          return doses.some((dose) => (filter === "taken" ? taken[dose.key] : !taken[dose.key]));
        });

  const nextDose = allDoses
    .filter((dose) => !taken[dose.key] && dose.time >= now)
    .sort((a, b) => a.time.localeCompare(b.time))[0];

  const refillAlerts = meds.filter((med) => med.refillLeft <= 3);
  const selected = meds.find((med) => med.id === selectedId) ?? null;

  const toMinutes = (value: string) => {
    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
  };
  const dayStart = 6 * 60;
  const dayEnd = 22 * 60;
  const positionFor = (value: string) =>
    Math.max(0, Math.min(100, ((toMinutes(value) - dayStart) / (dayEnd - dayStart)) * 100));
  const nowPosition = positionFor(now);

  const toggle = (med: Medication, time: string) => {
    const key = keyFor(med.id, time);
    setTaken((current) => ({ ...current, [key]: !current[key] }));
    setUndoSnapshot(null);
    setAnnouncement(`${med.name} at ${time} marked ${taken[key] ? "not taken" : "taken"}.`);
  };

  const markAll = () => {
    setUndoSnapshot(taken);
    const next: Record<string, boolean> = { ...taken };
    allDoses.forEach((dose) => {
      next[dose.key] = true;
    });
    setTaken(next);
    setAnnouncement("All doses marked taken for today. Undo is available.");
  };

  const undoMarkAll = () => {
    if (!undoSnapshot) return;
    setTaken(undoSnapshot);
    setUndoSnapshot(null);
    setAnnouncement("Mark-all undone.");
  };

  const requestRefill = (med: Medication) => {
    setRefillRequested((current) => new Set(current).add(med.id));
    setMeds((current) =>
      current.map((entry) =>
        entry.id === med.id ? { ...entry, refillLeft: entry.refillLeft + 30 } : entry,
      ),
    );
    setUndoSnapshot(null);
    setAnnouncement(`Refill approved for ${med.name}; 30 doses added.`);
    onRefill?.(med.id);
  };

  const addMedication = () => {
    if (!draft.name.trim()) {
      setAnnouncement("Give the medication a name first.");
      return;
    }
    const med: Medication = {
      id: `med-${Date.now()}`,
      name: draft.name.trim(),
      dose: draft.dose.trim() || "1 dose",
      times: [draft.time],
      instructions: "Added from the schedule panel.",
      refillLeft: 30,
      color: "#14b8a6",
    };
    setMeds((current) => [...current, med]);
    setSelectedId(med.id);
    setDraft({ name: "", dose: "", time: "08:00" });
    setAdding(false);
    setAnnouncement(`${med.name} added to the schedule.`);
  };

  const reset = () => {
    setMeds(medications);
    setTaken(initialTaken);
    setFilter("all");
    setSelectedId(medications[0]?.id ?? null);
    setRefillRequested(new Set());
    setAdding(false);
    setDraft({ name: "", dose: "", time: "08:00" });
    setUndoSnapshot(null);
    setAnnouncement("Schedule reset.");
  };

  const ringCircumference = 2 * Math.PI * 28;
  const ringOffset = ringCircumference * (1 - adherence / 100);

  return (
    <div
      data-slot="medication-schedule"
      data-adherence={adherence}
      data-taken={takenCount}
      data-doses={totalDoses}
      data-pending={totalDoses - takenCount}
      data-next={nextDose ? `${nextDose.med.name} ${nextDose.time}` : ""}
      data-refills={refillAlerts.length}
      className={cn(
        "flex w-full max-w-3xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Pill className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {dayLabel} · {takenCount} of {totalDoses} doses taken
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={markAll}
            className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Check className="size-3" aria-hidden="true" />
            Mark all taken
          </button>
          {undoSnapshot ? (
            <button
              type="button"
              onClick={undoMarkAll}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/[0.06] px-2 py-1 text-[10px] font-medium text-amber-800 transition-colors hover:bg-amber-500/10 dark:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Undo
            </button>
          ) : null}
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1 rounded-lg border bg-muted/20 px-2 py-1.5">
        <div className="flex items-center justify-between gap-2 text-[8px] text-muted-foreground">
          <span className="font-semibold uppercase tracking-wide">Day timeline</span>
          <span className="tabular-nums">now {now}</span>
        </div>
        <div className="relative h-5">
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-muted" aria-hidden="true" />
          {times.map((time) => {
            const doses = allDoses.filter((dose) => dose.time === time);
            const allTaken = doses.every((dose) => taken[dose.key]);
            return (
              <motion.span
                key={time}
                className={cn(
                  "absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border",
                  allTaken
                    ? "border-emerald-500 bg-emerald-500"
                    : "border-background bg-primary/70",
                )}
                style={{ left: `${positionFor(time)}%` }}
                initial={reduce ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 26 }}
                title={`${time} · ${doses.filter((dose) => taken[dose.key]).length}/${doses.length} taken`}
              />
            );
          })}
          <span
            className="absolute top-0 bottom-0 w-px bg-primary"
            style={{ left: `${nowPosition}%` }}
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <div role="radiogroup" aria-label="Dose filter" className="flex rounded-lg border bg-muted/30 p-0.5 text-[10px] font-medium">
              {(
                [
                  ["all", "All doses"],
                  ["pending", "Pending"],
                  ["taken", "Taken"],
                ] as const
              ).map(([id, label]) => (
                <label
                  key={id}
                  className={cn(
                    "cursor-pointer rounded-md px-2 py-1 transition-colors",
                    filter === id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
                  )}
                >
                  <input
                    type="radio"
                    name="med-filter"
                    className="sr-only"
                    checked={filter === id}
                    onChange={() => setFilter(id)}
                  />
                  {label}
                </label>
              ))}
            </div>
            {nextDose ? (
              <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2 py-0.5 text-[9px] font-medium text-sky-700 dark:text-sky-300">
                <Clock className="size-3" aria-hidden="true" />
                Next {nextDose.med.name} at {nextDose.time}
              </span>
            ) : (
              <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-medium text-emerald-700 dark:text-emerald-300">
                <Check className="size-3" aria-hidden="true" />
                Nothing left today
              </span>
            )}
          </div>

          <div className="flex max-h-[23rem] flex-col gap-2 overflow-y-auto pr-0.5">
            {filteredTimes.map((time) => {
              const doses = allDoses.filter((dose) => dose.time === time && (filter === "all" || (filter === "taken" ? taken[dose.key] : !taken[dose.key])));
              return (
                <div key={time} className="flex flex-col gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[9px] font-semibold tabular-nums text-muted-foreground">
                      {time}
                    </span>
                    <span className="h-px flex-1 bg-border" aria-hidden="true" />
                  </div>
                  <ul className="flex flex-col gap-1">
                    {doses.map(({ med, key }) => {
                      const isTaken = Boolean(taken[key]);
                      return (
                        <li key={key}>
                          <label
                            className={cn(
                              "flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1.5 transition-colors",
                              isTaken ? "border-emerald-500/25 bg-emerald-500/[0.04]" : "bg-background hover:bg-muted/40",
                              selectedId === med.id && "ring-1 ring-inset ring-primary/30",
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={isTaken}
                              onChange={() => toggle(med, time)}
                              aria-label={`Mark ${med.name} ${med.dose} at ${time} as ${isTaken ? "not taken" : "taken"}`}
                              className="sr-only"
                            />
                            <span
                              className={cn(
                                "grid size-5 shrink-0 place-items-center rounded-full border",
                                isTaken
                                  ? "border-emerald-500 bg-emerald-500 text-white"
                                  : "border-muted-foreground/40 bg-background",
                              )}
                              aria-hidden="true"
                            >
                              {isTaken ? (
                                <motion.span
                                  initial={reduce ? false : { scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 24 }}
                                >
                                  <Check className="size-3" strokeWidth={3} />
                                </motion.span>
                              ) : null}
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span className="flex items-center gap-1.5">
                                <span className={cn("truncate text-[11px] font-medium", isTaken && "text-muted-foreground line-through")}>
                                  {med.name}
                                </span>
                                <span className="shrink-0 text-[9px] text-muted-foreground">{med.dose}</span>
                              </span>
                              <span className="truncate text-[9px] text-muted-foreground">{med.instructions}</span>
                            </span>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.preventDefault();
                                setSelectedId(med.id);
                              }}
                              aria-label={`Show details for ${med.name}`}
                              className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Info className="size-3" aria-hidden="true" />
                            </button>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
            {filteredTimes.length === 0 ? (
              <p className="rounded-lg border border-dashed px-3 py-8 text-center text-[10px] text-muted-foreground">
                No doses match this filter.
              </p>
            ) : null}
          </div>
        </div>

        <aside className="flex flex-col gap-2">
          <div className="flex flex-col items-center gap-1 rounded-xl border bg-muted/20 px-2 py-2.5">
            <div className="relative grid size-20 place-items-center">
              <svg viewBox="0 0 70 70" className="size-20 -rotate-90" aria-hidden="true">
                <circle cx="35" cy="35" r="28" fill="none" strokeWidth="5" className="stroke-muted" />
                <motion.circle
                  cx="35"
                  cy="35"
                  r="28"
                  fill="none"
                  strokeWidth="5"
                  strokeLinecap="round"
                  className={adherence === 100 ? "stroke-emerald-500" : "stroke-primary"}
                  strokeDasharray={ringCircumference}
                  initial={reduce ? false : { strokeDashoffset: ringCircumference }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 20 }}
                />
              </svg>
              <span className="absolute text-sm font-semibold tabular-nums">{adherence}%</span>
            </div>
            <p className="text-[9px] font-medium text-muted-foreground">Daily adherence</p>
            <p className="text-[8px] text-muted-foreground">
              {takenCount}/{totalDoses} doses
            </p>
          </div>

          {selected ? (
            <div className="rounded-xl border bg-background p-2.5">
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: selected.color }} aria-hidden="true" />
                <p className="truncate text-[10px] font-semibold">{selected.name}</p>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close medication details"
                  className="ml-auto rounded p-0.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-2.5" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-0.5 text-[9px] leading-4 text-muted-foreground">{selected.instructions}</p>
              <p className="mt-1 text-[9px] text-muted-foreground">
                Times: {selected.times.join(", ")}
              </p>
              <div className="mt-1 flex items-center justify-between gap-1 rounded bg-muted/40 px-1.5 py-1">
                <span className="text-[8px] text-muted-foreground">Refills left</span>
                <span className={cn("text-[9px] font-semibold", selected.refillLeft <= 3 ? "text-amber-600 dark:text-amber-300" : "")}>
                  {selected.refillLeft}
                </span>
              </div>
              {selected.refillLeft <= 3 ? (
                <button
                  type="button"
                  disabled={refillRequested.has(selected.id)}
                  onClick={() => requestRefill(selected)}
                  className="mt-1 inline-flex w-full items-center justify-center gap-1 rounded bg-primary px-1.5 py-0.5 text-[8px] font-semibold text-primary-foreground disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Bell className="size-2.5" aria-hidden="true" />
                  {refillRequested.has(selected.id) ? "Refill requested" : "Request refill"}
                </button>
              ) : null}
            </div>
          ) : null}

          {refillAlerts.length > 0 ? (
            <div className="rounded-lg border border-amber-500/25 bg-amber-500/[0.05] px-2 py-1.5">
              <p className="flex items-center gap-1 text-[9px] font-semibold text-amber-800 dark:text-amber-200">
                <AlertTriangle className="size-2.5" aria-hidden="true" />
                Low refills
              </p>
              {refillAlerts.map((med) => (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => setSelectedId(med.id)}
                  className="mt-0.5 flex w-full items-center justify-between gap-1 rounded px-1 py-0.5 text-left text-[8px] transition-colors hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="truncate">{med.name}</span>
                  <span className="font-semibold">{med.refillLeft} left</span>
                </button>
              ))}
            </div>
          ) : null}

          {adding ? (
            <div className="flex flex-col gap-1 rounded-lg border bg-background p-2">
              <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">Add medication</p>
              <input
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="Name"
                aria-label="Medication name"
                className="rounded border bg-card px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <input
                value={draft.dose}
                onChange={(event) => setDraft({ ...draft, dose: event.target.value })}
                placeholder="Dose"
                aria-label="Dose"
                className="rounded border bg-card px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <input
                type="time"
                value={draft.time}
                onChange={(event) => setDraft({ ...draft, time: event.target.value })}
                aria-label="Time"
                className="rounded border bg-card px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="flex-1 rounded border px-1 py-0.5 text-[8px] font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={addMedication}
                  className="flex-1 rounded bg-primary px-1 py-0.5 text-[8px] font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Add
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="inline-flex items-center gap-1 self-start rounded-md border border-dashed px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="size-2.5" aria-hidden="true" />
              Add medication
            </button>
          )}
        </aside>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default MedicationSchedule;
