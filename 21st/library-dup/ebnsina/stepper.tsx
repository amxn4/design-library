"use client";

import * as React from "react";
import { AlertCircleIcon, Tick02Icon } from "@hugeicons/core-free-icons";

type IconNode = readonly (readonly [string, Record<string, string | number>])[];

/** Renders a hugeicons icon-node array (tag + attrs pairs) as an inline svg. */
function StepIcon({
  icon,
  size = 18,
  label,
  strokeWidth,
  ...rest
}: {
  icon: IconNode;
  size?: number | string;
  label?: string;
  strokeWidth?: number;
} & React.SVGAttributes<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
      focusable="false"
      {...rest}
    >
      {icon.map(([Tag, attrs], i) => {
        const { key: _key, ...rest2 } = attrs as Record<string, unknown>;
        const mapped: Record<string, unknown> = { ...rest2 };
        if ("strokeWidth" in mapped && strokeWidth)
          mapped.strokeWidth = strokeWidth;
        const El = Tag as any;
        return <El key={i} {...mapped} />;
      })}
    </svg>
  );
}

export interface StepperStep {
  label: string;
  description?: string;
  /** Something to fix on that step, shown in place of its description. */
  error?: string;
}

export interface StepperProps {
  steps: StepperStep[];
  /** Index of the step in progress; steps before it are done. */
  current?: number;
  /** Called when a finished step is chosen, to go back to it. Without it, steps can't be chosen. */
  onstep?: (index: number) => void;
  label?: string;
  /** vertical: markers down the side with names beside them, for sidebars and narrow columns. */
  orientation?: "horizontal" | "vertical";
}

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export default function Stepper({
  steps,
  current = 0,
  onstep,
  label = "Progress",
  orientation = "horizontal",
}: StepperProps) {
  const last = steps.length - 1;
  // How far the track is filled: from the first marker to the current one.
  const fill = last > 0 ? Math.min(current, last) / last : 0;
  const activeIndex = Math.min(current, last);

  return (
    <nav aria-label={label} className={cx("ui-stepper stepper", orientation)}>
      {/* Narrow screens show only the current step's name; this says where it is in the list. */}
      <p className="count" aria-hidden="true">
        Step {activeIndex + 1} of {steps.length}: {steps[activeIndex]?.label}
      </p>
      <div
        className="rail"
        style={{ ["--n" as any]: steps.length } as React.CSSProperties}
      >
        <span className="track" aria-hidden="true">
          <span
            className="fill"
            style={{ ["--fill" as any]: fill } as React.CSSProperties}
          />
        </span>
        <ol>
          {steps.map((step, i) => {
            const state =
              i < current ? "done" : i === current ? "current" : "next";
            const inner = (
              <React.Fragment>
                <span className="marker" aria-hidden="true">
                  {step.error ? (
                    <span className="tick">
                      <StepIcon
                        icon={AlertCircleIcon as unknown as IconNode}
                        size={16}
                        strokeWidth={2}
                      />
                    </span>
                  ) : state === "done" ? (
                    <span className="tick">
                      <StepIcon
                        icon={Tick02Icon as unknown as IconNode}
                        size={14}
                        strokeWidth={2.5}
                      />
                    </span>
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="text">
                  {/* One hidden phrase for screen readers, and the visible label hidden from them. */}
                  <span className="sr-only">
                    Step {i + 1} of {steps.length}: {step.label}
                    {state === "done"
                      ? ", completed"
                      : state === "current"
                        ? ", current"
                        : ""}
                    {step.error ? `, needs attention: ${step.error}` : ""}
                  </span>
                  <span className="name" aria-hidden="true">
                    {step.label}
                  </span>
                  {step.error ? (
                    <span className="description problem" aria-hidden="true">
                      {step.error}
                    </span>
                  ) : step.description ? (
                    <span className="description">{step.description}</span>
                  ) : null}
                </span>
              </React.Fragment>
            );
            return (
              <li
                key={i}
                className={cx(state, step.error && "error")}
                aria-current={state === "current" ? "step" : undefined}
              >
                {/* Vertical: the line down to the next marker, filled once this step is done. */}
                {i < last && <span className="link" aria-hidden="true" />}
                {state === "done" && onstep ? (
                  <button
                    type="button"
                    className="step"
                    onClick={() => onstep(i)}
                  >
                    {inner}
                  </button>
                ) : (
                  <span className="step">{inner}</span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
