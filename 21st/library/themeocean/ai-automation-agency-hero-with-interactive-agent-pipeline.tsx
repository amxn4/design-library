// This is file of your component
// You can use any dependencies from npm; we import them automatically in package.json

"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue, useReducedMotion } from "framer-motion";
import { Activity, ArrowRight, Check, Play, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";



/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface WorkflowStep {
  id: string;
  label: string;
  /** Usually a lucide-react icon. */
  icon: React.ReactNode;
  /** Lines written to the log while this step runs. */
  logs: string[];
}

export interface Metric {
  value: string;
  label: string;
}

export interface ComponentProps {
  badge: string;
  /** Wrap a phrase in [[double brackets]] to give it the highlight colour. */
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  secondaryCtaLabel?: string;
  onPrimaryCtaClick?: () => void;
  onSecondaryCtaClick?: () => void;
  metrics: Metric[];
  workflowSteps: WorkflowStep[];
  /** Heading of the pipeline card. */
  pipelineTitle?: string;
  className?: string;
}

type NodeStatus = "pending" | "active" | "done";
type RunState = "idle" | "running" | "complete";

interface LogEntry {
  id: number;
  time: number;
  step: string;
  text: string;
}

// Width of one node column. The travelling packet is placed with this number.
const NODE_W = 76;



/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const seconds = (ms: number) => (ms / 1000).toFixed(1) + "s";

// Splits the title into plain text and [[highlighted]] parts
function renderTitle(title: string) {
  return title
    .split(/(\[\[.+?\]\])/g)
    .filter(Boolean)
    .map((part, i) =>
      part.startsWith("[[") && part.endsWith("]]") ? (
        <span key={i} className="bg-gradient-to-r from-primary to-sky-500 bg-clip-text text-transparent">
          {part.slice(2, -2)}
        </span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );
}



/* ------------------------------------------------------------------ */
/* Pieces of the pipeline                                              */
/* ------------------------------------------------------------------ */

function Connector({ state, reduced }: { state: "idle" | "travel" | "done"; reduced: boolean }) {
  return (
    <svg className="mt-[27px] h-2 min-w-6 flex-1" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true">
      {/* Resting dashed line */}
      <line x1="0" y1="2" x2="100" y2="2" strokeWidth="2" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" className="stroke-border" />

      {/* Colour that fills in as the packet passes */}
      {state === "travel" && (
        <motion.line
          x1="0"
          y1="2"
          x2="100"
          y2="2"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-primary"
          animate={reduced ? undefined : { strokeDashoffset: [0, -16] }}
          transition={{ duration: 0.6, repeat: Infinity, ease: "linear" }}
        />
      )}
      {state === "done" && <line x1="0" y1="2" x2="100" y2="2" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-primary" />}
    </svg>
  );
}

function Node({ step, status, reduced }: { step: WorkflowStep; status: NodeStatus; reduced: boolean }) {
  return (
    <div style={{ width: NODE_W }} className="flex shrink-0 flex-col items-center gap-2 text-center">
      <div className="relative size-14">
        {/* Ring that pulses while the node is working */}
        {status === "active" && (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-2xl border-2 border-primary"
            initial={{ scale: 1, opacity: 0.8 }}
            animate={reduced ? { scale: 1, opacity: 0.8 } : { scale: [1, 1.4], opacity: [0.8, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }}
          />
        )}

        <motion.div
          animate={{ scale: status === "active" && !reduced ? 1.06 : 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          className={cn(
            "relative grid size-full place-items-center rounded-2xl border transition-colors duration-300 [&>svg]:size-6",
            status === "pending" && "border-border bg-muted text-muted-foreground",
            status === "active" && "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/30",
            status === "done" && "border-primary/40 bg-primary/10 text-primary"
          )}
        >
          {step.icon}
        </motion.div>

        {/* Small tick when the step is finished */}
        <AnimatePresence>
          {status === "done" && (
            <motion.span
              initial={reduced ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 20 }}
              className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-emerald-500 text-white ring-2 ring-card"
            >
              <Check className="size-3" strokeWidth={3.5} aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div>
        <p className="text-xs font-semibold leading-4">{step.label}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">{status === "pending" ? "Queued" : status === "active" ? "Running" : "Done"}</p>
      </div>
    </div>
  );
}



/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function Component({
  badge,
  title,
  subtitle,
  primaryCtaLabel,
  secondaryCtaLabel,
  onPrimaryCtaClick,
  onSecondaryCtaClick,
  metrics,
  workflowSteps,
  pipelineTitle = "Live Agent Pipeline",
  className,
}: ComponentProps) {
  const reduced = !!useReducedMotion();
  const count = workflowSteps.length;

  const [runState, setRunState] = React.useState<RunState>("idle");
  const [statuses, setStatuses] = React.useState<NodeStatus[]>(() => workflowSteps.map(() => "pending"));
  const [travelling, setTravelling] = React.useState<number | null>(null);
  const [logs, setLogs] = React.useState<LogEntry[]>([]);
  const [elapsed, setElapsed] = React.useState(0);

  // Packet position, 0 (first node) to 1 (last node)
  const progress = useMotionValue(0);
  const packetLeft = useMotionTemplate`calc(${NODE_W / 2}px + (100% - ${NODE_W}px) * ${progress})`;

  // Each run gets a number, so an old run stops writing when a new one starts or the page closes
  const runId = React.useRef(0);
  const logBox = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => () => void (runId.current += 1), []);

  // Keep the newest log line in view without scrolling the whole page
  React.useEffect(() => {
    const box = logBox.current;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: reduced ? "auto" : "smooth" });
  }, [logs, reduced]);

  const simulate = async () => {
    if (runState === "running" || count === 0) return;
    const id = ++runId.current;
    const alive = () => runId.current === id;
    const started = performance.now();
    let nextLogId = 0;

    const log = (step: string, text: string) => setLogs((l) => [...l, { id: nextLogId++, time: performance.now() - started, step, text }]);
    const pause = (ms: number) => sleep(reduced ? Math.min(ms, 220) : ms);

    setRunState("running");
    setStatuses(workflowSteps.map(() => "pending"));
    setTravelling(null);
    setLogs([]);
    setElapsed(0);
    progress.set(0);

    log("system", "Workflow triggered");
    await pause(450);

    for (let i = 0; i < count; i++) {
      if (!alive()) return;

      // The packet moves from the last node to this one
      if (i > 0) {
        setTravelling(i - 1);
        await animate(progress, i / (count - 1), { duration: reduced ? 0 : 0.95, ease: "easeInOut" });
        if (!alive()) return;
        setTravelling(null);
      }

      const step = workflowSteps[i];
      setStatuses((s) => s.map((v, k) => (k === i ? "active" : v)));

      for (const line of step.logs) {
        log(step.label, line);
        await pause(650);
        if (!alive()) return;
      }

      setStatuses((s) => s.map((v, k) => (k === i ? "done" : v)));
      await pause(200);
    }

    if (!alive()) return;
    const total = performance.now() - started;
    log("system", "Workflow completed in " + seconds(total));
    setElapsed(total);
    setRunState("complete");
  };

  // Content rises into place on load
  const rise = (delay: number) =>
    reduced
      ? {}
      : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const } };

  const buttonLabel = runState === "running" ? "Running…" : runState === "complete" ? "Run again" : "Simulate Workflow";

  return (
    <section className={cn("relative isolate w-full overflow-hidden bg-background text-foreground", className)}>
      {/* Grid and glow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border)/0.5)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.5)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_80%_60%_at_60%_30%,black,transparent)]" />
        <div className="absolute -right-24 top-10 size-[28rem] rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -left-24 bottom-0 size-80 rounded-full bg-sky-500/10 blur-3xl" />
      </div>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
        {/* ---------------- Left: copy ---------------- */}
        <div>
          <motion.span {...rise(0)} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium shadow-sm">
            <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
            {badge}
          </motion.span>

          <motion.h1 {...rise(0.08)} className="mt-6 text-[2.5rem] font-semibold leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
            {renderTitle(title)}
          </motion.h1>

          <motion.p {...rise(0.16)} className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            {subtitle}
          </motion.p>

          <motion.div {...rise(0.24)} className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPrimaryCtaClick}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-shadow hover:shadow-xl hover:shadow-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {primaryCtaLabel}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
            {secondaryCtaLabel && (
              <button
                type="button"
                onClick={onSecondaryCtaClick}
                className="inline-flex h-12 items-center rounded-full border border-border bg-card px-6 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {secondaryCtaLabel}
              </button>
            )}
          </motion.div>

          {/* Key numbers */}
          <motion.dl {...rise(0.32)} className="mt-10 grid max-w-xl grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-card/70 backdrop-blur">
            {metrics.map((m) => (
              <div key={m.label} className="px-3 py-4 text-center sm:px-5 sm:text-left">
                <dt className="sr-only">{m.label}</dt>
                <dd className="text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl">{m.value}</dd>
                <p className="mt-1 text-xs leading-4 text-muted-foreground" aria-hidden="true">
                  {m.label}
                </p>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* ---------------- Right: live pipeline ---------------- */}
        <motion.div
          {...rise(0.2)}
          className="rounded-3xl border border-border bg-card p-4 shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.6),0_30px_60px_-24px_hsl(240_10%_4%/0.3)] dark:shadow-[inset_0_1px_0_0_hsl(0_0%_100%/0.08),0_30px_60px_-20px_rgb(0_0_0/0.7)] sm:p-5"
        >
          {/* Card header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <Activity className="size-4" aria-hidden="true" />
              </span>
              <h2 className="truncate text-sm font-semibold">{pipelineTitle}</h2>
            </div>

            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
                runState === "running" && "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
                runState === "complete" && "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                runState === "idle" && "border-border bg-muted text-muted-foreground"
              )}
            >
              <span className={cn("size-1.5 rounded-full", runState === "running" ? "animate-pulse bg-amber-500" : runState === "complete" ? "bg-emerald-500" : "bg-muted-foreground/60")} />
              {runState === "running" ? "Running" : runState === "complete" ? "Done in " + seconds(elapsed) : "Idle"}
            </span>
          </div>

          {/* Nodes, connectors and the data packet */}
          <div className="relative mt-6 flex items-start px-1 pb-1">
            {workflowSteps.map((step, i) => (
              <React.Fragment key={step.id}>
                <Node step={step} status={statuses[i] ?? "pending"} reduced={reduced} />
                {i < count - 1 && <Connector state={statuses[i + 1] !== "pending" ? "done" : travelling === i ? "travel" : "idle"} reduced={reduced} />}
              </React.Fragment>
            ))}

            <motion.span
              aria-hidden="true"
              style={{ left: packetLeft }}
              animate={{ opacity: runState === "running" ? 1 : 0, scale: runState === "running" ? 1 : 0.4 }}
              transition={{ duration: reduced ? 0 : 0.25 }}
              className="pointer-events-none absolute top-[28px] -ml-2 size-4 rounded-full bg-primary shadow-[0_0_0_4px_hsl(var(--primary)/0.2),0_0_18px_hsl(var(--primary)/0.8)]"
            />
          </div>

          {/* Execution log */}
          <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-muted/50">
            <div className="flex items-center justify-between border-b border-border px-3 py-2 text-[11px] font-medium text-muted-foreground">
              <span>Execution log</span>
              <span className="tabular-nums">{logs.length} events</span>
            </div>

            <div ref={logBox} role="log" aria-live="polite" aria-label="Execution log" className="h-40 overflow-y-auto px-3 py-2.5 font-mono text-xs leading-5">
              {logs.length === 0 && <p className="text-muted-foreground">Press “Simulate Workflow” to run the pipeline.</p>}
              <AnimatePresence initial={false}>
                {logs.map((entry) => (
                  <motion.p
                    key={entry.id}
                    initial={reduced ? false : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: reduced ? 0 : 0.25 }}
                    className="flex gap-2"
                  >
                    <span className="shrink-0 tabular-nums text-muted-foreground">+{seconds(entry.time)}</span>
                    <span className={cn("shrink-0 font-semibold", entry.step === "system" ? "text-muted-foreground" : "text-primary")}>{entry.step}</span>
                    <span className="min-w-0 text-foreground/90">{entry.text}</span>
                  </motion.p>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <button
            type="button"
            onClick={simulate}
            disabled={runState === "running" || count === 0}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-60"
          >
            {runState === "complete" ? <RotateCcw className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
            {buttonLabel}
          </button>
        </motion.div>
      </div>
    </section>
  );
}

export default Component;
