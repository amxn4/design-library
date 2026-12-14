"use client";

import * as React from "react";

export interface MatteStep {
  label: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

export interface MatteStepsNavigationProps {
  steps?: MatteStep[];
  ariaLabel?: string;
  backLabel?: string;
  continueLabel?: string;
  restartLabel?: string;
  className?: string;
}

const FileIcon = (
  <svg
    viewBox="0 0 28 28"
    xmlns="http://www.w3.org/2000/svg"
    focusable="false"
    aria-hidden="true"
  >
    <path d="M7 4h10l6 6v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm10 0v6h6" />
  </svg>
);

const EditIcon = (
  <svg
    viewBox="0 0 28 28"
    xmlns="http://www.w3.org/2000/svg"
    focusable="false"
    aria-hidden="true"
  >
    <path d="m5 23 1.5-5.5L19 5a2.8 2.8 0 0 1 4 4L10.5 21.5 5 23ZM16.5 7.5l4 4M6.5 17.5l4 4" />
  </svg>
);

const CheckIcon = (
  <svg
    viewBox="0 0 28 28"
    xmlns="http://www.w3.org/2000/svg"
    focusable="false"
    aria-hidden="true"
  >
    <path d="m5 14 6 6L23 8" />
  </svg>
);

const ChevronIcon = (
  <svg
    viewBox="0 0 28 28"
    xmlns="http://www.w3.org/2000/svg"
    focusable="false"
    aria-hidden="true"
  >
    <path d="m8 11 6 6 6-6" />
  </svg>
);

const DEFAULT_STEPS: MatteStep[] = [
  {
    label: "Details",
    title: "Give your idea a home.",
    description:
      "Start with a clear project brief and a little room to explore.",
    icon: FileIcon,
  },
  {
    label: "Style",
    title: "Make it feel like you.",
    description: "Choose the details that give your project its own character.",
    icon: EditIcon,
  },
  {
    label: "Review",
    title: "Ready for a closer look.",
    description: "Take a final pass through your work before the next chapter.",
    icon: CheckIcon,
  },
];

export default function MatteStepsNavigation({
  steps = DEFAULT_STEPS,
  ariaLabel = "Project setup",
  backLabel = "Back",
  continueLabel = "Continue",
  restartLabel = "Start again",
  className = "",
}: MatteStepsNavigationProps) {
  const [step, setStep] = React.useState(0);
  const last = steps.length - 1;
  const firstButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const copyRef = React.useRef<HTMLDivElement | null>(null);
  const prevStep = React.useRef(0);

  const goTo = React.useCallback(
    (index: number) => {
      setStep(Math.max(0, Math.min(last, index)));
    },
    [last],
  );

  const handleBack = () => {
    const next = Math.max(0, step - 1);
    goTo(next);
    if (next === 0) {
      requestAnimationFrame(() => firstButtonRef.current?.focus());
    }
  };

  const handleForward = () => goTo(step === last ? 0 : step + 1);

  React.useEffect(() => {
    if (prevStep.current === step) return;
    prevStep.current = step;
    const node = copyRef.current;
    if (!node || typeof window === "undefined" || !node.animate) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;
    node.animate([{ opacity: 0.55 }, { opacity: 1 }], {
      duration: 180,
      easing: "ease-out",
    });
  }, [step]);

  const active = steps[step];

  return (
    <div
      className={["nav-demo", "nav-next", className].filter(Boolean).join(" ")}
      data-navigation="steps"
      data-ready="true"
    >
      <div className="nav-surface steps-surface">
        <nav
          className="step-track"
          aria-label={ariaLabel}
          style={
            {
              "--step-progress": last === 0 ? 0 : step / last,
            } as React.CSSProperties
          }
        >
          <span className="step-line" aria-hidden="true" />
          {steps.map((s, i) => (
            <button
              key={s.label}
              type="button"
              data-step={i}
              data-complete={i < step ? "true" : "false"}
              aria-current={i === step ? "step" : undefined}
              ref={i === 0 ? firstButtonRef : undefined}
              onClick={() => {
                if (i !== step) goTo(i);
              }}
            >
              <span className="step-circle">
                <i className="menu-glyph" aria-hidden="true">
                  {s.icon}
                </i>
              </span>
              <span>{s.label}</span>
            </button>
          ))}
        </nav>
        <section className="step-copy" aria-live="polite" ref={copyRef}>
          <h3>{active.title}</h3>
          <p>{active.description}</p>
        </section>
        <div className="step-actions">
          <button
            type="button"
            data-back
            disabled={step === 0}
            onClick={handleBack}
          >
            {backLabel}
          </button>
          <button type="button" data-forward onClick={handleForward}>
            {step === last ? (
              restartLabel
            ) : (
              <>
                {continueLabel}{" "}
                <i className="menu-glyph arrow-right" aria-hidden="true">
                  {ChevronIcon}
                </i>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
