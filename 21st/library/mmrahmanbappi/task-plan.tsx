"use client";

import * as React from "react";

export interface TaskPlanProps {
  /** Initial list of steps the agent proposes. */
  initialSteps?: string[];
  /** Heading text. */
  title?: string;
  /** Subtitle shown before the plan runs. */
  subtitle?: string;
  /** Subtitle shown while the plan is running. */
  runningSubtitle?: string;
  /** Label for the approve button. */
  approveLabel?: string;
  /** Label shown on the approve button once the simulated run finishes. */
  doneLabel?: string;
  /** Delay in ms between each simulated step completion. */
  stepDelay?: number;
  /** Called once the plan is approved (clicked). */
  onApprove?: (steps: string[]) => void;
  /** Called once the simulated run finishes. */
  onComplete?: (steps: string[]) => void;
  className?: string;
}

type StepStatus = "pending" | "run" | "done";

function IconUp() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 15l-6-6-6 6" />
    </svg>
  );
}
function IconDown() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}
function IconPen() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
    </svg>
  );
}
function IconDel() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </svg>
  );
}

const DEFAULT_STEPS = [
  "Read the three uploaded sales files",
  "Combine the numbers by month",
  "Make a chart of monthly totals",
  "Write a one page summary",
];

export default function TaskPlan({
  initialSteps = DEFAULT_STEPS,
  title = "Proposed plan",
  subtitle = "Review the steps before the assistant starts.",
  runningSubtitle = "Running the approved plan.",
  approveLabel = "Approve and run",
  doneLabel = "Done",
  stepDelay = 900,
  onApprove,
  onComplete,
  className,
}: TaskPlanProps) {
  const [steps, setSteps] = React.useState<string[]>(initialSteps);
  const [statuses, setStatuses] = React.useState<StepStatus[]>(() =>
    initialSteps.map(() => "pending"),
  );
  const [editingIndex, setEditingIndex] = React.useState<number | null>(null);
  const [editValue, setEditValue] = React.useState("");
  const [locked, setLocked] = React.useState(false);
  const [finished, setFinished] = React.useState(false);
  const [statusText, setStatusText] = React.useState("");
  const [subtitleText, setSubtitleText] = React.useState(subtitle);
  const [focusTarget, setFocusTarget] = React.useState<{
    index: number;
    btn: number;
  } | null>(null);

  const btnRefs = React.useRef<Array<Array<HTMLButtonElement | null>>>([]);
  const timers = React.useRef<number[]>([]);

  React.useEffect(() => {
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  React.useLayoutEffect(() => {
    if (focusTarget) {
      const btn = btnRefs.current[focusTarget.index]?.[focusTarget.btn];
      btn?.focus();
      setFocusTarget(null);
    }
  }, [focusTarget, steps]);

  function moveUp(i: number) {
    if (i === 0) return;
    setSteps((prev) => {
      const next = prev.slice();
      next.splice(i - 1, 0, next.splice(i, 1)[0]);
      return next;
    });
    setFocusTarget({ index: i - 1, btn: 0 });
  }

  function moveDown(i: number) {
    if (i === steps.length - 1) return;
    setSteps((prev) => {
      const next = prev.slice();
      next.splice(i + 1, 0, next.splice(i, 1)[0]);
      return next;
    });
    setFocusTarget({ index: i + 1, btn: 1 });
  }

  function startEdit(i: number) {
    setEditingIndex(i);
    setEditValue(steps[i]);
  }

  function commitEdit(i: number, save: boolean) {
    if (save && editValue.trim()) {
      setSteps((prev) => {
        const next = prev.slice();
        next[i] = editValue.trim();
        return next;
      });
    }
    setEditingIndex(null);
  }

  function removeStep(i: number) {
    if (steps.length <= 1) return;
    setSteps((prev) => prev.filter((_, idx) => idx !== i));
    setStatuses((prev) => prev.filter((_, idx) => idx !== i));
  }

  function approve() {
    if (!steps.length || locked) return;
    setLocked(true);
    setSubtitleText(runningSubtitle);
    onApprove?.(steps);
    const n = steps.length;
    for (let i = 0; i < n; i++) {
      const t = window.setTimeout(() => {
        setStatuses((prev) => {
          const next = prev.slice();
          if (i > 0) next[i - 1] = "done";
          next[i] = "run";
          return next;
        });
        setStatusText(`Step ${i + 1} of ${n}`);
      }, stepDelay * i);
      timers.current.push(t);
    }
    const finalT = window.setTimeout(() => {
      setStatuses((prev) => {
        const next = prev.slice();
        next[n - 1] = "done";
        return next;
      });
      setStatusText("All steps finished");
      setFinished(true);
      onComplete?.(steps);
    }, stepDelay * n);
    timers.current.push(finalT);
  }

  return (
    <div className={["wrap", className].filter(Boolean).join(" ")}>
      <div className={"card" + (locked ? " locked" : "")} id="card">
        <h2>{title}</h2>
        <p className="muted" style={{ margin: 0 }}>
          {subtitleText}
        </p>
        <ol className="plan">
          {steps.map((s, i) => {
            const status = statuses[i] ?? "pending";
            if (!btnRefs.current[i])
              btnRefs.current[i] = [null, null, null, null];
            return (
              <li
                key={i}
                className={
                  status === "done"
                    ? "done"
                    : status === "run"
                      ? "run"
                      : undefined
                }
              >
                {editingIndex === i ? (
                  <input
                    aria-label={`Step ${i + 1}`}
                    value={editValue}
                    autoFocus
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitEdit(i, true);
                      if (e.key === "Escape") commitEdit(i, false);
                    }}
                    onBlur={() => commitEdit(i, true)}
                  />
                ) : (
                  <span>{s}</span>
                )}
                <button
                  ref={(el) => (btnRefs.current[i][0] = el)}
                  className="ib"
                  type="button"
                  aria-label={`Move up: ${s}`}
                  disabled={i === 0}
                  onClick={() => moveUp(i)}
                >
                  <IconUp />
                </button>
                <button
                  ref={(el) => (btnRefs.current[i][1] = el)}
                  className="ib"
                  type="button"
                  aria-label={`Move down: ${s}`}
                  disabled={i === steps.length - 1}
                  onClick={() => moveDown(i)}
                >
                  <IconDown />
                </button>
                <button
                  ref={(el) => (btnRefs.current[i][2] = el)}
                  className="ib"
                  type="button"
                  aria-label={`Edit step: ${s}`}
                  onClick={() => startEdit(i)}
                >
                  <IconPen />
                </button>
                <button
                  ref={(el) => (btnRefs.current[i][3] = el)}
                  className="ib"
                  type="button"
                  aria-label={`Remove step: ${s}`}
                  disabled={steps.length <= 1}
                  onClick={() => removeStep(i)}
                >
                  <IconDel />
                </button>
              </li>
            );
          })}
        </ol>
        <div className="acts">
          <span className="muted" role="status" aria-live="polite">
            {statusText}
          </span>
          <button
            className="btn pri"
            type="button"
            disabled={!steps.length || locked}
            onClick={approve}
          >
            {finished ? doneLabel : approveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
