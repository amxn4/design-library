"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Eye,
  EyeOff,
  ListChecks,
  RotateCcw,
  Sparkles,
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

export type SetupTask = {
  id: string;
  /** Short imperative title, e.g. "Connect a data source". */
  title: string;
  /** One or two sentences shown when the row is expanded. */
  description?: string;
  /** Small effort hint, e.g. "2 min". */
  hint?: string;
  /** Optional tasks count toward progress but are labelled as such. */
  optional?: boolean;
  /** Whether the task starts completed. */
  completed?: boolean;
  /** Label of the secondary action inside the expanded row. */
  actionLabel?: string;
};

export type OnboardingChecklistProps = React.ComponentProps<"div"> & {
  /** Tasks rendered in order. */
  tasks: SetupTask[];
  /** Heading of the checklist. */
  title?: string;
  /** Supporting sentence under the heading. */
  description?: string;
  /** Extra tasks completed on first render, in addition to `completed`. */
  defaultCompleted?: string[];
  /** Hide completed rows on first render. @default false */
  hideCompletedDefault?: boolean;
  /** Called after a task is checked or unchecked. */
  onToggle?: (task: SetupTask, completed: boolean) => void;
  /** Called when the visitor opens the guide of a task. */
  onAction?: (task: SetupTask) => void;
  /** Called when the visitor clears every completion. */
  onReset?: () => void;
};

function AnimatedPercent({
  value,
  reduce,
  className,
}: {
  value: number;
  reduce: boolean;
  className?: string;
}) {
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (latest) => `${Math.round(latest)}%`);

  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, {
      duration: 0.6,
      ease: EASE,
    });
    return () => controls.stop();
  }, [motionValue, reduce, value]);

  return <motion.span className={cn("tabular-nums", className)}>{text}</motion.span>;
}

function ProgressRing({
  value,
  reduce,
}: {
  value: number;
  reduce: boolean;
}) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);
  const complete = value >= 100;

  return (
    <div className="relative grid size-14 shrink-0 place-items-center">
      <svg viewBox="0 0 48 48" className="size-14 -rotate-90" aria-hidden="true">
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          strokeWidth="4"
          className="stroke-muted"
        />
        <motion.circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          className={complete ? "stroke-emerald-500" : "stroke-primary"}
          strokeDasharray={circumference}
          initial={reduce ? false : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={
            reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 90, damping: 20 }
          }
        />
      </svg>
      <span className="absolute text-[11px] font-semibold">
        <AnimatedPercent value={value} reduce={reduce} />
      </span>
    </div>
  );
}

function TaskRow({
  task,
  done,
  expanded,
  reduce,
  onToggle,
  onExpand,
  onAction,
  registerRef,
  onCheckboxKeyDown,
}: {
  task: SetupTask;
  done: boolean;
  expanded: boolean;
  reduce: boolean;
  onToggle: () => void;
  onExpand: () => void;
  onAction?: () => void;
  registerRef: (node: HTMLButtonElement | null) => void;
  onCheckboxKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const bodyId = `onboarding-body-${task.id}`;

  return (
    <motion.li
      layout={reduce ? false : true}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6, transition: { duration: 0.18 } }}
      transition={{ duration: reduce ? 0 : 0.32, ease: EASE }}
      className={cn(
        "group relative flex flex-col gap-2 rounded-lg border px-3 py-2.5 transition-colors",
        done
          ? "border-transparent bg-muted/50"
          : "border-border bg-background hover:border-border hover:bg-muted/30",
      )}
    >
      <div className="flex items-start gap-3">
        <button
          ref={registerRef}
          type="button"
          role="checkbox"
          aria-checked={done}
          aria-label={done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
          onClick={onToggle}
          onKeyDown={onCheckboxKeyDown}
          className={cn(
            "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            done
              ? "border-emerald-500 bg-emerald-500 text-white"
              : "border-muted-foreground/40 bg-background hover:border-primary",
          )}
        >
          <AnimatePresence initial={false}>
            {done ? (
              <motion.span
                key="check"
                initial={reduce ? false : { scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { scale: 0, opacity: 0 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 520, damping: 24 }
                }
              >
                <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
              </motion.span>
            ) : null}
          </AnimatePresence>
        </button>

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={bodyId}
          onClick={onExpand}
          className="flex min-w-0 flex-1 items-start justify-between gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "text-sm font-medium transition-colors",
                  done ? "text-muted-foreground line-through decoration-border" : "text-foreground",
                )}
              >
                {task.title}
              </span>
              {task.optional ? (
                <span className="rounded-full border px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  Optional
                </span>
              ) : null}
            </span>
            {task.hint ? (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="size-3" aria-hidden="true" />
                {task.hint}
              </span>
            ) : null}
          </span>
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.22, ease: EASE }}
            className="mt-0.5 text-muted-foreground"
          >
            <ChevronDown className="size-4" aria-hidden="true" />
          </motion.span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            id={bodyId}
            key="body"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="ml-8 flex flex-col gap-3 border-t border-border/60 pt-3">
              {task.description ? (
                <p className="text-xs leading-5 text-muted-foreground">
                  {task.description}
                </p>
              ) : null}
              {task.actionLabel ? (
                <div>
                  <button
                    type="button"
                    onClick={onAction}
                    className="inline-flex items-center gap-1.5 rounded-md text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {task.actionLabel}
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.li>
  );
}

/**
 * A guided setup checklist with an animated progress ring and bar, expandable
 * task rows, an animated check, a hide-completed switch, keyboard navigation
 * between checkboxes and a celebration state once every task is done.
 *
 * @requires react, motion/react, lucide-react
 */
export function OnboardingChecklist({
  tasks,
  title = "Finish setting up",
  description = "A short list of steps to get your workspace production-ready.",
  defaultCompleted,
  hideCompletedDefault = false,
  onToggle,
  onAction,
  onReset,
  className,
  ...props
}: OnboardingChecklistProps) {
  const reduce = useHydratedReducedMotion();
  const initialCompleted = React.useMemo(() => {
    const initial = new Set(defaultCompleted ?? []);
    tasks.forEach((task) => {
      if (task.completed) initial.add(task.id);
    });
    return initial;
  }, [tasks, defaultCompleted]);
  const [completed, setCompleted] = React.useState<Set<string>>(
    () => new Set(initialCompleted),
  );
  const [hiddenDone, setHiddenDone] = React.useState(hideCompletedDefault);
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [celebrate, setCelebrate] = React.useState(false);
  const checkboxRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const celebrateTimer = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (celebrateTimer.current !== null) {
        window.clearTimeout(celebrateTimer.current);
      }
    },
    [],
  );

  const total = tasks.length;
  const doneCount = tasks.filter((task) => completed.has(task.id)).length;
  const percent = total === 0 ? 100 : Math.round((doneCount / total) * 100);
  const allDone = total > 0 && doneCount === total;
  const visibleTasks = hiddenDone
    ? tasks.filter((task) => !completed.has(task.id))
    : tasks;

  const toggleTask = (task: SetupTask) => {
    const willComplete = !completed.has(task.id);
    setCompleted((previous) => {
      const next = new Set(previous);
      if (willComplete) next.add(task.id);
      else next.delete(task.id);
      return next;
    });
    onToggle?.(task, willComplete);
    if (willComplete) {
      setCelebrate(true);
      if (celebrateTimer.current !== null) {
        window.clearTimeout(celebrateTimer.current);
      }
      celebrateTimer.current = window.setTimeout(() => setCelebrate(false), 1600);
    }
  };

  const reset = () => {
    setCompleted(new Set(initialCompleted));
    setHiddenDone(hideCompletedDefault);
    setCelebrate(false);
    setExpanded(null);
    onReset?.();
  };

  const handleCheckboxKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    id: string,
  ) => {
    const ids = visibleTasks.map((task) => task.id);
    const index = ids.indexOf(id);
    let target: string | null = null;

    if (event.key === "ArrowDown") target = ids[index + 1] ?? null;
    else if (event.key === "ArrowUp") target = ids[index - 1] ?? null;
    else if (event.key === "Home") target = ids[0] ?? null;
    else if (event.key === "End") target = ids[ids.length - 1] ?? null;

    if (target) {
      event.preventDefault();
      checkboxRefs.current.get(target)?.focus();
    }
  };

  return (
    <div
      data-slot="onboarding-checklist"
      data-progress={percent}
      className={cn(
        "flex w-full max-w-xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-md bg-primary/10 text-primary">
              <ListChecks className="size-3.5" aria-hidden="true" />
            </span>
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
        </div>
        <ProgressRing value={percent} reduce={reduce} />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-end justify-between gap-3">
          <p className="text-sm font-medium">
            {doneCount} of {total} complete
          </p>
          <p className="text-xs text-muted-foreground">
            {allDone ? "All set" : `${total - doneCount} left`}
          </p>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${doneCount} of ${total} setup tasks complete`}
          aria-label="Setup progress"
          className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <motion.div
            className={cn(
              "h-full rounded-full",
              allDone ? "bg-emerald-500" : "bg-primary",
            )}
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 130, damping: 22 }
            }
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={hiddenDone}
          onClick={() => setHiddenDone((value) => !value)}
          className="inline-flex items-center gap-2 rounded-md px-1 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span
            className={cn(
              "relative inline-flex h-4 w-7 items-center rounded-full transition-colors",
              hiddenDone ? "bg-primary" : "bg-muted-foreground/30",
            )}
            aria-hidden="true"
          >
            <motion.span
              layout={reduce ? false : true}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 600, damping: 34 }
              }
              className={cn(
                "absolute size-3 rounded-full bg-white shadow-sm",
                hiddenDone ? "left-3.5" : "left-0.5",
              )}
            />
          </span>
          {hiddenDone ? (
            <EyeOff className="size-3.5" aria-hidden="true" />
          ) : (
            <Eye className="size-3.5" aria-hidden="true" />
          )}
          Hide completed
        </button>

        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {visibleTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              done={completed.has(task.id)}
              expanded={expanded === task.id}
              reduce={reduce}
              onToggle={() => toggleTask(task)}
              onExpand={() =>
                setExpanded((current) => (current === task.id ? null : task.id))
              }
              onAction={
                task.actionLabel && onAction ? () => onAction(task) : undefined
              }
              registerRef={(node) => {
                if (node) checkboxRefs.current.set(task.id, node);
                else checkboxRefs.current.delete(task.id);
              }}
              onCheckboxKeyDown={(event) => handleCheckboxKeyDown(event, task.id)}
            />
          ))}
        </AnimatePresence>
      </ul>

      {visibleTasks.length === 0 && total > 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-6 text-center">
          <Check className="size-5 text-emerald-500" aria-hidden="true" />
          <p className="text-sm font-medium">Every task is complete</p>
          <p className="text-xs text-muted-foreground">
            They are hidden right now. Switch the filter off to review them.
          </p>
        </div>
      ) : null}

      <AnimatePresence>
        {allDone ? (
          <motion.div
            key="celebration"
            initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
            className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] p-3.5"
          >
            <span className="relative mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
              <Sparkles className="size-4" aria-hidden="true" />
              {!reduce && celebrate ? (
                <motion.span
                  className="absolute inset-0 rounded-full border border-emerald-400"
                  initial={{ opacity: 0.8, scale: 1 }}
                  animate={{ opacity: 0, scale: 1.9 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  aria-hidden="true"
                />
              ) : null}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                Your workspace is ready
              </p>
              <p className="text-xs leading-5 text-emerald-700/80 dark:text-emerald-300/80">
                Every step is done. You can revisit a task at any time.
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {doneCount} of {total} setup tasks complete.
      </p>
    </div>
  );
}

export default OnboardingChecklist;

