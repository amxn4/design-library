"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { Check, Target } from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type Confidence = "high" | "medium" | "low";

export type KeyResult = {
  id: string;
  title: string;
  current: number;
  target: number;
  /** Unit shown after the values, e.g. "%" or "accounts". */
  unit: string;
};

export type Objective = {
  id: string;
  title: string;
  owner: string;
  /** Quarter this objective belongs to. */
  quarter: string;
  keyResults: KeyResult[];
  confidence: Confidence;
};

export type OkrTrackerProps = React.ComponentProps<"div"> & {
  /** Objectives across all quarters. */
  objectives: Objective[];
  /** Quarter tabs, in display order. */
  quarters: string[];
  /** Heading. @default "Quarterly objectives" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Quarter shown on first render. Defaults to the first quarter. */
  defaultQuarter?: string;
  /** Objective selected on first render. Defaults to the first in the quarter. */
  defaultSelectedId?: string;
  /** Called when a check-in is saved. */
  onCheckIn?: (objectiveId: string, values: Record<string, number>) => void;
};

const STATUS: Record<Confidence, { label: string; dot: string; bar: string; pill: string }> = {
  high: { label: "On track", dot: "bg-primary", bar: "bg-primary", pill: "border-primary/30 bg-primary/10 text-primary" },
  medium: { label: "At risk", dot: "bg-chart-4", bar: "bg-chart-4", pill: "border-chart-4/30 bg-chart-4/10 text-chart-4" },
  low: { label: "Off track", dot: "bg-destructive", bar: "bg-destructive", pill: "border-destructive/30 bg-destructive/10 text-destructive" },
};

const RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function progressOf(objective: Objective): number {
  if (objective.keyResults.length === 0) return 0;
  const total = objective.keyResults.reduce(
    (sum, keyResult) => sum + Math.min(100, (keyResult.current / Math.max(1, keyResult.target)) * 100),
    0,
  );
  return Math.round(total / objective.keyResults.length);
}

function statusOf(objective: Objective): Confidence {
  const progress = progressOf(objective);
  if (objective.confidence === "low" || progress < 35) return "low";
  if (objective.confidence === "medium" || progress < 70) return "medium";
  return "high";
}

function StatusBadge({ confidence }: { confidence: Confidence }) {
  const { label, dot, pill } = STATUS[confidence];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium", pill)}>
      <span className={cn("size-1.5 rounded-full", dot)} aria-hidden="true" />
      {label}
    </span>
  );
}

/**
 * A quarterly OKR tracker. Quarter tabs filter a list of objectives; the
 * selected objective shows its key results and an inline, slider-based
 * check-in that is saved locally and reported through `onCheckIn`. Objectives
 * and quarters are supplied through props.
 *
 * @requires react, lucide-react
 */
export function OkrTracker({
  objectives: initialObjectives,
  quarters,
  title = "Quarterly objectives",
  description,
  defaultQuarter,
  defaultSelectedId,
  onCheckIn,
  className,
  ...props
}: OkrTrackerProps) {
  const [objectives, setObjectives] = React.useState<Objective[]>(initialObjectives);
  const [quarter, setQuarter] = React.useState(
    defaultQuarter && quarters.includes(defaultQuarter) ? defaultQuarter : (quarters[0] ?? ""),
  );
  const [selectedId, setSelectedId] = React.useState<string | null>(
    defaultSelectedId ?? initialObjectives[0]?.id ?? null,
  );
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState<Record<string, number>>({});
  const [announcement, setAnnouncement] = React.useState("");
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const panelId = React.useId();

  const quarterObjectives = objectives.filter((objective) => objective.quarter === quarter);
  const selected =
    quarterObjectives.find((objective) => objective.id === selectedId) ?? quarterObjectives[0] ?? null;
  const overall = quarterObjectives.length
    ? Math.round(quarterObjectives.reduce((sum, objective) => sum + progressOf(objective), 0) / quarterObjectives.length)
    : 0;

  const switchQuarter = (next: string) => {
    setQuarter(next);
    setSelectedId(objectives.find((objective) => objective.quarter === next)?.id ?? null);
    setEditing(false);
    setAnnouncement("");
  };

  const onTabKey = (event: React.KeyboardEvent, index: number) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = quarters.length - 1;
    else if (event.key === "ArrowRight") next = (index + 1) % quarters.length;
    else next = (index - 1 + quarters.length) % quarters.length;
    const target = quarters[next];
    if (!target) return;
    switchQuarter(target);
    tabRefs.current.get(target)?.focus();
  };

  const startCheckIn = () => {
    if (!selected) return;
    setDraft(Object.fromEntries(selected.keyResults.map((keyResult) => [keyResult.id, keyResult.current])));
    setAnnouncement("");
    setEditing(true);
  };

  const saveCheckIn = () => {
    if (!selected) return;
    const next: Objective = {
      ...selected,
      keyResults: selected.keyResults.map((keyResult) => ({
        ...keyResult,
        current: Math.max(0, draft[keyResult.id] ?? keyResult.current),
      })),
    };
    setObjectives((current) => current.map((objective) => (objective.id === selected.id ? next : objective)));
    onCheckIn?.(next.id, Object.fromEntries(next.keyResults.map((keyResult) => [keyResult.id, keyResult.current])));
    setEditing(false);
    setAnnouncement(`Check-in saved for ${next.title}.`);
  };

  return (
    <div
      data-slot="okr-tracker"
      data-quarter={quarter}
      data-progress={overall}
      data-status={selected ? statusOf(selected) : "high"}
      data-editing={editing ? "true" : "false"}
      className={cn("flex w-full max-w-3xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6", className)}
      {...props}
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Target className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            {description ? <p className="mt-1 max-w-md text-sm leading-5 text-muted-foreground">{description}</p> : null}
          </div>
        </div>
        <div role="tablist" aria-label="Quarter" className="flex self-start rounded-lg border bg-muted/40 p-0.5">
          {quarters.map((entry, index) => {
            const active = quarter === entry;
            return (
              <button
                key={entry}
                ref={(node) => {
                  if (node) tabRefs.current.set(entry, node);
                  else tabRefs.current.delete(entry);
                }}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={panelId}
                tabIndex={active ? 0 : -1}
                onClick={() => switchQuarter(entry)}
                onKeyDown={(event) => onTabKey(event, index)}
                className={cn(
                  "rounded-md px-2.5 py-1 text-sm font-medium transition-colors",
                  RING,
                  active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {entry}
              </button>
            );
          })}
        </div>
      </header>

      <div role="tabpanel" id={panelId} aria-label={`${quarter} objectives`} tabIndex={0} className={cn("flex flex-col gap-4", RING)}>
        <section aria-label="Overall progress" className="rounded-xl border bg-background p-4">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">Overall progress</p>
              <p className="text-xs text-muted-foreground">
                {quarterObjectives.length} {quarterObjectives.length === 1 ? "objective" : "objectives"} this quarter
              </p>
            </div>
            <p className="shrink-0 text-2xl font-semibold tabular-nums tracking-[-0.02em]">{overall}%</p>
          </div>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overall} aria-label="Overall OKR progress" className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none" style={{ width: `${overall}%` }} />
          </div>
          <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            {(["high", "medium", "low"] as Confidence[]).map((key) => (
              <div key={key} className="inline-flex items-center gap-1.5">
                <span className={cn("size-1.5 rounded-full", STATUS[key].dot)} aria-hidden="true" />
                <dt className="text-muted-foreground">{STATUS[key].label}</dt>
                <dd className="font-semibold tabular-nums text-foreground">
                  {quarterObjectives.filter((objective) => statusOf(objective) === key).length}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <section aria-label="Objective list" className="min-w-0">
            <h3 className="mb-2 text-sm font-semibold">Objectives</h3>
            <ul className="flex flex-col gap-2">
              {quarterObjectives.map((objective) => {
                const progress = progressOf(objective);
                const status = statusOf(objective);
                const active = selected?.id === objective.id;
                return (
                  <li key={objective.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(objective.id);
                        setEditing(false);
                        setAnnouncement("");
                      }}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "w-full rounded-xl border p-3 text-left transition-colors",
                        RING,
                        active ? "border-primary/40 bg-primary/5" : "border-border bg-background hover:bg-muted/40",
                      )}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="min-w-0">
                          <span className="block break-words text-sm font-semibold">{objective.title}</span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {objective.owner} · {objective.keyResults.length} key results
                          </span>
                        </span>
                        <StatusBadge confidence={status} />
                      </span>
                      <span className="mt-2 flex items-center gap-2">
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                          <span
                            className={cn("block h-full rounded-full transition-[width] motion-reduce:transition-none", STATUS[status].bar)}
                            style={{ width: `${progress}%` }}
                          />
                        </span>
                        <span className="shrink-0 text-xs font-semibold tabular-nums">{progress}%</span>
                      </span>
                    </button>
                  </li>
                );
              })}
              {quarterObjectives.length === 0 ? (
                <li className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
                  No objective in this quarter.
                </li>
              ) : null}
            </ul>
          </section>

          <section aria-label="Objective detail" className="min-w-0 overflow-hidden rounded-xl border bg-background">
            {selected ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <StatusBadge confidence={statusOf(selected)} />
                    <h3 className="mt-2 break-words text-base font-semibold">{selected.title}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">{selected.quarter} · {selected.owner}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-2xl font-semibold tabular-nums tracking-[-0.02em]">{progressOf(selected)}%</p>
                    <p className="text-xs text-muted-foreground">objective progress</p>
                  </div>
                </div>

                <ul className="divide-y border-t">
                  {selected.keyResults.map((keyResult) => {
                    const value = editing ? (draft[keyResult.id] ?? keyResult.current) : keyResult.current;
                    const percent = Math.min(100, (value / Math.max(1, keyResult.target)) * 100);
                    const tone = percent >= 70 ? STATUS.high.bar : percent >= 35 ? STATUS.medium.bar : STATUS.low.bar;
                    return (
                      <li key={keyResult.id} className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-medium">{keyResult.title}</p>
                          <span className="shrink-0 text-sm font-semibold tabular-nums">
                            {value} / {keyResult.target} {keyResult.unit}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                          <div className={cn("h-full rounded-full transition-[width] motion-reduce:transition-none", tone)} style={{ width: `${percent}%` }} />
                        </div>
                        {editing ? (
                          <input
                            type="range"
                            min={0}
                            max={keyResult.target}
                            value={value}
                            aria-label={`Current value for ${keyResult.title}`}
                            aria-valuetext={`${value} of ${keyResult.target} ${keyResult.unit}`}
                            onChange={(event) => setDraft((current) => ({ ...current, [keyResult.id]: Number(event.target.value) }))}
                            className={cn("mt-3 h-2 w-full cursor-pointer accent-primary", RING)}
                          />
                        ) : null}
                      </li>
                    );
                  })}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t p-4">
                  <p className={cn("text-muted-foreground", editing ? "text-xs" : "text-sm")}>
                    {editing ? "Adjust each key result, then save." : "Update every key result together."}
                  </p>
                  <div className="flex items-center gap-1.5">
                    {editing ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(false);
                          setAnnouncement("");
                        }}
                        className={cn("rounded-lg border px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", RING)}
                      >
                        Cancel
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={editing ? saveCheckIn : startCheckIn}
                      className={cn("inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-offset-2 focus-visible:ring-offset-background", RING)}
                    >
                      {editing ? <Check className="size-3.5" aria-hidden="true" /> : null}
                      {editing ? "Save check-in" : "Check in"}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="grid h-56 place-items-center p-4 text-center text-sm text-muted-foreground">
                Pick an objective to inspect its key results.
              </div>
            )}
          </section>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default OkrTracker;
