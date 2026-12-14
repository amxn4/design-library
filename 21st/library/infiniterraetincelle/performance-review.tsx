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
  Check,
  ChevronDown,
  ClipboardCheck,
  MessageSquare,
  RotateCcw,
  Target,
  TrendingUp,
  UserRound,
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

export type ReviewGoal = {
  id: string;
  title: string;
  detail: string;
  weight: number;
  rating: number;
};

export type ReviewCompetency = {
  id: string;
  label: string;
  rating: number;
};

export type ReviewEmployee = {
  id: string;
  name: string;
  role: string;
  team: string;
  goals: ReviewGoal[];
  competencies: ReviewCompetency[];
  previousScore: number;
  feedback: string;
};

export type PerformanceReviewProps = React.ComponentProps<"div"> & {
  employees: ReviewEmployee[];
  title?: string;
  period?: string;
  onSave?: (payload: { employeeId: string; score: number; band: string }) => void;
};

const SCALE = [
  { value: 1, label: "Needs support" },
  { value: 2, label: "Developing" },
  { value: 3, label: "On track" },
  { value: 4, label: "Strong" },
  { value: 5, label: "Exceeds" },
];

function bandFor(score: number) {
  if (score >= 4.5) return { label: "Exceeds", tone: "emerald" as const };
  if (score >= 3.8) return { label: "Strong", tone: "sky" as const };
  if (score >= 3) return { label: "On track", tone: "violet" as const };
  if (score >= 2) return { label: "Developing", tone: "amber" as const };
  return { label: "Needs support", tone: "rose" as const };
}

function Score({ value, reduce }: { value: number; reduce: boolean }) {
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (latest) => latest.toFixed(1));
  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.55, ease: EASE });
    return () => controls.stop();
  }, [motionValue, reduce, value]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

export function PerformanceReview({
  employees,
  title = "Performance review",
  period = "H2 review",
  onSave,
  className,
  ...props
}: PerformanceReviewProps) {
  const reduce = useHydratedReducedMotion();
  const [employeeId, setEmployeeId] = React.useState(employees[0]?.id ?? "");
  const employee = employees.find((entry) => entry.id === employeeId) ?? employees[0];
  const [goalRatings, setGoalRatings] = React.useState<Record<string, number>>(() =>
    Object.fromEntries((employees[0]?.goals ?? []).map((goal) => [goal.id, goal.rating])),
  );
  const [competencyRatings, setCompetencyRatings] = React.useState<Record<string, number>>(() =>
    Object.fromEntries((employees[0]?.competencies ?? []).map((item) => [item.id, item.rating])),
  );
  const [feedback, setFeedback] = React.useState(employees[0]?.feedback ?? "");
  const [savedId, setSavedId] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const switchEmployee = (next: ReviewEmployee) => {
    setEmployeeId(next.id);
    setGoalRatings(Object.fromEntries(next.goals.map((goal) => [goal.id, goal.rating])));
    setCompetencyRatings(
      Object.fromEntries(next.competencies.map((item) => [item.id, item.rating])),
    );
    setFeedback(next.feedback);
    setSavedId(null);
    setAnnouncement(`${next.name}'s review opened.`);
  };

  const goalScore =
    employee.goals.length === 0
      ? 0
      : employee.goals.reduce(
          (sum, goal) => sum + (goalRatings[goal.id] ?? 0) * goal.weight,
          0,
        ) / Math.max(1, employee.goals.reduce((sum, goal) => sum + goal.weight, 0));
  const competencyScore =
    employee.competencies.length === 0
      ? 0
      : employee.competencies.reduce(
          (sum, item) => sum + (competencyRatings[item.id] ?? 0),
          0,
        ) / employee.competencies.length;
  const overall = goalScore * 0.7 + competencyScore * 0.3;
  const band = bandFor(overall);
  const delta = overall - employee.previousScore;
  const saved = savedId === employee.id;
  const totalWeight = employee.goals.reduce((sum, goal) => sum + goal.weight, 0);
  const dirty =
    employee.goals.some((goal) => (goalRatings[goal.id] ?? 0) !== goal.rating) ||
    employee.competencies.some((item) => (competencyRatings[item.id] ?? 0) !== item.rating) ||
    feedback !== employee.feedback;
  const previousAngle = (Math.min(5, Math.max(0, employee.previousScore)) / 5) * Math.PI * 2;
  const previousX = 40 + 34 * Math.cos(previousAngle);
  const previousY = 40 + 34 * Math.sin(previousAngle);

  const save = () => {
    setSavedId(employee.id);
    setAnnouncement(`${employee.name}'s review saved in the ${band.label.toLowerCase()} band.`);
    onSave?.({ employeeId: employee.id, score: overall, band: band.label });
  };

  const reset = () => {
    setGoalRatings(Object.fromEntries(employee.goals.map((goal) => [goal.id, goal.rating])));
    setCompetencyRatings(
      Object.fromEntries(employee.competencies.map((item) => [item.id, item.rating])),
    );
    setFeedback(employee.feedback);
    setSavedId(null);
    setAnnouncement("Review reset to the imported ratings.");
  };

  const toneClass = {
    emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    sky: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    violet: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    rose: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  }[band.tone];

  const circumference = 2 * Math.PI * 34;
  const ringOffset = circumference * (1 - Math.min(1, overall / 5));

  return (
    <div
      data-slot="performance-review"
      data-employee={employee?.id}
      data-score={overall.toFixed(2)}
      data-band={band.label}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <ClipboardCheck className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">{period} · goals and behaviours</p>
          </div>
        </div>
        <div className="flex rounded-lg border bg-muted/30 p-0.5 text-[11px]">
          {employees.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={employeeId === entry.id}
              onClick={() => switchEmployee(entry)}
              className={cn(
                "rounded-md px-2 py-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                employeeId === entry.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {entry.name.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_15rem]">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2.5 rounded-xl border bg-muted/20 px-3 py-2">
            <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-primary">
              <UserRound className="size-4" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span className="text-xs font-semibold">{employee?.name}</span>
              <span className="text-[10px] text-muted-foreground">
                {employee?.role} · {employee?.team}
              </span>
            </span>
            {dirty ? (
              <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                <span className="size-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                Unsaved changes
              </span>
            ) : null}
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                dirty ? "" : "ml-auto",
                toneClass,
              )}
            >
              {band.label}
            </span>
          </div>

          <section aria-label="Goals" className="flex flex-col gap-2">
            <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              <Target className="size-3" aria-hidden="true" />
              Goals · 70% of the score
            </h3>
            {employee?.goals.map((goal) => (
              <div key={goal.id} className="rounded-xl border px-3 py-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p className="text-xs font-medium">{goal.title}</p>
                    <p className="text-[10px] text-muted-foreground">{goal.detail}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground">
                    {totalWeight > 0 ? Math.round((goal.weight / totalWeight) * 100) : 0}% weight
                  </span>
                </div>
                <div role="radiogroup" aria-label={`Rating for ${goal.title}`} className="mt-1.5 flex gap-1">
                  {SCALE.map((entry) => {
                    const active = (goalRatings[goal.id] ?? 0) === entry.value;
                    return (
                      <label
                        key={entry.value}
                        className={cn(
                          "flex-1 cursor-pointer rounded-md border py-1 text-center text-[10px] font-medium transition-colors focus-within:ring-2 focus-within:ring-ring",
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "bg-background text-muted-foreground hover:bg-muted",
                        )}
                        title={entry.label}
                      >
                        <input
                          type="radio"
                          name={`goal-${goal.id}`}
                          className="sr-only"
                          checked={active}
                          onChange={() =>
                            setGoalRatings((current) => ({ ...current, [goal.id]: entry.value }))
                          }
                        />
                        {entry.value}
                      </label>
                    );
                  })}
                  <span className="self-center pl-1 text-[9px] text-muted-foreground">
                    {SCALE.find((entry) => entry.value === (goalRatings[goal.id] ?? 0))?.label}
                  </span>
                </div>
              </div>
            ))}
          </section>

          <section aria-label="Behaviours" className="flex flex-col gap-2">
            <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              <TrendingUp className="size-3" aria-hidden="true" />
              Behaviours · 30% of the score
            </h3>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {employee?.competencies.map((item) => (
                <div key={item.id} className="rounded-lg border px-2.5 py-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium">{item.label}</span>
                    <span className="text-[10px] tabular-nums text-muted-foreground">
                      {competencyRatings[item.id] ?? 0}/5
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={competencyRatings[item.id] ?? 3}
                    aria-label={`Rating for ${item.label}`}
                    onChange={(event) =>
                      setCompetencyRatings((current) => ({
                        ...current,
                        [item.id]: Number(event.target.value),
                      }))
                    }
                    className="mt-1 h-1 w-full cursor-pointer accent-[var(--primary)] dark:[color-scheme:dark]"
                  />
                </div>
              ))}
            </div>
          </section>

          <label className="flex flex-col gap-1 text-[11px] font-medium">
            <span className="flex items-center gap-1.5">
              <MessageSquare className="size-3" aria-hidden="true" />
              Written feedback
            </span>
            <textarea
              value={feedback}
              onChange={(event) => setFeedback(event.target.value)}
              rows={3}
              className="resize-none rounded-lg border bg-background px-2.5 py-2 text-xs leading-5 dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Summarise strengths, growth areas and next steps."
            />
            <span className="text-right text-[9px] text-muted-foreground">
              {feedback.length} characters
            </span>
          </label>
        </div>

        <aside className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-3">
          <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Overall</h3>
          <div className="flex items-center gap-3">
            <div className="relative grid size-20 place-items-center">
              <svg viewBox="0 0 80 80" className="size-20 -rotate-90" aria-hidden="true">
                <circle cx="40" cy="40" r="34" fill="none" strokeWidth="6" className="stroke-muted" />
                <motion.circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  strokeWidth="6"
                  strokeLinecap="round"
                  className={cn(
                    band.tone === "emerald" && "stroke-emerald-500",
                    band.tone === "sky" && "stroke-sky-500",
                    band.tone === "violet" && "stroke-violet-500",
                    band.tone === "amber" && "stroke-amber-500",
                    band.tone === "rose" && "stroke-rose-500",
                  )}
                  strokeDasharray={circumference}
                  initial={reduce ? false : { strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 100, damping: 20 }}
                />
                <circle
                  cx={previousX}
                  cy={previousY}
                  r="2.8"
                  className="fill-background stroke-foreground/60"
                  strokeWidth="1.5"
                />
              </svg>
              <span className="absolute text-lg font-semibold">
                <Score value={overall} reduce={reduce} />
              </span>
            </div>
            <div className="flex flex-col">
              <span className={cn("w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold", toneClass)}>
                {band.label}
              </span>
              <span className="mt-1 text-[10px] text-muted-foreground">
                Goals <span className="font-medium text-foreground">{goalScore.toFixed(1)}</span>
              </span>
              <span className="text-[10px] text-muted-foreground">
                Behaviours{" "}
                <span className="font-medium text-foreground">{competencyScore.toFixed(1)}</span>
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-[9px] text-muted-foreground">
                <span className="size-1.5 rounded-full border border-foreground/60" aria-hidden="true" />
                Last cycle {employee.previousScore.toFixed(1)}
              </span>
            </div>
          </div>

          <div className="rounded-lg border bg-background px-2.5 py-1.5">
            <p className="text-[9px] uppercase tracking-wide text-muted-foreground">Versus last cycle</p>
            <p
              className={cn(
                "text-xs font-semibold tabular-nums",
                delta >= 0 ? "text-emerald-600 dark:text-emerald-300" : "text-rose-600 dark:text-rose-300",
              )}
            >
              {delta >= 0 ? "+" : ""}
              {delta.toFixed(1)} points
            </p>
            <p className="text-[9px] text-muted-foreground">Previous score {employee?.previousScore.toFixed(1)}</p>
          </div>

          <div className="rounded-lg border bg-background px-2.5 py-1.5 text-[10px] leading-4 text-muted-foreground">
            <span className="font-medium text-foreground">{employee?.goals.length} goals</span> and{" "}
            <span className="font-medium text-foreground">{employee?.competencies.length} behaviours</span>{" "}
            are weighted into this score.
          </div>

          <AnimatePresence>
            {saved && !dirty ? (
              <motion.p
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300"
              >
                <Check className="size-3" aria-hidden="true" />
                Saved in the {band.label.toLowerCase()} band
              </motion.p>
            ) : null}
          </AnimatePresence>

          <button
            type="button"
            onClick={save}
            className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ClipboardCheck className="size-3.5" aria-hidden="true" />
            Save review
          </button>
        </aside>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset review
        </button>
        <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
          <ChevronDown className="size-3" aria-hidden="true" />
          Ratings use a five-point scale
        </span>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default PerformanceReview;
