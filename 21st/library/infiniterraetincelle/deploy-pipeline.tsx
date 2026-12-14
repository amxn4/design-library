"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { Check, Circle, Loader2, Play, RotateCcw, Square, Terminal, X } from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type StageState = "idle" | "running" | "success" | "failed";

export type PipelineStage = {
  id: string;
  name: string;
  /** One-line explanation shown when the stage fails. */
  description?: string;
  /** Human estimate shown next to the status, e.g. "~40s". */
  estimate?: string;
};

export type LogLine = {
  id: string;
  level: "info" | "success" | "warn" | "error";
  text: string;
};

export type DeployPipelineProps = React.ComponentProps<"div"> & {
  /** Stages run in order. */
  stages: PipelineStage[];
  /** Heading. @default "Deployment pipeline" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Stage id that fails during a run, or null to always succeed. @default null */
  failAt?: string | null;
  /** Version label shown when a run succeeds. Empty shows a neutral message. @default "" */
  nextVersion?: string;
  /** Stage states shown on first render. */
  initialStageStates?: Record<string, StageState>;
  /** Failed stage highlighted on first render. */
  initialFailedAt?: string | null;
  /** Log lines shown on first render. */
  initialLogs?: LogLine[];
  /** Environment name appended to the stage count. @default "" */
  environment?: string;
  /** Called when a simulated deployment succeeds. */
  onDeploy?: (environment: string, version: string) => void;
};

const STATE_LABEL: Record<StageState, string> = {
  idle: "Queued",
  running: "Running",
  success: "Success",
  failed: "Failed",
};

const LOG_STYLE: Record<LogLine["level"], string> = {
  info: "text-muted-foreground",
  success: "text-primary",
  warn: "text-chart-4",
  error: "text-destructive",
};

const LOG_GLYPH: Record<LogLine["level"], string> = {
  info: "›",
  success: "✓",
  warn: "!",
  error: "×",
};

function StageIcon({ state, index }: { state: StageState; index: number }) {
  if (state === "success") return <Check className="size-3.5" aria-hidden="true" />;
  if (state === "failed") return <X className="size-3.5" aria-hidden="true" />;
  if (state === "running") {
    return <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />;
  }
  return (
    <span className="tabular-nums" aria-hidden="true">
      {index + 1}
    </span>
  );
}

/**
 * A deployment pipeline with an ordered stage rail, a simulated run and cancel,
 * a live deploy log, retry after failure and a success message. Stages and
 * their initial state come from props; a run only simulates the transitions.
 *
 * @requires react, lucide-react
 */
export function DeployPipeline({
  stages,
  title = "Deployment pipeline",
  description,
  failAt = null,
  nextVersion = "",
  initialStageStates,
  initialFailedAt = null,
  initialLogs,
  environment = "",
  onDeploy,
  className,
  ...props
}: DeployPipelineProps) {
  const [stageStates, setStageStates] = React.useState<Record<string, StageState>>(() =>
    Object.fromEntries(stages.map((stage) => [stage.id, initialStageStates?.[stage.id] ?? "idle"])),
  );
  const [logs, setLogs] = React.useState<LogLine[]>(() => initialLogs ?? []);
  const [running, setRunning] = React.useState(false);
  const [failedAt, setFailedAt] = React.useState<string | null>(initialFailedAt);
  const [announcement, setAnnouncement] = React.useState("");
  const timers = React.useRef<number[]>([]);
  const cancelled = React.useRef(false);

  const clearTimers = React.useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);

  React.useEffect(() => () => clearTimers(), [clearTimers]);

  const appendLog = (level: LogLine["level"], text: string) => {
    setLogs((current) => [
      ...current,
      { id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, level, text },
    ]);
  };

  const overall: StageState = running
    ? "running"
    : failedAt
      ? "failed"
      : stages.length > 0 && stages.every((stage) => stageStates[stage.id] === "success")
        ? "success"
        : "idle";

  const failedIndex = failedAt ? stages.findIndex((stage) => stage.id === failedAt) : -1;
  const failedStage = failedIndex >= 0 ? stages[failedIndex] : undefined;
  const liveMessage = nextVersion ? `Deployment live as ${nextVersion}` : "Deployment live";

  const startRun = (from = 0, shouldFail = failAt !== null) => {
    if (stages.length === 0) return;
    clearTimers();
    cancelled.current = false;
    setRunning(true);
    setFailedAt(null);
    setAnnouncement("");
    setStageStates((current) => {
      const next = { ...current };
      stages.forEach((stage, index) => {
        if (index >= from) next[stage.id] = "idle";
      });
      return next;
    });
    if (from === 0) {
      setLogs([]);
      appendLog("info", "Preparing a deployment from the current branch.");
    } else {
      appendLog("warn", `Retrying from ${stages[from]?.name ?? "the failed stage"}.`);
    }

    const runStage = (index: number) => {
      if (cancelled.current) return;
      const stage = stages[index];
      if (!stage) {
        setRunning(false);
        setAnnouncement(nextVersion ? `Deployment live as ${nextVersion}.` : "Deployment live.");
        appendLog("success", nextVersion ? `Deployment live as ${nextVersion}.` : "Deployment live.");
        onDeploy?.(environment, nextVersion);
        return;
      }
      setStageStates((current) => ({ ...current, [stage.id]: "running" }));
      appendLog("info", `${stage.name} started.`);
      const willFail = shouldFail && stage.id === failAt;
      const timer = window.setTimeout(() => {
        if (cancelled.current) return;
        if (willFail) {
          setStageStates((current) => ({ ...current, [stage.id]: "failed" }));
          setFailedAt(stage.id);
          setRunning(false);
          setAnnouncement(`${stage.name} failed. The deployment has stopped.`);
          appendLog("error", `${stage.name} failed. The deployment has stopped.`);
          return;
        }
        setStageStates((current) => ({ ...current, [stage.id]: "success" }));
        appendLog("success", `${stage.name} passed.`);
        runStage(index + 1);
      }, 560);
      timers.current.push(timer);
    };
    runStage(from);
  };

  const cancel = () => {
    cancelled.current = true;
    clearTimers();
    setRunning(false);
    setStageStates((current) => {
      const next = { ...current };
      for (const key of Object.keys(next)) if (next[key] === "running") next[key] = "idle";
      return next;
    });
    setAnnouncement("Deployment cancelled before completion.");
    appendLog("warn", "Deployment cancelled before completion.");
  };

  return (
    <div
      data-slot="deploy-pipeline"
      data-status={overall}
      className={cn(
        "flex w-full max-w-3xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          {description ? (
            <p className="mt-1 max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          ) : null}
          <p className="mt-1 text-xs text-muted-foreground">
            {stages.length} {stages.length === 1 ? "stage" : "stages"}
            {environment ? ` · ${environment}` : ""}
          </p>
        </div>
        {stages.length > 0 ? (
          running ? (
            <button
              type="button"
              onClick={cancel}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-1.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Square className="size-3.5" aria-hidden="true" />
              Cancel run
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startRun(0)}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Play className="size-3.5" aria-hidden="true" />
              Run deployment
            </button>
          )
        ) : null}
      </header>

      {stages.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
          No stages configured.
        </p>
      ) : (
        <ol
          aria-label="Pipeline stages"
          className="grid divide-y overflow-hidden rounded-xl border bg-background sm:auto-cols-fr sm:grid-flow-col sm:divide-x sm:divide-y-0"
        >
          {stages.map((stage, index) => {
            const state = stageStates[stage.id] ?? "idle";
            return (
              <li
                key={stage.id}
                data-state={state}
                className={cn(
                  "flex items-center gap-2.5 p-3 sm:flex-col sm:items-start sm:gap-1.5",
                  state === "success" && "bg-primary/5",
                  state === "failed" && "bg-destructive/5",
                  state === "running" && "bg-primary/5",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold",
                    state === "success" && "border-primary/30 bg-primary/10 text-primary",
                    state === "failed" && "border-destructive/40 bg-destructive/10 text-destructive",
                    state === "running" && "border-primary/40 bg-primary/10 text-primary",
                    state === "idle" && "border-border bg-muted/40 text-muted-foreground",
                  )}
                >
                  <StageIcon state={state} index={index} />
                </span>
                <span className="min-w-0">
                  <span className="block break-words text-sm font-medium leading-5">{stage.name}</span>
                  <span className="flex flex-wrap items-center gap-x-1 text-xs">
                    <span
                      className={cn(
                        "font-medium",
                        state === "failed"
                          ? "text-destructive"
                          : state === "success" || state === "running"
                            ? "text-primary"
                            : "text-muted-foreground",
                      )}
                    >
                      {STATE_LABEL[state]}
                    </span>
                    {stage.estimate ? (
                      <span className="text-muted-foreground">· {stage.estimate}</span>
                    ) : null}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {failedAt ? (
        <div className="flex flex-col gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-destructive">
              {failedStage?.name ?? "A stage"} failed
            </p>
            {failedStage?.description ? (
              <p className="mt-0.5 break-words text-sm leading-5 text-muted-foreground">
                {failedStage.description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => startRun(Math.max(0, failedIndex), false)}
            className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg border bg-background px-2.5 py-1.5 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Retry from {failedStage?.name ?? "failed stage"}
          </button>
        </div>
      ) : overall === "success" ? (
        <div className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm font-medium text-primary">
          <Check className="size-4 shrink-0" aria-hidden="true" />
          {liveMessage}
        </div>
      ) : null}

      <section aria-label="Deploy log" className="overflow-hidden rounded-xl border bg-background">
        <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
          <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold">
            <Terminal className="size-4 text-muted-foreground" aria-hidden="true" />
            Deploy log
          </h3>
          <span className="text-xs text-muted-foreground">{logs.length} lines</span>
        </div>
        <div className="p-3 font-mono text-sm leading-6">
          {logs.length === 0 ? (
            <p className="font-sans text-sm text-muted-foreground">
              Run a deployment to see each stage report in order.
            </p>
          ) : (
            <ul className="space-y-1">
              {logs.map((line) => (
                <li key={line.id} className={cn("flex gap-1.5", LOG_STYLE[line.level])}>
                  <span className="shrink-0 select-none opacity-70" aria-hidden="true">
                    {LOG_GLYPH[line.level]}
                  </span>
                  <span className="break-words">{line.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default DeployPipeline;
