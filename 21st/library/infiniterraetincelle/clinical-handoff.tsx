"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Activity,
  BadgeCheck,
  BedDouble,
  Check,
  CircleAlert,
  ClipboardCheck,
  Filter,
  HeartPulse,
  MessageSquareText,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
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

export type Acuity = 1 | 2 | 3 | 4;

export type HandoffTask = {
  id: string;
  label: string;
  done?: boolean;
};

export type HandoffPatient = {
  id: string;
  bed: string;
  name: string;
  age: number;
  /** 1 is the most acute, 4 the most stable. */
  acuity: Acuity;
  diagnosis: string;
  flags: string[];
  vitals: {
    hr: number;
    bp: string;
    temp: number;
    spo2: number;
    rr: number;
  };
  sbar: {
    situation: string;
    background: string;
    assessment: string;
    recommendation: string;
  };
  tasks: HandoffTask[];
  note?: string;
};

export type ClinicalHandoffProps = React.ComponentProps<"div"> & {
  patients: HandoffPatient[];
  ward?: string;
  shiftFrom?: string;
  shiftTo?: string;
  outgoing?: string;
  incoming?: string;
  title?: string;
  description?: string;
  onSignOff?: (payload: { patientIds: string[]; escalated: string[] }) => void;
};

type FilterKey = "all" | "pending" | "flagged";

const ACUITY: Record<
  Acuity,
  { label: string; dot: string; badge: string }
> = {
  1: {
    label: "Critical",
    dot: "bg-rose-500",
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
  2: {
    label: "High",
    dot: "bg-amber-500",
    badge: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  3: {
    label: "Moderate",
    dot: "bg-sky-500",
    badge: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  4: {
    label: "Stable",
    dot: "bg-emerald-500",
    badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
};

const SBAR_LABELS: Array<{ key: keyof HandoffPatient["sbar"]; letter: string; label: string }> = [
  { key: "situation", letter: "S", label: "Situation" },
  { key: "background", letter: "B", label: "Background" },
  { key: "assessment", letter: "A", label: "Assessment" },
  { key: "recommendation", letter: "R", label: "Recommendation" },
];

function vitalFlags(vitals: HandoffPatient["vitals"]) {
  return {
    hr: vitals.hr < 60 || vitals.hr > 100,
    temp: vitals.temp >= 37.8,
    spo2: vitals.spo2 < 94,
    rr: vitals.rr > 20,
  };
}

export function ClinicalHandoff({
  patients,
  ward = "Ward 4B",
  shiftFrom = "Day shift",
  shiftTo = "Night shift",
  outgoing = "Outgoing nurse",
  incoming = "Incoming nurse",
  title = "Shift handoff",
  description = "Walk the incoming nurse through every patient, close the loop and sign off.",
  onSignOff,
  className,
  ...props
}: ClinicalHandoffProps) {
  const reduce = useHydratedReducedMotion();
  const initialSelected = patients[0]?.id ?? "";
  const [selectedId, setSelectedId] = React.useState(initialSelected);
  const [filter, setFilter] = React.useState<FilterKey>("all");
  const [acked, setAcked] = React.useState<Set<string>>(() => new Set());
  const [escalated, setEscalated] = React.useState<Set<string>>(() => new Set());
  const [taskState, setTaskState] = React.useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const patient of patients) {
      for (const task of patient.tasks) {
        map[`${patient.id}:${task.id}`] = Boolean(task.done);
      }
    }
    return map;
  });
  const [notes, setNotes] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(patients.map((patient) => [patient.id, patient.note ?? ""])),
  );
  const [signed, setSigned] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");
  const listRef = React.useRef<Array<HTMLButtonElement | null>>([]);

  const isFlagged = React.useCallback(
    (patient: HandoffPatient) =>
      patient.flags.length > 0 || escalated.has(patient.id) || patient.acuity <= 2,
    [escalated],
  );

  const visible = React.useMemo(() => {
    const sorted = [...patients].sort((a, b) => a.acuity - b.acuity || a.bed.localeCompare(b.bed));
    if (filter === "pending") return sorted.filter((patient) => !acked.has(patient.id));
    if (filter === "flagged") return sorted.filter((patient) => isFlagged(patient));
    return sorted;
  }, [patients, filter, acked, isFlagged]);

  const visibleIds = visible.map((patient) => patient.id).join(",");

  React.useEffect(() => {
    if (!visible.some((patient) => patient.id === selectedId)) {
      setSelectedId(visible[0]?.id ?? "");
    }
  }, [visibleIds, selectedId, visible]);

  const selected = patients.find((patient) => patient.id === selectedId) ?? visible[0] ?? patients[0];
  const total = patients.length;
  const acknowledged = acked.size;
  const progress = total > 0 ? Math.round((acknowledged / total) * 100) : 0;
  const escalationCount = Array.from(escalated).filter((id) =>
    patients.some((patient) => patient.id === id),
  ).length;
  const pendingCount = total - acknowledged;
  const allAcked = acknowledged === total && total > 0;

  const tasksDone = (patient: HandoffPatient) =>
    patient.tasks.filter((task) => taskState[`${patient.id}:${task.id}`]).length;

  const acknowledge = (patient: HandoffPatient) => {
    setAcked((current) => {
      const next = new Set(current);
      next.add(patient.id);
      return next;
    });
    setAnnouncement(`${patient.name} acknowledged.`);
  };

  const unacknowledge = (patient: HandoffPatient) => {
    setAcked((current) => {
      const next = new Set(current);
      next.delete(patient.id);
      return next;
    });
    setSigned(false);
    setAnnouncement(`${patient.name} moved back to pending.`);
  };

  const toggleEscalation = (patient: HandoffPatient) => {
    setEscalated((current) => {
      const next = new Set(current);
      const was = next.has(patient.id);
      if (was) next.delete(patient.id);
      else next.add(patient.id);
      setAnnouncement(
        was
          ? `${patient.name} removed from the follow-up list.`
          : `${patient.name} flagged for follow-up.`,
      );
      return next;
    });
  };

  const toggleTask = (patient: HandoffPatient, task: HandoffTask) => {
    setTaskState((current) => ({
      ...current,
      [`${patient.id}:${task.id}`]: !current[`${patient.id}:${task.id}`],
    }));
  };

  const signOff = () => {
    if (!allAcked) return;
    setSigned(true);
    setAnnouncement(
      `Handoff signed. ${total} patients transferred, ${escalationCount} flagged for follow-up.`,
    );
    onSignOff?.({ patientIds: patients.map((patient) => patient.id), escalated: Array.from(escalated) });
  };

  const reset = () => {
    setSelectedId(initialSelected);
    setFilter("all");
    setAcked(new Set());
    setEscalated(new Set());
    setTaskState(() => {
      const map: Record<string, boolean> = {};
      for (const patient of patients) {
        for (const task of patient.tasks) {
          map[`${patient.id}:${task.id}`] = Boolean(task.done);
        }
      }
      return map;
    });
    setNotes(Object.fromEntries(patients.map((patient) => [patient.id, patient.note ?? ""])));
    setSigned(false);
    setAnnouncement("Handoff reset to the start of the shift.");
  };

  const moveFocus = (index: number, direction: number) => {
    if (visible.length === 0) return;
    const next = (index + direction + visible.length) % visible.length;
    const id = visible[next]?.id;
    if (id) {
      setSelectedId(id);
      listRef.current[next]?.focus();
    }
  };

  const onRowKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      moveFocus(index, 1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocus(index, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveFocus(0, 0);
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocus(visible.length - 1, 0);
    }
  };

  const FILTERS: Array<{ id: FilterKey; label: string }> = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "flagged", label: "Flagged" },
  ];

  return (
    <div
      data-slot="clinical-handoff"
      data-selected={selected?.id ?? ""}
      data-acknowledged={acknowledged}
      data-total={total}
      data-filter={filter}
      data-escalated={escalationCount}
      data-signed={signed ? "true" : "false"}
      data-progress={progress}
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
              <Stethoscope className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
          <p className="text-[11px] text-muted-foreground">
            {ward} · {shiftFrom} to {shiftTo} · {outgoing} → {incoming}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Reviewed</span>
            <span className="text-sm font-semibold tabular-nums">
              {acknowledged} / {total}
            </span>
          </div>
          <div className="h-9 w-28 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <motion.div
              className={cn("h-full rounded-full", allAcked ? "bg-emerald-500" : "bg-emerald-500/70")}
              animate={{ width: `${progress}%` }}
              transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
            />
          </div>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <section className="flex min-w-0 flex-col gap-2" aria-label="Patient roster">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="radiogroup" aria-label="Filter patients" className="flex gap-1">
              {FILTERS.map((option) => {
                const count =
                  option.id === "pending"
                    ? pendingCount
                    : option.id === "flagged"
                      ? patients.filter(isFlagged).length
                      : total;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={filter === option.id}
                    onClick={() => setFilter(option.id)}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                        event.preventDefault();
                        const order: FilterKey[] = ["all", "pending", "flagged"];
                        const at = order.indexOf(filter);
                        const next = order[(at + (event.key === "ArrowRight" ? 1 : -1) + order.length) % order.length];
                        setFilter(next);
                      }
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      filter === option.id ? "bg-foreground text-background" : "bg-background hover:bg-muted",
                    )}
                  >
                    {option.id === "flagged" ? <Filter className="size-3" aria-hidden="true" /> : null}
                    {option.label}
                    <span className="tabular-nums opacity-70">{count}</span>
                  </button>
                );
              })}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <ShieldAlert className="size-3" aria-hidden="true" />
              {escalationCount} escalated
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Patients"
            className="flex max-h-[27rem] flex-col gap-1.5 overflow-y-auto pr-0.5"
          >
            <AnimatePresence initial={false}>
              {visible.length === 0 ? (
                <motion.p
                  key="empty"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl border border-dashed px-3 py-8 text-center text-xs text-muted-foreground"
                >
                  {filter === "pending"
                    ? "Every patient has been acknowledged."
                    : "No patients match this filter."}
                </motion.p>
              ) : (
                visible.map((patient, index) => {
                  const isSelected = patient.id === selected?.id;
                  const isAcked = acked.has(patient.id);
                  const isEsc = escalated.has(patient.id);
                  const acuity = ACUITY[patient.acuity];
                  const done = tasksDone(patient);
                  return (
                    <motion.button
                      key={patient.id}
                      ref={(node) => {
                        listRef.current[index] = node;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={isSelected ? 0 : -1}
                      layout={reduce ? false : true}
                      initial={reduce ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                      onClick={() => setSelectedId(patient.id)}
                      onKeyDown={(event) => onRowKeyDown(event, index)}
                      className={cn(
                        "flex flex-col gap-1 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected ? "border-foreground/25 bg-muted/60" : "bg-background hover:bg-muted/50",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <span className={cn("size-2 rounded-full", acuity.dot)} aria-hidden="true" />
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                          <BedDouble className="size-3" aria-hidden="true" />
                          {patient.bed}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">{patient.name}</span>
                        {isEsc ? (
                          <TriangleAlert className="size-3.5 text-amber-500" aria-label="Flagged for follow-up" />
                        ) : null}
                        {isAcked ? (
                          <BadgeCheck className="size-4 text-emerald-500" aria-label="Acknowledged" />
                        ) : null}
                      </span>
                      <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="truncate">{patient.diagnosis}</span>
                        <span className="ml-auto shrink-0">
                          {done}/{patient.tasks.length} tasks
                        </span>
                      </span>
                      <span className="flex flex-wrap items-center gap-1">
                        <span className={cn("rounded-full border px-1.5 py-0.5 text-[10px] font-medium", acuity.badge)}>
                          {acuity.label}
                        </span>
                        {patient.flags.slice(0, 2).map((flag) => (
                          <span
                            key={flag}
                            className="rounded-full border bg-background px-1.5 py-0.5 text-[10px] text-muted-foreground"
                          >
                            {flag}
                          </span>
                        ))}
                        {patient.flags.length > 2 ? (
                          <span className="text-[10px] text-muted-foreground">+{patient.flags.length - 2}</span>
                        ) : null}
                      </span>
                    </motion.button>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </section>

        <aside className="flex flex-col gap-3" aria-label="Handoff detail">
          {selected ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selected.id}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
                className="flex flex-col gap-3 rounded-xl border bg-background p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{selected.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {selected.age} yrs · {selected.bed} · {selected.diagnosis}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                      ACUITY[selected.acuity].badge,
                    )}
                  >
                    {ACUITY[selected.acuity].label}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 rounded-lg border bg-muted/30 p-2">
                  {(() => {
                    const flags = vitalFlags(selected.vitals);
                    const cells: Array<{ label: string; value: string; abnormal: boolean }> = [
                      { label: "HR", value: `${selected.vitals.hr} bpm`, abnormal: flags.hr },
                      { label: "BP", value: selected.vitals.bp, abnormal: false },
                      { label: "Temp", value: `${selected.vitals.temp.toFixed(1)} °C`, abnormal: flags.temp },
                      { label: "SpO₂", value: `${selected.vitals.spo2}%`, abnormal: flags.spo2 },
                      { label: "RR", value: `${selected.vitals.rr}/min`, abnormal: flags.rr },
                    ];
                    return cells.map((cell) => (
                      <div key={cell.label} className="flex items-center justify-between gap-1 text-[11px]">
                        <span className="text-muted-foreground">{cell.label}</span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 font-medium tabular-nums",
                            cell.abnormal && "text-rose-600 dark:text-rose-400",
                          )}
                        >
                          {cell.abnormal ? <CircleAlert className="size-3" aria-hidden="true" /> : null}
                          {cell.value}
                        </span>
                      </div>
                    ));
                  })()}
                </div>

                <div className="flex flex-col gap-1.5">
                  {SBAR_LABELS.map((section) => (
                    <div key={section.key} className="rounded-md border bg-card px-2 py-1.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold">
                        <span className="grid size-4 place-items-center rounded-sm bg-foreground/10 text-[9px]">
                          {section.letter}
                        </span>
                        {section.label}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                        {selected.sbar[section.key]}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-1">
                  <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                    <ClipboardCheck className="size-3.5" aria-hidden="true" />
                    Unit tasks
                  </p>
                  <ul className="flex flex-col gap-1">
                    {selected.tasks.map((task) => {
                      const done = Boolean(taskState[`${selected.id}:${task.id}`]);
                      return (
                        <li key={task.id}>
                          <label className="flex cursor-pointer items-center gap-2 rounded-md border bg-card px-2 py-1 text-[11px] transition-colors hover:bg-muted/50">
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => toggleTask(selected, task)}
                              className="size-3.5 accent-emerald-600"
                            />
                            <span className={cn("flex-1", done && "text-muted-foreground line-through")}>
                              {task.label}
                            </span>
                            {done ? <Check className="size-3 text-emerald-500" aria-hidden="true" /> : null}
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor={`handoff-note-${selected.id}`}
                    className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
                  >
                    <MessageSquareText className="size-3.5" aria-hidden="true" />
                    Handoff note
                  </label>
                  <textarea
                    id={`handoff-note-${selected.id}`}
                    rows={2}
                    value={notes[selected.id] ?? ""}
                    onChange={(event) =>
                      setNotes((current) => ({ ...current, [selected.id]: event.target.value }))
                    }
                    placeholder="Add anything the next nurse must know."
                    className="resize-none rounded-md border bg-card px-2 py-1.5 text-[11px] leading-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-t pt-2">
                  <button
                    type="button"
                    onClick={() => (acked.has(selected.id) ? unacknowledge(selected) : acknowledge(selected))}
                    aria-pressed={acked.has(selected.id)}
                    className={cn(
                      "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      acked.has(selected.id)
                        ? "border bg-background"
                        : "bg-primary text-primary-foreground",
                    )}
                  >
                    <BadgeCheck className="size-3.5" aria-hidden="true" />
                    {acked.has(selected.id) ? "Acknowledged" : "Acknowledge handoff"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleEscalation(selected)}
                    aria-pressed={escalated.has(selected.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      escalated.has(selected.id)
                        ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        : "bg-background hover:bg-muted",
                    )}
                  >
                    <TriangleAlert className="size-3.5" aria-hidden="true" />
                    {escalated.has(selected.id) ? "Flagged" : "Flag"}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="rounded-xl border border-dashed px-3 py-8 text-center text-xs text-muted-foreground">
              No patient selected.
            </div>
          )}
        </aside>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Activity className="size-3" aria-hidden="true" />
            {allAcked ? "Every patient reviewed" : `${pendingCount} still to review`}
            {escalationCount > 0 ? ` · ${escalationCount} flagged` : ""}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {signed ? "Handoff signed and locked." : "Sign off once every patient is acknowledged."}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={signOff}
            disabled={!allAcked || signed}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <HeartPulse className="size-3.5" aria-hidden="true" />
            {signed ? "Shift signed" : "Sign off shift"}
          </button>
        </div>
      </footer>

      {signed ? (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
          className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300"
        >
          <BadgeCheck className="size-4 shrink-0" aria-hidden="true" />
          Handoff signed at the change of shift. {total} patients transferred
          {escalationCount > 0 ? `, ${escalationCount} flagged for follow-up` : ""}.
        </motion.div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default ClinicalHandoff;
