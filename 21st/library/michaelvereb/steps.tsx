"use client";

import { useEffect, useId, useState } from "react";

export interface StepItem {
  id: string;
  title: string;
  status: "completed" | "running" | "pending" | "failed";
  duration?: string;
  details?: string;
  summary?: string;
}

interface BaseStepsProps {
  steps: StepItem[];
  title?: string;
  className?: string;
  id?: string;
}

interface CollapsibleStepsProps extends BaseStepsProps {
  collapsible?: true;
  defaultOpen?: boolean;
}

interface StaticStepsProps extends BaseStepsProps {
  collapsible: false;
  defaultOpen?: never;
}

export type StepsProps = CollapsibleStepsProps | StaticStepsProps;

export default function Steps({
  steps = [],
  title = "Agent Diagnostic Pipeline",
  defaultOpen = true,
  className = "",
  id,
}: StepsProps) {
  const reactId = useId();
  const containerId = id || `ai-steps-${reactId.replace(/[:]/g, "")}`;

  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen ?? true);
  const [stepStatuses, setStepStatuses] = useState<StepItem["status"][]>(() =>
    steps.map((s) => s.status),
  );
  const [openDrawers, setOpenDrawers] = useState<Record<number, boolean>>(
    () => {
      const init: Record<number, boolean> = {};
      steps.forEach((s, i) => {
        if (s.details) init[i] = s.status === "running";
      });
      return init;
    },
  );
  const [allCompleted, setAllCompleted] = useState(false);
  const [headerLabel, setHeaderLabel] = useState(title);

  const completedCount = stepStatuses.filter((s) => s === "completed").length;
  const totalCount = steps.length;

  useEffect(() => {
    let activeIdx = steps.findIndex((s) => s.status === "running");
    if (activeIdx === -1) {
      activeIdx = steps.findIndex((s) => s.status === "pending");
    }
    if (activeIdx === -1) return;

    const stepInterval = 1800;
    let idx = activeIdx;
    let timer: ReturnType<typeof setTimeout>;

    function advanceStep() {
      setStepStatuses((prev) => {
        const next = [...prev];
        next[idx] = "completed";
        if (idx + 1 < next.length) {
          next[idx + 1] = "running";
        }
        return next;
      });

      setOpenDrawers((prev) => {
        const next = { ...prev };
        if (steps[idx]?.details) next[idx] = false;
        if (idx + 1 < steps.length && steps[idx + 1]?.details)
          next[idx + 1] = true;
        return next;
      });

      idx += 1;

      if (idx < steps.length) {
        timer = setTimeout(advanceStep, stepInterval);
      } else {
        setAllCompleted(true);
        setHeaderLabel(
          `Diagnostic Pipeline Verified (${steps.length} of ${steps.length} completed)`,
        );
      }
    }

    timer = setTimeout(advanceStep, stepInterval);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function copyText(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      if (typeof (window as any).aiToast === "function") {
        (window as any).aiToast("Step telemetry copied to clipboard");
      }
    });
  }

  function copyCode(code: string) {
    navigator.clipboard.writeText(code).then(() => {
      if (typeof (window as any).aiToast === "function") {
        (window as any).aiToast("Payload code copied to clipboard");
      }
    });
  }

  function toggleDrawer(index: number) {
    setOpenDrawers((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  return (
    <div className={`ai-steps-card ${className}`} id={containerId}>
      <button
        type="button"
        className="ai-steps-trigger"
        aria-expanded={isOpen ? "true" : "false"}
        onClick={() => setIsOpen((o) => !o)}
      >
        <div className="ai-steps-meta">
          <div
            className={`ai-step-indicator ai-steps-header-indicator${allCompleted ? " is-all-completed" : ""}`}
          >
            <span className="ai-step-dot">
              <svg
                className="ai-step-spinner animate-spin"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.0"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ display: allCompleted ? "none" : "block" }}
              >
                <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
              </svg>
              <svg
                className="ai-step-check"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.0"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ display: allCompleted ? "block" : "none" }}
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
          </div>

          <span className="ai-steps-label">{headerLabel}</span>

          <span className="ai-steps-counter-pill">
            {completedCount} of {totalCount} completed
          </span>
        </div>

        <svg
          className="ai-steps-chevron"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          style={{ transform: isOpen ? "rotate(180deg)" : undefined }}
        >
          <path d="m6 9 6 6 6-6"></path>
        </svg>
      </button>

      <div className="ai-steps-content" hidden={!isOpen}>
        <div className="ai-steps-flow-list">
          {steps.map((step, index) => {
            const status = stepStatuses[index];
            const isCompleted = status === "completed";
            const isRunning = status === "running";
            const isFailed = status === "failed";
            const isDrawerOpen = !!openDrawers[index];

            return (
              <div
                key={step.id}
                className={`ai-step-flow-item ${isCompleted ? "is-completed" : isRunning ? "is-active" : isFailed ? "is-failed" : "is-pending"}`}
              >
                <div className="ai-step-indicator">
                  <span className="ai-step-dot">
                    <svg
                      className="ai-step-spinner animate-spin"
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ display: isRunning ? "block" : "none" }}
                    >
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
                    </svg>
                    <svg
                      className="ai-step-check"
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ display: isCompleted ? "block" : "none" }}
                    >
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span
                      className="ai-step-num"
                      style={{
                        display: isRunning || isCompleted ? "none" : "block",
                      }}
                    >
                      {index + 1}
                    </span>
                  </span>
                </div>

                <div className="ai-step-body">
                  <div className="ai-step-header-row">
                    <div className="ai-step-title-wrap">
                      <span className="ai-step-title">{step.title}</span>
                      {step.duration && (
                        <span className="ai-step-duration">
                          {step.duration}
                        </span>
                      )}
                    </div>

                    <div className="ai-step-actions">
                      <button
                        type="button"
                        className="ai-step-copy-btn"
                        title="Copy step telemetry"
                        aria-label={`Copy info for ${step.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          copyText(`${step.title}: ${step.summary || ""}`);
                        }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <rect
                            width="14"
                            height="14"
                            x="8"
                            y="8"
                            rx="2"
                            ry="2"
                          ></rect>
                          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
                        </svg>
                        <span>Copy</span>
                      </button>

                      {step.details && (
                        <button
                          type="button"
                          className="ai-step-drawer-toggle"
                          aria-expanded={isDrawerOpen ? "true" : "false"}
                          title="Inspect payload"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleDrawer(index);
                          }}
                        >
                          <span>Inspect</span>
                          <svg
                            className="ai-drawer-icon"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            style={{
                              transform: isDrawerOpen
                                ? "rotate(180deg)"
                                : undefined,
                            }}
                          >
                            <path d="m6 9 6 6 6-6"></path>
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>

                  {step.summary && (
                    <span className="ai-step-summary">{step.summary}</span>
                  )}

                  {step.details && (
                    <div className="ai-step-drawer" hidden={!isDrawerOpen}>
                      <div className="ai-drawer-top">
                        <span className="ai-drawer-label">
                          Diagnostic Telemetry Payload
                        </span>
                        <button
                          type="button"
                          className="ai-drawer-copy-code"
                          title="Copy code"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyCode(step.details || "");
                          }}
                        >
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <rect
                              width="14"
                              height="14"
                              x="8"
                              y="8"
                              rx="2"
                              ry="2"
                            ></rect>
                            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path>
                          </svg>
                          <span>Copy Code</span>
                        </button>
                      </div>
                      <pre className="ai-drawer-pre">
                        <code>{step.details}</code>
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
