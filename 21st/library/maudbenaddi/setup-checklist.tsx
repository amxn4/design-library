"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, ArrowRight, Check, ChevronDown, Loader2, Lock, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * SetupChecklist
 *
 * A "get started" checklist that lands already partly done (endowed progress:
 * people finish what they feel they have already started). A compact card of
 * steps, each an accordion row with a one-line why and an action button, sits
 * next to a big progress ring with a line of encouragement that changes as the
 * ring fills. When the last step is done, a small burst of confetti goes off
 * (skipped under reduced motion) and the ring hands over to the first real
 * task, so the checklist ends on work, not on a tour.
 *
 * A step can wait for another one (`requires`, shown locked with its reason)
 * and its action can be async: a promise shows a loading row, a rejection
 * shows the error and a retry.
 */

export interface SetupStep {
  /** what to do, short and imperative */
  title: string;
  /** one line on why it matters, shown when the row is open */
  description: string;
  /** the action button's label */
  cta: string;
  /** already done when the checklist lands */
  done?: boolean;
  /** shows an "Optional" badge; still counts towards progress */
  optional?: boolean;
  /** index of a step that must be done first; the button stays disabled until then */
  requires?: number;
  /** what the button does; return a promise for a loading state, reject it to show an error */
  onAction?: () => void | Promise<void>;
  /** label shown on the button while the action runs */
  pendingLabel?: string;
}

export interface SetupNextTask {
  /** the first real task, e.g. "Ship your first preview" */
  title: string;
  /** one line on what it is */
  description?: string;
  /** a small heading above it */
  eyebrow?: string;
  /** its button label */
  cta: string;
  /** what the button does */
  onClick?: () => void;
}

export interface SetupChecklistProps {
  /** the card's heading */
  title?: string;
  /** a line under the heading */
  subtitle?: string;
  /** the steps, in order */
  steps: SetupStep[];
  /** called once, when every step is done */
  onComplete?: () => void;
  /** ring, checks, buttons and confetti; any CSS colour, defaults to the theme's primary */
  accent?: string;
  /** text colour on the accent; defaults to the theme's primary-foreground */
  accentForeground?: string;
  /** encouragement per progress level, from 0% to just under 100%, spread evenly */
  messages?: string[];
  /** heading of the finished state */
  doneTitle?: string;
  /** where the finished state points to */
  nextTask?: SetupNextTask;
  /** a brand mark drawn in the card's header */
  logo?: React.ReactNode;
  /** shows a "Start over" button in the finished state (handy in demos) */
  resettable?: boolean;
  /** the small fixed words, to translate or reword */
  labels?: Partial<SetupChecklistLabels>;
  className?: string;
}

export interface SetupChecklistLabels {
  optional: string;
  done: string;
  pending: string;
  retry: string;
  startOver: string;
  complete: string;
  /** under the list while steps remain */
  remaining: (left: number) => string;
  /** why a locked step's button is disabled */
  locked: (stepTitle: string) => string;
  /** the ring's accessible name */
  progress: string;
}

const DEFAULT_LABELS: SetupChecklistLabels = {
  optional: "Optional",
  done: "Done",
  pending: "Working on it",
  retry: "Try again",
  startOver: "Start over",
  complete: "Setup complete.",
  remaining: (left) => `${left} ${left === 1 ? "step" : "steps"} left`,
  locked: (t) => `Finish "${t}" first.`,
  progress: "Setup progress",
};

const DEFAULT_MESSAGES = ["Let's get you set up.", "Good start.", "Halfway there.", "Almost done."];

/* ring geometry, in viewBox units */
const RING = 240;
const STROKE = 18;
const RADIUS = (RING - STROKE) / 2;
const CIRC = 2 * Math.PI * RADIUS;

type Status = "idle" | "pending" | "error";

/* ---------- confetti: small shapes in the accent, one burst ---------- */

const SHAPES = 26;
function Confetti() {
  const bits = React.useMemo(
    () =>
      Array.from({ length: SHAPES }, (_, i) => {
        const a = (i / SHAPES) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const d = 110 + Math.random() * 90;
        return {
          x: Math.cos(a) * d,
          y: Math.sin(a) * d - 30,
          r: (Math.random() - 0.5) * 540,
          s: 0.7 + Math.random() * 0.7,
          kind: i % 3,
          o: i % 4 === 0 ? 0.55 : 1,
        };
      }),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className="absolute block"
          initial={{ x: 0, y: 0, rotate: 0, scale: 0, opacity: 1 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 60], rotate: b.r, scale: b.s, opacity: [1, 1, 0] }}
          transition={{ duration: 1.5, ease: [0.2, 0.7, 0.3, 1], times: [0, 0.55, 1] }}
        >
          {b.kind === 0 && <span className="block h-2.5 w-2.5 rounded-[2px] bg-current" style={{ opacity: b.o }} />}
          {b.kind === 1 && <span className="block h-2.5 w-2.5 rounded-full bg-current" style={{ opacity: b.o }} />}
          {b.kind === 2 && (
            <svg width="12" height="11" viewBox="0 0 12 11" className="block" style={{ opacity: b.o }}>
              <path d="M6 0 12 11H0Z" fill="currentColor" />
            </svg>
          )}
        </motion.span>
      ))}
    </div>
  );
}

/* ---------- the ring ---------- */

function ProgressRing({ value, label, name, reduce, children }: { value: number; label: string; name: string; reduce: boolean; children: React.ReactNode }) {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={label}
      aria-label={name}
      className="relative mx-auto aspect-square w-full"
    >
      <svg viewBox={`0 0 ${RING} ${RING}`} className="block h-full w-full -rotate-90">
        <circle cx={RING / 2} cy={RING / 2} r={RADIUS} fill="none" strokeWidth={STROKE} className="stroke-foreground/10" />
        <motion.circle
          cx={RING / 2}
          cy={RING / 2}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          initial={false}
          animate={{ strokeDashoffset: CIRC * (1 - value / 100) }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 18 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

/* ---------- the component ---------- */

export function SetupChecklist({
  title = "Get started",
  subtitle,
  steps,
  onComplete,
  accent,
  accentForeground,
  messages = DEFAULT_MESSAGES,
  doneTitle = "You're all set",
  nextTask,
  logo,
  resettable = false,
  labels: labelsProp,
  className,
}: SetupChecklistProps) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const reduce = !!useReducedMotion();
  const uid = React.useId().replace(/:/g, "");
  const doneKey = steps.map((s) => (s.done ? 1 : 0)).join("");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initialDone = React.useMemo(() => steps.map((s) => !!s.done), [doneKey]);
  const [done, setDone] = React.useState<boolean[]>(initialDone);
  const [status, setStatus] = React.useState<Status[]>(() => steps.map(() => "idle"));
  const [errors, setErrors] = React.useState<(string | null)[]>(() => steps.map(() => null));
  const firstOpen = () => Math.max(0, initialDone.findIndex((d, i) => !d && (steps[i].requires === undefined || initialDone[steps[i].requires!])));
  const [open, setOpen] = React.useState<number | null>(firstOpen);
  const [burst, setBurst] = React.useState(0);
  const completed = React.useRef(initialDone.every(Boolean));

  React.useEffect(() => {
    setDone(initialDone);
    setStatus(steps.map(() => "idle"));
    setErrors(steps.map(() => null));
    completed.current = initialDone.every(Boolean);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDone]);

  const count = done.filter(Boolean).length;
  const total = steps.length || 1;
  const pct = Math.round((count / total) * 100);
  const allDone = count === steps.length && steps.length > 0;
  const message = allDone ? doneTitle : messages[Math.min(messages.length - 1, Math.floor((count / total) * messages.length))] ?? "";

  const panelRef = React.useRef<HTMLDivElement>(null);
  const doneRef = React.useRef(done);
  doneRef.current = done;

  React.useEffect(() => {
    if (done.length && done.every(Boolean) && !completed.current) {
      completed.current = true;
      setBurst((b) => b + 1);
      onComplete?.();
      /* on a phone the ring sits under the list: bring the celebration into view */
      const el = panelRef.current;
      if (el && el.getBoundingClientRect().top > window.innerHeight - 120) el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }
  }, [done, onComplete, reduce]);

  const finish = (i: number) => {
    const next = doneRef.current.map((d, k) => (k === i ? true : d));
    doneRef.current = next;
    setDone(next);
    setStatus((prev) => prev.map((s, k) => (k === i ? "idle" : s)));
    /* open the next step that can be done */
    const n = next.findIndex((d, k) => !d && (steps[k].requires === undefined || next[steps[k].requires!]));
    setOpen(n === -1 ? null : n);
  };

  const run = async (i: number) => {
    const step = steps[i];
    setErrors((prev) => prev.map((e, k) => (k === i ? null : e)));
    setStatus((prev) => prev.map((s, k) => (k === i ? "pending" : s)));
    try {
      const out = step.onAction?.();
      if (out && typeof (out as Promise<void>).then === "function") await out;
      else await new Promise((r) => setTimeout(r, reduce ? 0 : 650));
      finish(i);
    } catch (e) {
      setStatus((prev) => prev.map((s, k) => (k === i ? "error" : s)));
      setErrors((prev) => prev.map((x, k) => (k === i ? (e instanceof Error ? e.message : String(e || "Something went wrong. Try again.")) : x)));
    }
  };

  const reset = () => {
    setDone(initialDone);
    setStatus(steps.map(() => "idle"));
    setErrors(steps.map(() => null));
    completed.current = initialDone.every(Boolean);
    setOpen(firstOpen());
  };

  const vars = {
    "--sc-accent": accent ?? "var(--color-primary)",
    "--sc-on": accentForeground ?? "var(--color-primary-foreground)",
  } as React.CSSProperties;

  const btn =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-[background-color,opacity,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed";
  const primaryBtn = cn(btn, "bg-[var(--sc-accent)] text-[var(--sc-on)] hover:opacity-90 active:scale-[0.98] disabled:opacity-60");

  return (
    <section
      aria-labelledby={`${uid}-title`}
      className={cn("grid w-full items-stretch gap-4 text-foreground min-[700px]:grid-cols-[minmax(0,340px)_minmax(0,1fr)]", className)}
      style={vars}
    >
      {/* ---- the checklist card ---- */}
      <div className="flex flex-col rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-5">
        <header className="mb-4 flex items-start gap-3">
          {logo && <div className="shrink-0 text-[var(--sc-accent)]">{logo}</div>}
          <div className="min-w-0 flex-1">
            <h2 id={`${uid}-title`} className="text-base font-semibold leading-tight">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium tabular-nums text-muted-foreground">
            {count} / {steps.length}
          </span>
        </header>

        {/* a thin bar for when the ring is below the fold on phones */}
        <div aria-hidden className="mb-3 h-1.5 overflow-hidden rounded-full bg-muted min-[700px]:hidden">
          <motion.div className="h-full rounded-full bg-[var(--sc-accent)]" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: reduce ? 0 : 0.5 }} />
        </div>

        <ol className="flex flex-col gap-1.5">
          {steps.map((s, i) => {
            const isDone = done[i];
            const isOpen = open === i;
            const st = status[i];
            const blocked = s.requires !== undefined && !done[s.requires];
            const panel = `${uid}-panel-${i}`;
            return (
              <li key={i} className={cn("rounded-xl border transition-colors", isOpen ? "border-border bg-muted/50" : "border-transparent")}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panel}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex min-h-12 w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-semibold tabular-nums",
                        isDone ? "border-[var(--sc-accent)] bg-[var(--sc-accent)] text-[var(--sc-on)]" : "border-border text-muted-foreground",
                      )}
                    >
                      {isDone ? (
                        <motion.span initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}>
                          <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                        </motion.span>
                      ) : blocked ? (
                        <Lock className="h-3 w-3" aria-hidden />
                      ) : (
                        i + 1
                      )}
                    </span>
                    <span className={cn("min-w-0 flex-1 text-sm font-medium leading-snug", isDone && "text-muted-foreground line-through decoration-muted-foreground/50")}>
                      {s.title}
                      <span className="sr-only">{isDone ? ", done" : blocked ? ", locked" : ", to do"}</span>
                    </span>
                    {s.optional && !isDone && (
                      <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">{L.optional}</span>
                    )}
                    <ChevronDown aria-hidden className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panel}
                      role="region"
                      aria-label={s.title}
                      initial={reduce ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-2.5 pb-3 pl-[46px]">
                        <p className="text-sm text-muted-foreground">{s.description}</p>
                        {isDone ? (
                          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium">
                            <Check className="h-4 w-4" aria-hidden /> {L.done}
                          </p>
                        ) : (
                          <div className="mt-3 flex flex-col items-start gap-2">
                            <button
                              type="button"
                              className={primaryBtn}
                              disabled={blocked || st === "pending"}
                              aria-describedby={blocked ? `${panel}-why` : errors[i] ? `${panel}-err` : undefined}
                              aria-busy={st === "pending" || undefined}
                              onClick={() => run(i)}
                            >
                              {st === "pending" ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden /> : st === "error" ? <RotateCcw className="h-4 w-4" aria-hidden /> : null}
                              {st === "pending" ? s.pendingLabel ?? L.pending : st === "error" ? L.retry : s.cta}
                            </button>
                            {blocked && (
                              <p id={`${panel}-why`} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                                {L.locked(steps[s.requires!].title)}
                              </p>
                            )}
                            {st === "error" && errors[i] && (
                              <p id={`${panel}-err`} role="alert" className="flex items-start gap-1.5 text-xs font-medium text-foreground">
                                <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden />
                                {errors[i]}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
        <p className="mt-auto flex items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground max-[699px]:mt-3 min-[700px]:mt-4">
          {allDone ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden /> {L.complete}
            </>
          ) : (
            L.remaining(steps.length - count)
          )}
        </p>
      </div>

      {/* ---- the ring panel ---- */}
      <div ref={panelRef} className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted/40 px-6 py-8 sm:py-10">
        {/* a faint dot grid, the dashboard's floor */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 text-foreground opacity-[0.07] [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
        />
        <div className="relative w-full max-w-[220px] text-[var(--sc-accent)] sm:max-w-[280px]">
          <ProgressRing value={pct} label={`${count} / ${steps.length}, ${pct}%`} name={L.progress} reduce={reduce}>
            <AnimatePresence mode="wait" initial={false}>
              {allDone ? (
                <motion.div
                  key="done"
                  initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--sc-accent)] text-[var(--sc-on)]"
                >
                  <Check className="h-12 w-12" strokeWidth={3} aria-hidden />
                </motion.div>
              ) : (
                <motion.div key="pct" exit={reduce ? undefined : { scale: 0.8, opacity: 0 }} className="text-foreground">
                  <span className="block text-5xl font-semibold tabular-nums tracking-tight sm:text-6xl">
                    {pct}
                    <span className="text-2xl text-muted-foreground sm:text-3xl">%</span>
                  </span>
                  <span className="mt-1 block text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                    {count} / {steps.length}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </ProgressRing>
          {!reduce && burst > 0 && <Confetti key={burst} />}
        </div>

        <div className="relative mt-6 flex min-h-[4.5rem] w-full max-w-sm flex-col items-center text-center">
          <p aria-live="polite" className={cn("text-balance", allDone ? "text-xl font-semibold" : "text-sm text-muted-foreground")}>
            {message}
          </p>
          {allDone && nextTask && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.35 }}
              className="mt-4 w-full rounded-xl border border-border bg-card p-4 text-left shadow-sm"
            >
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{nextTask.eyebrow ?? "Up next"}</p>
              <p className="mt-1 text-sm font-semibold">{nextTask.title}</p>
              {nextTask.description && <p className="mt-0.5 text-sm text-muted-foreground">{nextTask.description}</p>}
              <button type="button" onClick={nextTask.onClick} className={cn(primaryBtn, "mt-3 w-full")}>
                {nextTask.cta}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </motion.div>
          )}
          {allDone && resettable && (
            <button
              type="button"
              onClick={reset}
              className={cn(btn, "mt-2 text-muted-foreground hover:text-foreground")}
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              {L.startOver}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export default SetupChecklist;
