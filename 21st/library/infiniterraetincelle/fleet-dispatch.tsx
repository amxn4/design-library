"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Check,
  Gauge,
  MapPin,
  Package,
  RotateCcw,
  Send,
  Truck,
  X,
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

export type DispatchVehicle = {
  id: string;
  name: string;
  plate: string;
  driver: string;
  status: "available" | "loading" | "maintenance";
  capacity: number;
};

export type DispatchJob = {
  id: string;
  code: string;
  label: string;
  zone: string;
  load: number;
  priority: "high" | "normal" | "low";
  window: string;
};

export type FleetDispatchProps = React.ComponentProps<"div"> & {
  vehicles: DispatchVehicle[];
  jobs: DispatchJob[];
  initialAssignments?: Record<string, string>;
  title?: string;
  onDispatch?: (assignments: Record<string, string>) => void;
};

const PRIORITY_TONE = {
  high: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  normal: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  low: "bg-muted text-muted-foreground",
} as const;

export function FleetDispatch({
  vehicles,
  jobs,
  initialAssignments = {},
  title = "Fleet dispatch",
  onDispatch,
  className,
  ...props
}: FleetDispatchProps) {
  const reduce = useHydratedReducedMotion();
  const [assignments, setAssignments] = React.useState<Record<string, string>>(initialAssignments);
  const [selectedJobId, setSelectedJobId] = React.useState<string | null>(
    jobs.find((job) => !initialAssignments[job.id])?.id ?? null,
  );
  const [step, setStep] = React.useState<"board" | "done">("board");
  const [feedback, setFeedback] = React.useState<{ tone: "ok" | "error"; text: string } | null>(
    null,
  );
  const [announcement, setAnnouncement] = React.useState("");
  const feedbackTimer = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    },
    [],
  );

  const flash = (tone: "ok" | "error", text: string) => {
    setFeedback({ tone, text });
    if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 2400);
  };

  const jobsFor = (vehicleId: string) => jobs.filter((job) => assignments[job.id] === vehicleId);
  const loadFor = (vehicleId: string) =>
    jobsFor(vehicleId).reduce((sum, job) => sum + job.load, 0);
  const unassigned = jobs.filter((job) => !assignments[job.id]);
  const selectedJob = jobs.find((job) => job.id === selectedJobId) ?? null;
  const assignedCount = jobs.length - unassigned.length;
  const activeVehicles = vehicles.filter((vehicle) => vehicle.status !== "maintenance").length;
  const totalCapacity = vehicles
    .filter((vehicle) => vehicle.status !== "maintenance")
    .reduce((sum, vehicle) => sum + vehicle.capacity, 0);
  const totalLoad = jobs.reduce(
    (sum, job) => (assignments[job.id] ? sum + job.load : sum),
    0,
  );
  const utilization = totalCapacity === 0 ? 0 : Math.round((totalLoad / totalCapacity) * 100);
  const idleVehicles = vehicles.filter(
    (vehicle) => vehicle.status === "available" && loadFor(vehicle.id) === 0,
  ).length;
  const highPriority = unassigned.filter((job) => job.priority === "high").length;

  const assign = (job: DispatchJob, vehicle: DispatchVehicle) => {
    if (vehicle.status === "maintenance") {
      flash("error", `${vehicle.name} is in maintenance and cannot take jobs.`);
      return;
    }
    const used = loadFor(vehicle.id);
    if (used + job.load > vehicle.capacity) {
      flash("error", `${vehicle.name} is over capacity by ${used + job.load - vehicle.capacity} units.`);
      return;
    }
    setAssignments((current) => ({ ...current, [job.id]: vehicle.id }));
    const nextJob = unassigned.find((entry) => entry.id !== job.id);
    setSelectedJobId(nextJob?.id ?? null);
    flash("ok", `${job.code} assigned to ${vehicle.name}.`);
    setAnnouncement(`${job.label} assigned to ${vehicle.driver}.`);
  };

  const unassign = (job: DispatchJob) => {
    setAssignments((current) => {
      const next = { ...current };
      delete next[job.id];
      return next;
    });
    setSelectedJobId(job.id);
    setAnnouncement(`${job.code} returned to the dispatch queue.`);
  };

  const autoDispatch = () => {
    const next = { ...assignments };
    const load = new Map(vehicles.map((vehicle) => [vehicle.id, loadFor(vehicle.id)]));
    const priority = { high: 0, normal: 1, low: 2 } as const;
    const pending = [...unassigned].sort((a, b) => priority[a.priority] - priority[b.priority]);
    let placed = 0;
    pending.forEach((job) => {
      const candidate = [...vehicles]
        .filter((vehicle) => vehicle.status !== "maintenance")
        .filter((vehicle) => (load.get(vehicle.id) ?? 0) + job.load <= vehicle.capacity)
        .sort((a, b) => (load.get(a.id) ?? 0) - (load.get(b.id) ?? 0))[0];
      if (candidate) {
        next[job.id] = candidate.id;
        load.set(candidate.id, (load.get(candidate.id) ?? 0) + job.load);
        placed += 1;
      }
    });
    setAssignments(next);
    setSelectedJobId(pending.find((job) => !next[job.id])?.id ?? null);
    setAnnouncement(`${placed} jobs auto-dispatched.`);
    flash(placed > 0 ? "ok" : "error", placed > 0 ? `${placed} jobs dispatched automatically.` : "No vehicle has enough capacity.");
  };

  const dispatchNow = () => {
    setStep("done");
    setAnnouncement("Dispatch published to every driver.");
    onDispatch?.(assignments);
  };

  const reset = () => {
    setAssignments(initialAssignments);
    setStep("board");
    setSelectedJobId(jobs.find((job) => !initialAssignments[job.id])?.id ?? null);
    setFeedback(null);
    setAnnouncement("Dispatch board reset.");
  };

  return (
    <div
      data-slot="fleet-dispatch"
      data-step={step}
      data-assigned={assignedCount}
      data-unassigned={unassigned.length}
      data-load={totalLoad}
      data-capacity={totalCapacity}
      data-utilization={utilization}
      data-selected={selectedJobId ?? ""}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Truck className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {unassigned.length} unassigned · {assignedCount} planned · {activeVehicles} active
              vehicles
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={autoDispatch}
            disabled={step === "done" || unassigned.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Zap className="size-3" aria-hidden="true" />
            Auto-dispatch
          </button>
          <button
            type="button"
            onClick={step === "done" ? reset : dispatchNow}
            disabled={step === "board" && unassigned.length > 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {step === "done" ? <RotateCcw className="size-3.5" aria-hidden="true" /> : <Send className="size-3.5" aria-hidden="true" />}
            {step === "done" ? "New board" : "Dispatch now"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {feedback ? (
          <motion.p
            key={feedback.text}
            initial={reduce ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role={feedback.tone === "error" ? "alert" : "status"}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-medium",
              feedback.tone === "ok"
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-500/10 text-rose-700 dark:text-rose-300",
            )}
          >
            {feedback.tone === "error" ? <AlertTriangle className="size-3" aria-hidden="true" /> : <Check className="size-3" aria-hidden="true" />}
            {feedback.text}
          </motion.p>
        ) : null}
      </AnimatePresence>

      <div
        className="flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-xl border bg-muted/20 px-2.5 py-1.5"
        aria-label="Fleet utilisation"
      >
        <span className="inline-flex shrink-0 items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
          <Gauge className="size-3" aria-hidden="true" />
          Fleet load
        </span>
        <div
          className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={utilization}
          aria-label="Combined fleet capacity used"
        >
          <motion.div
            className={cn(
              "h-full rounded-full",
              utilization >= 100 ? "bg-amber-500" : utilization >= 80 ? "bg-sky-500" : "bg-primary",
            )}
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${Math.min(100, utilization)}%` }}
            transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
          />
        </div>
        <span className="shrink-0 text-[9px] tabular-nums text-muted-foreground">
          {totalLoad}/{totalCapacity} units · {utilization}% · {idleVehicles} idle
        </span>
        {highPriority > 0 ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-500/10 px-1.5 py-0.5 text-[8px] font-semibold text-rose-700 dark:text-rose-300">
            <AlertTriangle className="size-2.5" aria-hidden="true" />
            {highPriority} high priority
          </span>
        ) : null}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {step === "board" ? (
          <motion.div
            key="board"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid gap-3 lg:grid-cols-[0.9fr_1.1fr]"
          >
            <section aria-label="Unassigned jobs" className="flex flex-col gap-1.5">
              <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Package className="size-3" aria-hidden="true" />
                Dispatch queue
              </h3>
              <ul className="flex max-h-[24rem] flex-col gap-1 overflow-y-auto rounded-xl border p-1">
                <AnimatePresence initial={false}>
                  {unassigned.map((job) => {
                    const selected = selectedJobId === job.id;
                    return (
                      <motion.li
                        key={job.id}
                        layout={reduce ? false : true}
                        initial={reduce ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 12 }}
                        transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedJobId(job.id)}
                          aria-pressed={selected}
                          className={cn(
                            "flex w-full flex-col gap-0.5 rounded-lg border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            selected ? "border-primary/50 bg-primary/[0.05]" : "border-transparent hover:bg-muted/50",
                          )}
                        >
                          <span className="flex items-center gap-1.5">
                            <span className={cn("rounded px-1 py-px text-[8px] font-semibold uppercase", PRIORITY_TONE[job.priority])}>
                              {job.priority}
                            </span>
                            <span className="font-mono text-[9px] text-muted-foreground">{job.code}</span>
                            <span className="ml-auto text-[9px] tabular-nums text-muted-foreground">
                              {job.load} units
                            </span>
                          </span>
                          <span className="truncate text-[11px] font-medium">{job.label}</span>
                          <span className="flex items-center gap-1 text-[9px] text-muted-foreground">
                            <MapPin className="size-2.5" aria-hidden="true" />
                            {job.zone} · {job.window}
                          </span>
                        </button>
                      </motion.li>
                    );
                  })}
                  {unassigned.length === 0 ? (
                    <motion.li
                      key="empty"
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="rounded-lg border border-dashed px-3 py-8 text-center text-[10px] text-muted-foreground"
                    >
                      Every job is assigned. Publish the dispatch when you are ready.
                    </motion.li>
                  ) : null}
                </AnimatePresence>
              </ul>
              {selectedJob ? (
                <p className="rounded-lg bg-muted/40 px-2 py-1.5 text-[9px] text-muted-foreground">
                  Selected <span className="font-semibold text-foreground">{selectedJob.code}</span> ·{" "}
                  {selectedJob.load} units · pick a vehicle on the right.
                </p>
              ) : null}
            </section>

            <section aria-label="Vehicles" className="flex flex-col gap-1.5">
              <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Truck className="size-3" aria-hidden="true" />
                Fleet
              </h3>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {vehicles.map((vehicle) => {
                  const assigned = jobsFor(vehicle.id);
                  const load = loadFor(vehicle.id);
                  const remaining = vehicle.capacity - load;
                  return (
                    <li
                      key={vehicle.id}
                      className={cn(
                        "flex flex-col gap-1 rounded-xl border p-2",
                        vehicle.status === "maintenance" ? "opacity-55" : "bg-background",
                      )}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-[11px] font-semibold">{vehicle.name}</span>
                          <span className="truncate text-[9px] text-muted-foreground">
                            {vehicle.plate} · {vehicle.driver}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-1.5 py-0.5 text-[8px] font-semibold capitalize",
                            vehicle.status === "available" && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                            vehicle.status === "loading" && "bg-amber-500/10 text-amber-700 dark:text-amber-300",
                            vehicle.status === "maintenance" && "bg-rose-500/10 text-rose-700 dark:text-rose-300",
                          )}
                        >
                          {vehicle.status}
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <div className="flex justify-between text-[8px] text-muted-foreground">
                          <span>{load}/{vehicle.capacity} units</span>
                          <span>{remaining} free</span>
                        </div>
                        <div className="h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                          <motion.span
                            className={cn("block h-full rounded-full", remaining < 0 ? "bg-rose-500" : "bg-primary")}
                            initial={reduce ? false : { width: 0 }}
                            animate={{ width: `${Math.min(100, (load / Math.max(1, vehicle.capacity)) * 100)}%` }}
                            transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        <AnimatePresence initial={false}>
                          {assigned.map((job) => (
                            <motion.span
                              key={job.id}
                              layout={reduce ? false : true}
                              initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                              className="inline-flex items-center gap-0.5 rounded bg-muted px-1 py-0.5 text-[8px]"
                            >
                              {job.code}
                              <button
                                type="button"
                                onClick={() => unassign(job)}
                                aria-label={`Unassign ${job.code} from ${vehicle.name}`}
                                className="rounded p-0.5 text-muted-foreground transition-colors hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                <X className="size-2" aria-hidden="true" />
                              </button>
                            </motion.span>
                          ))}
                        </AnimatePresence>
                      </div>
                      <button
                        type="button"
                        disabled={!selectedJob || vehicle.status === "maintenance" || load + (selectedJob?.load ?? 0) > vehicle.capacity}
                        onClick={() => selectedJob && assign(selectedJob, vehicle)}
                        className="mt-auto rounded-md border bg-background px-1.5 py-1 text-[9px] font-semibold transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Assign selected
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="done"
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-2"
          >
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3 py-2">
              <span className="grid size-8 place-items-center rounded-full bg-emerald-500 text-white">
                <Check className="size-4" aria-hidden="true" />
              </span>
              <div className="flex flex-col">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  Dispatch published
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {jobs.length} jobs across {activeVehicles} vehicles.
                </p>
              </div>
            </div>
            <ul className="flex flex-col divide-y rounded-xl border">
              {vehicles.map((vehicle) => {
                const assigned = jobsFor(vehicle.id);
                return (
                  <li key={vehicle.id} className="flex items-start justify-between gap-2 px-3 py-1.5 text-[10px]">
                    <span className="flex flex-col">
                      <span className="font-medium">{vehicle.driver}</span>
                      <span className="text-[9px] text-muted-foreground">
                        {vehicle.name} · {vehicle.plate}
                      </span>
                    </span>
                    <span className="flex flex-wrap justify-end gap-1">
                      {assigned.length === 0 ? (
                        <span className="text-[9px] text-muted-foreground">No jobs</span>
                      ) : (
                        assigned.map((job) => (
                          <span key={job.id} className="rounded-full bg-muted px-1.5 py-0.5 text-[8px] font-medium">
                            {job.code} · {job.zone}
                          </span>
                        ))
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          Capacity is checked per vehicle before any job is assigned.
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

export default FleetDispatch;
