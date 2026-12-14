"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Activity,
  AlertTriangle,
  Check,
  Clock,
  Droplets,
  HeartPulse,
  RotateCcw,
  Stethoscope,
  Thermometer,
  UserPlus,
  Wind,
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

export type TriageStatus = "waiting" | "consult" | "done";

export type TriagePatient = {
  id: string;
  name: string;
  age: number;
  complaint: string;
  severity: number;
  wait: number;
  status: TriageStatus;
  clinicianId?: string;
  vitals: { hr: number; bp: string; spo2: number; temp: number };
};

export type Clinician = { id: string; name: string; role: string };

export type ClinicalTriageBoardProps = React.ComponentProps<"div"> & {
  patients: TriagePatient[];
  clinicians: Clinician[];
  title?: string;
  onUpdate?: (patients: TriagePatient[]) => void;
};

const SEVERITY = [
  { value: 1, label: "Routine", tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
  { value: 2, label: "Stable", tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300" },
  { value: 3, label: "Urgent", tone: "bg-violet-500/10 text-violet-700 dark:text-violet-300" },
  { value: 4, label: "Severe", tone: "bg-amber-500/10 text-amber-700 dark:text-amber-300" },
  { value: 5, label: "Critical", tone: "bg-rose-500/10 text-rose-700 dark:text-rose-300" },
];

function severityMeta(value: number) {
  return SEVERITY[Math.max(1, Math.min(5, value)) - 1];
}

export function ClinicalTriageBoard({
  patients,
  clinicians,
  title = "Triage board",
  onUpdate,
  className,
  ...props
}: ClinicalTriageBoardProps) {
  const reduce = useHydratedReducedMotion();
  const [list, setList] = React.useState<TriagePatient[]>(patients);
  const [selectedId, setSelectedId] = React.useState<string | null>(patients[0]?.id ?? null);
  const [filter, setFilter] = React.useState<"waiting" | "critical" | "all">("waiting");
  const [clinicianId, setClinicianId] = React.useState(clinicians[0]?.id ?? "");
  const [announcement, setAnnouncement] = React.useState("");

  const waiting = list.filter((patient) => patient.status === "waiting");
  const critical = list.filter((patient) => patient.severity >= 4 && patient.status !== "done");
  const inConsult = list.filter((patient) => patient.status === "consult");
  const doneCount = list.filter((patient) => patient.status === "done").length;
  const maxWait = list.reduce((peak, patient) => Math.max(peak, patient.wait), 0);

  const visible = list
    .filter((patient) => {
      if (filter === "waiting") return patient.status === "waiting";
      if (filter === "critical") return patient.severity >= 4 && patient.status !== "done";
      return true;
    })
    .sort((a, b) => {
      if (a.status !== b.status) {
        const order: Record<TriageStatus, number> = { consult: 0, waiting: 1, done: 2 };
        return order[a.status] - order[b.status];
      }
      return b.severity - a.severity || b.wait - a.wait;
    });

  const selected = list.find((patient) => patient.id === selectedId) ?? null;

  const update = (id: string, patch: Partial<TriagePatient>) => {
    setList((current) => {
      const next = current.map((patient) =>
        patient.id === id ? { ...patient, ...patch } : patient,
      );
      onUpdate?.(next);
      return next;
    });
  };

  const callNext = () => {
    if (!clinicianId) {
      setAnnouncement("Choose a clinician before calling the next patient.");
      return;
    }
    const next = [...waiting].sort((a, b) => b.severity - a.severity || b.wait - a.wait)[0];
    if (!next) {
      setAnnouncement("No patient is waiting.");
      return;
    }
    update(next.id, { status: "consult", clinicianId });
    setSelectedId(next.id);
    setAnnouncement(`${next.name} called in with ${clinicians.find((entry) => entry.id === clinicianId)?.name}.`);
  };

  const discharge = () => {
    if (!selected) return;
    update(selected.id, { status: "done" });
    setAnnouncement(`${selected.name} discharged.`);
  };

  const reset = () => {
    setList(patients);
    setSelectedId(patients[0]?.id ?? null);
    setFilter("waiting");
    setClinicianId(clinicians[0]?.id ?? "");
    setAnnouncement("Triage board reset.");
  };

  const vitalIssues = selected
    ? [
        selected.vitals.hr > 100 || selected.vitals.hr < 55 ? "Heart rate" : null,
        selected.vitals.spo2 < 94 ? "Oxygen" : null,
        selected.vitals.temp > 38.2 ? "Temperature" : null,
      ].filter(Boolean)
    : [];

  return (
    <div
      data-slot="clinical-triage-board"
      data-waiting={waiting.length}
      data-critical={critical.length}
      data-consult={inConsult.length}
      data-done={doneCount}
      data-filter={filter}
      data-selected={selectedId ?? ""}
      data-severity={selected?.severity ?? 0}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Stethoscope className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {waiting.length} waiting · {critical.length} critical · {inConsult.length} in consult
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <label className="sr-only" htmlFor="triage-clinician">Clinician</label>
          <select
            id="triage-clinician"
            value={clinicianId}
            onChange={(event) => setClinicianId(event.target.value)}
            className="rounded-lg border bg-background px-2 py-1 text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {clinicians.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={callNext}
            disabled={waiting.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <UserPlus className="size-3.5" aria-hidden="true" />
            Call next
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <div role="radiogroup" aria-label="Patient filter" className="flex rounded-lg border bg-muted/30 p-0.5 text-[10px] font-medium">
          {(
            [
              ["waiting", `Waiting ${waiting.length}`],
              ["critical", `Critical ${critical.length}`],
              ["all", `All ${list.length}`],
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
                name="triage-filter"
                className="sr-only"
                checked={filter === id}
                onChange={() => setFilter(id)}
              />
              {label}
            </label>
          ))}
        </div>
        {critical.length > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[9px] font-semibold text-rose-700 dark:text-rose-300">
            <AlertTriangle className="size-3" aria-hidden="true" />
            {critical.length} need review
          </span>
        ) : null}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: "waiting", label: "Waiting", count: waiting.length, bar: "bg-sky-500", tone: "text-sky-700 dark:text-sky-300", frame: "border-sky-500/25 bg-sky-500/[0.04]" },
            { id: "consult", label: "In consult", count: inConsult.length, bar: "bg-violet-500", tone: "text-violet-700 dark:text-violet-300", frame: "border-violet-500/25 bg-violet-500/[0.04]" },
            { id: "done", label: "Discharged", count: doneCount, bar: "bg-emerald-500", tone: "text-emerald-700 dark:text-emerald-300", frame: "border-emerald-500/25 bg-emerald-500/[0.04]" },
          ] as const
        ).map((lane) => {
          const share = list.length === 0 ? 0 : Math.round((lane.count / list.length) * 100);
          return (
            <div key={lane.id} className={cn("flex flex-col gap-1 rounded-lg border px-2 py-1.5", lane.frame)}>
              <div className="flex items-center justify-between gap-1 text-[9px] font-semibold">
                <span className={lane.tone}>{lane.label}</span>
                <span className="tabular-nums">{lane.count}</span>
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <motion.span
                  className={cn("block h-full rounded-full", lane.bar)}
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${share}%` }}
                  transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {critical.length > 0 ? (
        <div
          role="status"
          className="flex flex-wrap items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/[0.06] px-2.5 py-1.5 text-[9px] text-rose-800 dark:text-rose-200"
        >
          <motion.span
            className="size-2 shrink-0 rounded-full bg-rose-500"
            animate={reduce ? undefined : { opacity: [1, 0.35, 1] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            aria-hidden="true"
          />
          <span className="font-semibold">
            {critical.length} patient{critical.length > 1 ? "s" : ""} need review
          </span>
          <span className="text-muted-foreground">Longest wait {maxWait} minutes.</span>
        </div>
      ) : null}

      <div className="grid gap-3 lg:grid-cols-[1fr_1.05fr]">
        <section aria-label="Patient queue" className="flex flex-col gap-1">
          <ul className="flex max-h-[27rem] flex-col gap-1 overflow-y-auto rounded-xl border p-1">
            <AnimatePresence initial={false}>
              {visible.map((patient) => {
                const meta = severityMeta(patient.severity);
                const isSelected = selectedId === patient.id;
                return (
                  <motion.li
                    key={patient.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(patient.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected
                          ? "border-primary/50 bg-primary/[0.05]"
                          : "border-transparent hover:bg-muted/50",
                        patient.status === "done" && "opacity-55",
                      )}
                    >
                      <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold", meta.tone)}>
                        {patient.severity}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-[11px] font-semibold">{patient.name}</span>
                          <span className="text-[9px] text-muted-foreground">{patient.age}y</span>
                          <span className={cn("ml-auto shrink-0 rounded-full px-1.5 py-px text-[8px] font-medium capitalize", meta.tone)}>
                            {meta.label}
                          </span>
                        </span>
                        <span className="truncate text-[9px] text-muted-foreground">{patient.complaint}</span>
                        <span className="flex items-center gap-2 text-[8px] text-muted-foreground">
                          <span className="inline-flex items-center gap-0.5">
                            <Clock className="size-2" aria-hidden="true" />
                            {patient.wait} min
                          </span>
                          <span className="capitalize">{patient.status === "consult" ? "In consult" : patient.status}</span>
                          {patient.clinicianId ? (
                            <span>
                              · {clinicians.find((entry) => entry.id === patient.clinicianId)?.name.split(" ")[0]}
                            </span>
                          ) : null}
                        </span>
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {visible.length === 0 ? (
            <p className="rounded-lg border border-dashed px-2 py-6 text-center text-[10px] text-muted-foreground">
              No patient matches this view.
            </p>
          ) : null}
        </section>

        <section aria-label="Patient detail" className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-2.5">
          {selected ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col">
                  <h3 className="text-sm font-semibold">{selected.name}</h3>
                  <p className="text-[10px] text-muted-foreground">
                    {selected.age} years · {selected.complaint} · waiting {selected.wait} min
                  </p>
                </div>
                <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-semibold", severityMeta(selected.severity).tone)}>
                  {severityMeta(selected.severity).label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: "Heart rate", value: `${selected.vitals.hr} bpm`, icon: HeartPulse, alert: selected.vitals.hr > 100 || selected.vitals.hr < 55 },
                  { label: "Blood pressure", value: selected.vitals.bp, icon: Droplets, alert: false },
                  { label: "Oxygen", value: `${selected.vitals.spo2}%`, icon: Wind, alert: selected.vitals.spo2 < 94 },
                  { label: "Temperature", value: `${selected.vitals.temp}°C`, icon: Thermometer, alert: selected.vitals.temp > 38.2 },
                ].map((vital) => {
                  const Icon = vital.icon;
                  return (
                    <div
                      key={vital.label}
                      className={cn(
                        "rounded-lg border bg-background px-2 py-1",
                        vital.alert && "border-amber-500/40 bg-amber-500/[0.05]",
                      )}
                    >
                      <p className="flex items-center gap-1 text-[8px] uppercase tracking-wide text-muted-foreground">
                        <Icon className="size-2.5" aria-hidden="true" />
                        {vital.label}
                      </p>
                      <p className={cn("text-[11px] font-semibold tabular-nums", vital.alert && "text-amber-700 dark:text-amber-300")}>
                        {vital.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              {vitalIssues.length > 0 ? (
                <p className="rounded-lg bg-amber-500/10 px-2 py-1 text-[9px] font-medium text-amber-800 dark:text-amber-200">
                  Watch {vitalIssues.join(", ").toLowerCase()}.
                </p>
              ) : null}

              <fieldset className="flex flex-col gap-1">
                <legend className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Severity
                </legend>
                <div className="flex gap-1">
                  {SEVERITY.map((entry) => (
                    <label
                      key={entry.value}
                      className={cn(
                        "flex-1 cursor-pointer rounded-md border py-1 text-center text-[9px] font-semibold transition-colors",
                        selected.severity === entry.value
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-background hover:bg-muted",
                      )}
                      title={entry.label}
                    >
                      <input
                        type="radio"
                        name={`severity-${selected.id}`}
                        className="sr-only"
                        checked={selected.severity === entry.value}
                        onChange={() => update(selected.id, { severity: entry.value })}
                      />
                      {entry.value}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="flex items-center justify-between gap-2 rounded-lg border bg-background px-2 py-1">
                <label
                  htmlFor={`triage-clinician-${selected.id}`}
                  className="text-[8px] font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  Assigned clinician
                </label>
                <select
                  id={`triage-clinician-${selected.id}`}
                  value={selected.clinicianId ?? ""}
                  onChange={(event) =>
                    update(selected.id, { clinicianId: event.target.value || undefined })
                  }
                  className="rounded border bg-background px-1 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Unassigned</option>
                  {clinicians.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    update(selected.id, {
                      status: selected.status === "consult" ? "waiting" : "consult",
                      clinicianId: clinicianId || selected.clinicianId,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[9px] font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Stethoscope className="size-3" aria-hidden="true" />
                  {selected.status === "consult" ? "Return to queue" : "Start consult"}
                </button>
                <button
                  type="button"
                  onClick={discharge}
                  disabled={selected.status === "done"}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-2 py-1 text-[9px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Check className="size-3" aria-hidden="true" />
                  Discharge
                </button>
                {selected.status === "done" ? (
                  <button
                    type="button"
                    onClick={() => update(selected.id, { status: "waiting" })}
                    className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[9px] font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    Reopen
                  </button>
                ) : null}
                <span className="ml-auto inline-flex items-center gap-1 text-[8px] text-muted-foreground">
                  <Activity className="size-2.5" aria-hidden="true" />
                  {selected.status}
                </span>
              </div>
            </>
          ) : (
            <p className="m-auto text-[10px] text-muted-foreground">
              Select a patient to review their vitals and triage level.
            </p>
          )}
        </section>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          Sorting is by status, then severity, then waiting time.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset board
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default ClinicalTriageBoard;
