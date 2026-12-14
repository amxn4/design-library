"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ClipboardCheck,
  FlaskConical,
  MessageSquare,
  RotateCcw,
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

export type LabTest = {
  id: string;
  name: string;
  value: number;
  unit: string;
  low: number;
  high: number;
};

export type LabPanel = { id: string; name: string; tests: LabTest[] };

export type LabResultsReviewProps = React.ComponentProps<"div"> & {
  patient: { name: string; age: number; reference: string };
  collectedAt: string;
  panels: LabPanel[];
  title?: string;
  onSignOff?: (acknowledged: string[]) => void;
};

function statusOf(test: LabTest) {
  if (test.value < test.low) return { id: "low" as const, label: "Low" };
  if (test.value > test.high) return { id: "high" as const, label: "High" };
  return { id: "normal" as const, label: "In range" };
}

function statusTone(status: "low" | "high" | "normal") {
  if (status === "high") return "bg-rose-500/10 text-rose-700 dark:text-rose-300";
  if (status === "low") return "bg-sky-500/10 text-sky-700 dark:text-sky-300";
  return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
}

export function LabResultsReview({
  patient,
  collectedAt,
  panels,
  title = "Lab results review",
  onSignOff,
  className,
  ...props
}: LabResultsReviewProps) {
  const reduce = useHydratedReducedMotion();
  const allTests = React.useMemo(
    () => panels.flatMap((panel) => panel.tests.map((test) => ({ ...test, panelId: panel.id }))),
    [panels],
  );
  const [filter, setFilter] = React.useState<"all" | "abnormal">("all");
  const [selectedId, setSelectedId] = React.useState<string | null>(
    allTests.find((test) => statusOf(test).id !== "normal")?.id ?? allTests[0]?.id ?? null,
  );
  const [acknowledged, setAcknowledged] = React.useState<Set<string>>(new Set());
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [step, setStep] = React.useState<"review" | "signed">("review");
  const [announcement, setAnnouncement] = React.useState("");

  const abnormal = allTests.filter((test) => statusOf(test).id !== "normal");
  const normal = allTests.filter((test) => statusOf(test).id === "normal");
  const ackCount = abnormal.filter((test) => acknowledged.has(test.id)).length;
  const highCount = allTests.filter((test) => statusOf(test).id === "high").length;
  const lowCount = allTests.filter((test) => statusOf(test).id === "low").length;
  const notedCount = Object.values(notes).filter((note) => note.trim().length > 0).length;
  const selected = allTests.find((test) => test.id === selectedId) ?? null;
  const selectedStatus = selected ? statusOf(selected) : null;
  const selectedNote = selected ? notes[selected.id] ?? "" : "";

  const acknowledge = (test: LabTest) => {
    if (step === "signed") return;
    setAcknowledged((current) => {
      const next = new Set(current);
      if (next.has(test.id)) next.delete(test.id);
      else next.add(test.id);
      return next;
    });
    setAnnouncement(
      `${test.name} ${acknowledged.has(test.id) ? "returned to unacknowledged" : "acknowledged"}.`,
    );
  };

  const acknowledgeAll = () => {
    if (step === "signed" || abnormal.length === 0) return;
    setAcknowledged(new Set(abnormal.map((test) => test.id)));
    setAnnouncement(`All ${abnormal.length} abnormal results acknowledged.`);
  };

  const signOff = () => {
    if (ackCount < abnormal.length) {
      setAnnouncement(
        `${abnormal.length - ackCount} abnormal result${abnormal.length - ackCount === 1 ? "" : "s"} still need acknowledgement.`,
      );
      return;
    }
    setStep("signed");
    setAnnouncement("Results signed off and returned to the care team.");
    onSignOff?.([...acknowledged]);
  };

  const reset = () => {
    setAcknowledged(new Set());
    setNotes({});
    setFilter("all");
    setStep("review");
    setSelectedId(allTests.find((test) => statusOf(test).id !== "normal")?.id ?? allTests[0]?.id ?? null);
    setAnnouncement("Review reset.");
  };

  const rangePosition = (test: LabTest) => {
    const min = test.low * 0.5;
    const max = test.high * 1.5;
    return Math.max(4, Math.min(96, ((test.value - min) / (max - min)) * 100));
  };
  const lowMark = (test: LabTest) => ((test.low - test.low * 0.5) / (test.high * 1.5 - test.low * 0.5)) * 100;
  const highMark = (test: LabTest) => ((test.high - test.low * 0.5) / (test.high * 1.5 - test.low * 0.5)) * 100;

  return (
    <div
      data-slot="lab-results-review"
      data-step={step}
      data-abnormal={abnormal.length}
      data-acknowledged={ackCount}
      data-high={highCount}
      data-low={lowCount}
      data-normal={normal.length}
      data-notes={notedCount}
      data-selected={selectedId ?? ""}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <FlaskConical className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {patient.name} · {patient.age} years · {patient.reference} · collected {collectedAt}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {abnormal.length > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[9px] font-semibold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="size-3" aria-hidden="true" />
              {ackCount}/{abnormal.length} acknowledged
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
              <Check className="size-3" aria-hidden="true" />
              All in range
            </span>
          )}
          <button
            type="button"
            onClick={step === "signed" ? reset : signOff}
            disabled={step === "review" && ackCount < abnormal.length}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ClipboardCheck className="size-3.5" aria-hidden="true" />
            {step === "signed" ? "New review" : "Sign off results"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <div role="radiogroup" aria-label="Result filter" className="flex rounded-lg border bg-muted/30 p-0.5 text-[10px] font-medium">
          {(
            [
              ["all", `All ${allTests.length}`],
              ["abnormal", `Abnormal ${abnormal.length}`],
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
                name="lab-filter"
                className="sr-only"
                checked={filter === id}
                onChange={() => setFilter(id)}
              />
              {label}
            </label>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          {abnormal.length > 0 ? (
            <button
              type="button"
              onClick={acknowledgeAll}
              disabled={step === "signed" || ackCount === abnormal.length}
              className="inline-flex items-center gap-1 rounded-md border bg-background px-1.5 py-0.5 text-[9px] font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Check className="size-2.5" aria-hidden="true" />
              Acknowledge all
            </button>
          ) : null}
          <span className="rounded-full bg-muted px-2 py-0.5 text-[9px] text-muted-foreground">
            {normal.length} in range
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: "out", label: "Out of range", count: abnormal.length, denominator: allTests.length, bar: "bg-rose-500", tone: "text-rose-700 dark:text-rose-300", frame: "border-rose-500/25 bg-rose-500/[0.04]" },
            { id: "ack", label: "Acknowledged", count: ackCount, denominator: Math.max(abnormal.length, 1), bar: "bg-emerald-500", tone: "text-emerald-700 dark:text-emerald-300", frame: "border-emerald-500/25 bg-emerald-500/[0.04]" },
            { id: "in", label: "In range", count: normal.length, denominator: allTests.length, bar: "bg-sky-500", tone: "text-sky-700 dark:text-sky-300", frame: "border-sky-500/25 bg-sky-500/[0.04]" },
          ] as const
        ).map((lane) => {
          const share = Math.round((lane.count / Math.max(lane.denominator, 1)) * 100);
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

      {abnormal.length > 0 && ackCount < abnormal.length ? (
        <div
          role="status"
          className="flex flex-wrap items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/[0.06] px-2.5 py-1.5 text-[9px] text-amber-800 dark:text-amber-200"
        >
          <motion.span
            className="size-2 shrink-0 rounded-full bg-amber-500"
            animate={reduce ? undefined : { opacity: [1, 0.35, 1] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            aria-hidden="true"
          />
          <span className="font-semibold">
            {abnormal.length - ackCount} abnormal result{abnormal.length - ackCount === 1 ? "" : "s"} awaiting acknowledgement
          </span>
          <span className="text-muted-foreground">Sign-off unlocks once every out-of-range result is reviewed.</span>
        </div>
      ) : null}

      <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
        <div className="flex max-h-[27rem] flex-col gap-2 overflow-y-auto rounded-xl border p-1.5">
          {panels.map((panel) => {
            const tests = panel.tests.filter((test) =>
              filter === "all" ? true : statusOf(test).id !== "normal",
            );
            if (tests.length === 0) return null;
            const panelAbnormal = panel.tests.filter((test) => statusOf(test).id !== "normal").length;
            return (
              <div key={panel.id} className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2 px-1">
                  <h3 className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {panel.name}
                    {panelAbnormal > 0 ? (
                      <span className="rounded-full bg-rose-500/10 px-1 text-[8px] font-semibold normal-case text-rose-700 dark:text-rose-300">
                        {panelAbnormal} flagged
                      </span>
                    ) : null}
                  </h3>
                  <span className="text-[8px] text-muted-foreground">{tests.length} tests</span>
                </div>
                <ul className="flex flex-col gap-0.5">
                  {tests.map((test) => {
                    const status = statusOf(test);
                    const isSelected = selectedId === test.id;
                    const ack = acknowledged.has(test.id);
                    return (
                      <li key={test.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedId(test.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            "flex w-full items-center gap-2 rounded-lg border px-2 py-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isSelected
                              ? "border-primary/50 bg-primary/[0.05]"
                              : "border-transparent hover:bg-muted/50",
                          )}
                        >
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="flex items-center gap-1.5">
                              <span className="truncate text-[10px] font-medium">{test.name}</span>
                              {notes[test.id]?.trim() ? (
                                <MessageSquare className="size-2.5 shrink-0 text-primary" aria-label="Has a note" />
                              ) : null}
                            </span>
                            <span className="text-[8px] text-muted-foreground">
                              {test.low}–{test.high} {test.unit}
                            </span>
                          </span>
                          <span className="flex shrink-0 flex-col items-end gap-0.5">
                            <span className="text-[11px] font-semibold tabular-nums">
                              {test.value} <span className="text-[8px] font-normal text-muted-foreground">{test.unit}</span>
                            </span>
                            <span className={cn("inline-flex items-center gap-0.5 rounded-full px-1.5 py-px text-[8px] font-semibold", statusTone(status.id))}>
                              {status.id === "high" ? (
                                <ArrowUp className="size-2" aria-hidden="true" />
                              ) : status.id === "low" ? (
                                <ArrowDown className="size-2" aria-hidden="true" />
                              ) : (
                                <Check className="size-2" aria-hidden="true" />
                              )}
                              {status.label}
                            </span>
                          </span>
                          {status.id !== "normal" ? (
                            <span
                              className={cn(
                                "grid size-4 shrink-0 place-items-center rounded-full border",
                                ack ? "border-emerald-500 bg-emerald-500 text-white" : "border-muted-foreground/40",
                              )}
                              aria-label={ack ? "Acknowledged" : "Not acknowledged"}
                            >
                              {ack ? <Check className="size-2.5" aria-hidden="true" /> : null}
                            </span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          {filter === "abnormal" && abnormal.length === 0 ? (
            <p className="rounded-lg border border-dashed px-3 py-8 text-center text-[10px] text-muted-foreground">
              Every result sits inside its reference range.
            </p>
          ) : null}
        </div>

        <aside className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-2.5">
          <AnimatePresence mode="wait" initial={false}>
            {selected && selectedStatus ? (
              <motion.div
                key={selected.id}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col">
                    <h3 className="text-sm font-semibold">{selected.name}</h3>
                    <p className="text-[9px] text-muted-foreground">
                      Reference {selected.low}–{selected.high} {selected.unit}
                    </p>
                  </div>
                  <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-semibold", statusTone(selectedStatus.id))}>
                    {selectedStatus.label}
                  </span>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-semibold tabular-nums">{selected.value}</span>
                  <span className="text-[10px] text-muted-foreground">{selected.unit}</span>
                </div>

                <div>
                  <div className="relative h-2 rounded-full bg-muted" aria-hidden="true">
                    <span
                      className="absolute inset-y-0 rounded-full bg-emerald-500/25"
                      style={{ left: `${lowMark(selected)}%`, width: `${highMark(selected) - lowMark(selected)}%` }}
                    />
                    <motion.span
                      className={cn(
                        "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background",
                        selectedStatus.id === "high"
                          ? "bg-rose-500"
                          : selectedStatus.id === "low"
                            ? "bg-sky-500"
                            : "bg-emerald-500",
                      )}
                      initial={reduce ? false : { left: "50%" }}
                      animate={{ left: `${rangePosition(selected)}%` }}
                      transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                    />
                  </div>
                  <div className="mt-0.5 flex justify-between text-[8px] text-muted-foreground">
                    <span>{Math.round(selected.low * 0.5)}</span>
                    <span>reference band</span>
                    <span>{Math.round(selected.high * 1.5)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1">
                  <div className="rounded border bg-background px-1.5 py-1 text-center">
                    <p className="text-[8px] text-muted-foreground">Low</p>
                    <p className="text-[10px] font-semibold tabular-nums">{selected.low}</p>
                  </div>
                  <div className="rounded border bg-background px-1.5 py-1 text-center">
                    <p className="text-[8px] text-muted-foreground">Result</p>
                    <p className="text-[10px] font-semibold tabular-nums">{selected.value}</p>
                  </div>
                  <div className="rounded border bg-background px-1.5 py-1 text-center">
                    <p className="text-[8px] text-muted-foreground">High</p>
                    <p className="text-[10px] font-semibold tabular-nums">{selected.high}</p>
                  </div>
                </div>

                <label className="flex flex-col gap-0.5 text-[9px] font-medium text-muted-foreground">
                  Reviewer note
                  <textarea
                    value={selectedNote}
                    onChange={(event) =>
                      setNotes((current) => ({ ...current, [selected.id]: event.target.value }))
                    }
                    rows={2}
                    placeholder="Add context for the care team."
                    className="resize-none rounded-lg border bg-background px-2 py-1 text-[10px] leading-4 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>

                {selectedStatus.id !== "normal" ? (
                  <button
                    type="button"
                    onClick={() => acknowledge(selected)}
                    disabled={step === "signed"}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      acknowledged.has(selected.id)
                        ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "bg-primary text-primary-foreground hover:opacity-90",
                    )}
                  >
                    <Check className="size-3" aria-hidden="true" />
                    {acknowledged.has(selected.id) ? "Acknowledged" : "Acknowledge result"}
                  </button>
                ) : (
                  <p className="rounded-lg bg-emerald-500/10 px-2 py-1.5 text-[9px] text-emerald-700 dark:text-emerald-300">
                    This result is inside the reference range. No acknowledgement needed.
                  </p>
                )}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </aside>
      </div>

      {step === "signed" ? (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3 py-2"
        >
          <span className="grid size-7 place-items-center rounded-full bg-emerald-500 text-white">
            <ClipboardCheck className="size-3.5" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Results signed off
            </p>
            <p className="text-[10px] text-muted-foreground">
              {abnormal.length} abnormal result{abnormal.length === 1 ? "" : "s"} acknowledged by the
              reviewer. The report is ready to share.
            </p>
          </div>
        </motion.div>
      ) : null}

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          Abnormal results must be acknowledged before sign-off.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset review
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default LabResultsReview;
