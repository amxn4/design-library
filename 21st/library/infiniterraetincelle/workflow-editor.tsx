"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  Bell,
  Check,
  Circle,
  CircleDot,
  Clock3,
  GitBranch,
  Loader2,
  Minus,
  Play,
  Square,
  Zap,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type StepKind = "trigger" | "action" | "condition" | "delay" | "notify";
export type StepState = "idle" | "running" | "done" | "skipped";

export type WorkflowStep = {
  id: string;
  /** Step type, shown as a small label. */
  kind: StepKind;
  title: string;
  /** One-line description of what the step does. */
  detail: string;
  /** When true, the step is skipped if the latest condition resolved false. */
  skipWhenFalse?: boolean;
  /** Seconds used by a delay step. @default 5 */
  seconds?: number;
  /** Disabled steps stay visible and are skipped during a run. @default true */
  enabled?: boolean;
};

export type WorkflowEditorProps = React.ComponentProps<"div"> & {
  /** Ordered workflow steps. */
  steps: WorkflowStep[];
  /** Heading. @default "Workflow editor" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Condition result used by a simulated run. @default true */
  defaultConditionPasses?: boolean;
  /** Called when a simulated run finishes. */
  onRunComplete?: (summary: { done: number; skipped: number; elapsedMs: number }) => void;
};

const KIND: Record<
  StepKind,
  { label: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement>> }
> = {
  trigger: { label: "Trigger", icon: Zap },
  action: { label: "Action", icon: CircleDot },
  condition: { label: "Condition", icon: GitBranch },
  delay: { label: "Delay", icon: Clock3 },
  notify: { label: "Notify", icon: Bell },
};

const STATE_LABEL: Record<StepState, string> = {
  idle: "Queued",
  running: "Running",
  done: "Done",
  skipped: "Skipped",
};

function StateIcon({ state }: { state: StepState }) {
  if (state === "running") {
    return <Loader2 className="size-3.5 animate-spin text-primary motion-reduce:animate-none" aria-hidden="true" />;
  }
  if (state === "done") return <Check className="size-3.5 text-primary" aria-hidden="true" />;
  if (state === "skipped") return <Minus className="size-3.5 text-muted-foreground" aria-hidden="true" />;
  return <Circle className="size-3 text-muted-foreground" aria-hidden="true" />;
}

/**
 * A workflow run viewer. Steps are listed on a vertical rail and a simulated
 * run resolves them in order, including condition branching and disabled-step
 * skipping. Steps and their order are supplied through props; nothing is edited
 * here.
 *
 * @requires react, lucide-react
 */
export function WorkflowEditor({
  steps,
  title = "Workflow editor",
  description,
  defaultConditionPasses = true,
  onRunComplete,
  className,
  ...props
}: WorkflowEditorProps) {
  const [stepStates, setStepStates] = React.useState<Record<string, StepState>>({});
  const [runState, setRunState] = React.useState<"idle" | "running" | "done">("idle");
  const [conditionPasses, setConditionPasses] = React.useState(defaultConditionPasses);
  const timers = React.useRef<number[]>([]);
  const cancelled = React.useRef(false);
  const running = runState === "running";

  const clearTimers = React.useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);

  React.useEffect(() => () => clearTimers(), [clearTimers]);

  const resetRun = () => {
    setStepStates({});
    setRunState("idle");
  };

  const stop = () => {
    cancelled.current = true;
    clearTimers();
    setRunState("idle");
    setStepStates((current) => {
      const next = { ...current };
      for (const key of Object.keys(next)) if (next[key] === "running") next[key] = "idle";
      return next;
    });
  };

  const run = () => {
    if (running || steps.length === 0) return;
    clearTimers();
    cancelled.current = false;
    setRunState("running");
    setStepStates({});
    const started = Date.now();
    let doneCount = 0;
    let skippedCount = 0;
    let skippedBranch = false;

    const execute = (index: number) => {
      if (cancelled.current) return;
      const step = steps[index];
      if (!step) {
        setRunState("done");
        onRunComplete?.({ done: doneCount, skipped: skippedCount, elapsedMs: Date.now() - started });
        return;
      }
      if (step.enabled === false || (step.skipWhenFalse && skippedBranch)) {
        skippedCount += 1;
        setStepStates((current) => ({ ...current, [step.id]: "skipped" }));
        execute(index + 1);
        return;
      }
      setStepStates((current) => ({ ...current, [step.id]: "running" }));
      const delay = step.kind === "delay" ? Math.min(2000, (step.seconds ?? 5) * 120) : 420;
      const timer = window.setTimeout(() => {
        if (cancelled.current) return;
        doneCount += 1;
        setStepStates((current) => ({ ...current, [step.id]: "done" }));
        if (step.kind === "condition" && !conditionPasses) skippedBranch = true;
        execute(index + 1);
      }, delay);
      timers.current.push(timer);
    };
    execute(0);
  };

  const completed = steps.filter((step) => stepStates[step.id] === "done").length;
  const skipped = steps.filter((step) => stepStates[step.id] === "skipped").length;
  const progress = steps.length ? Math.round((completed / steps.length) * 100) : 0;

  return (
    <div
      data-slot="workflow-editor"
      data-step-count={steps.length}
      data-run={runState}
      data-completed={completed}
      data-skipped={skipped}
      className={cn(
        "flex w-full max-w-3xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 sm:flex-1">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          {description ? (
            <p className="mt-1 max-w-md text-sm leading-5 text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={conditionPasses}
            aria-label="Condition resolves true"
            disabled={running}
            onClick={() => {
              setConditionPasses((current) => !current);
              resetRun();
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              conditionPasses
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-background text-muted-foreground hover:bg-muted/60",
            )}
          >
            <span
              className={cn("size-1.5 rounded-full", conditionPasses ? "bg-primary" : "bg-muted-foreground")}
              aria-hidden="true"
            />
            Condition: {conditionPasses ? "true" : "false"}
          </button>
          {running ? (
            <button
              type="button"
              onClick={stop}
              className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Square className="size-3.5" aria-hidden="true" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={run}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Play className="size-3.5" aria-hidden="true" />
              Simulate
            </button>
          )}
        </div>
      </header>

      <div className="flex items-center gap-3">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label="Workflow progress"
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
          {completed} / {steps.length} done
          {skipped > 0 ? ` · ${skipped} skipped` : ""}
        </span>
      </div>

      <ol className="flex flex-col">
        {steps.map((step, index) => {
          const state = stepStates[step.id] ?? "idle";
          const meta = KIND[step.kind];
          const Icon = meta.icon;
          const isLast = index === steps.length - 1;
          return (
            <li key={step.id} className="flex gap-3">
              <div className="flex w-7 shrink-0 flex-col items-center">
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors",
                    state === "running" && "border-primary bg-primary/10 text-primary",
                    state === "done" && "border-primary/60 bg-primary/10 text-primary",
                    state === "skipped" && "border-dashed border-border bg-muted/40 text-muted-foreground",
                    state === "idle" && "border-border bg-background text-muted-foreground",
                  )}
                >
                  <StateIcon state={state} />
                </span>
                {!isLast ? (
                  <span
                    className={cn("mt-1 w-px flex-1", state === "done" ? "bg-primary/40" : "bg-border")}
                    aria-hidden="true"
                  />
                ) : null}
              </div>
              <div className={cn("min-w-0 flex-1", isLast ? "pb-0" : "pb-5")}>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="break-words text-sm font-medium">{step.title}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Icon className="size-3.5" aria-hidden="true" />
                    {meta.label}
                  </span>
                  {step.enabled === false ? (
                    <span className="text-xs text-muted-foreground">Paused</span>
                  ) : null}
                  <span className="sr-only">{STATE_LABEL[state]}</span>
                </div>
                <p className="mt-0.5 text-sm leading-5 text-muted-foreground">{step.detail}</p>
                {step.kind === "delay" ? (
                  <p className="mt-1 text-xs text-muted-foreground">{step.seconds ?? 5} second delay</p>
                ) : null}
                {step.kind === "condition" ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Guarded steps are skipped when the condition is false.
                  </p>
                ) : null}
                {step.skipWhenFalse && step.kind !== "condition" ? (
                  <p className="mt-1 text-xs text-muted-foreground">Runs only when the condition is true.</p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="text-xs text-muted-foreground">
        {runState === "running"
          ? "Resolving the steps in order…"
          : runState === "done"
            ? "Simulation complete. Flip the condition and run again to try the other branch."
            : "Run the simulation to see each step resolve in order."}
      </p>
      <p className="sr-only" aria-live="polite">
        {runState === "done" ? `Simulation finished with ${completed} done and ${skipped} skipped.` : ""}
      </p>
    </div>
  );
}

export default WorkflowEditor;
