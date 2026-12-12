"use client";

import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useState, type CSSProperties, type ReactNode, type Ref } from "react";

import { Check, Pause, X } from "lucide-react";
import { cn } from "../../lib/utils";
import styles from "./stepper.module.css";

export interface StepperStep {
  id: string;
  label: string;
  description?: string;
  /** A step that did not go as planned, whatever its place: "failed" (it ran and did not succeed: a red cross) or
   *  "blocked" (it cannot go on until something happens, an answer, a payment: an orange pause). Said in words too. */
  status?: "failed" | "blocked";
  /** One short line of facts under the label: when it ran, how long it took ("09:42 · 4 s"). */
  meta?: ReactNode;
}
export type StepperOrientation = "horizontal" | "vertical";

export interface StepperClassNames {
  root?: string;
  list?: string;
  step?: string;
  connector?: string;
  fill?: string;
  target?: string;
  mark?: string;
  text?: string;
  label?: string;
  description?: string;
  meta?: string;
  caption?: string;
  count?: string;
  status?: string;
}

export interface StepperProps {
  steps: StepperStep[];
  /** Index of the step in progress; steps before it are done. steps.length means all are done. */
  current: number;
  orientation?: StepperOrientation;
  /** Makes every step a button (jump back to edit, or move a record between stages). */
  onStepSelect?: (index: number) => void;
  /** Descriptions for every step, or only the current one. Default "all". */
  details?: "all" | "current";
  /** Smaller marks and text, for side panels. */
  compact?: boolean;
  /** The list's name. Default "Progress". */
  label?: string;
  /** Said after the last step once everything is done. Default "Complete". */
  completeLabel?: string;
  className?: string;
  style?: CSSProperties;
  classNames?: StepperClassNames;
  ref?: Ref<HTMLDivElement>;
}

/** Where someone is in a multi-step flow: done steps carry a check, the current one a ring, the rest wait. The line
 *  between marks fills as steps complete; a check grows into a mark that is done and the ring draws in on the new
 *  current step. A horizontal stepper narrower than about 480px keeps only its marks in the row and says the current
 *  step, with its description, in one line under it; pointing at or focusing a mark shows its name under it, the names
 *  stay readable to screen readers and every mark stays a button. */
export function Stepper({
  steps,
  current,
  orientation = "horizontal",
  onStepSelect,
  details = "all",
  compact = false,
  label: labelProp,
  completeLabel: completeLabelProp,
  className,
  style,
  classNames,
  ref,
}: StepperProps) {
  const i18n = useMessages("stepper", englishMessages);
  const label = labelProp === undefined ? i18n("label") : labelProp;
  const completeLabel = completeLabelProp === undefined ? i18n("completeLabel") : completeLabelProp;

  const complete = current >= steps.length;
  const now = steps[current];
  // marks morph only for a change made while someone watches, never for the state the stepper first shows: the steps
  // between the last current and this one are the ones that changed
  const [move, setMove] = useState({ from: current, to: current });
  if (move.to !== current) setMove({ from: move.to, to: current });
  const lo = Math.min(move.from, move.to);
  const hi = Math.max(move.from, move.to);
  const moved = move.from !== move.to;
  return (
    <div
      ref={ref}
      style={style}
      data-slot="stepper"
      data-orientation={orientation}
      data-compact={compact ? "" : undefined}
      className={cn(styles.root, classNames?.root, className)}
    >
      <ol aria-label={label} className={cn(styles.list, classNames?.list)} data-slot="stepper-list">
        {steps.map((step, i) => {
          const state = i < current ? "done" : i === current ? "current" : "upcoming";
          const flag = step.status;
          const showDetail = step.description && !compact && (details === "all" || state === "current");
          const Tag = onStepSelect ? "button" : "div";
          return (
            <li
              key={step.id}
              data-slot="stepper-step"
              data-state={state}
              data-status={flag}
              data-changed={moved && i >= lo && i <= hi ? "" : undefined}
              aria-current={state === "current" ? "step" : undefined}
              className={cn(styles.step, classNames?.step)}
            >
              {i < steps.length - 1 && (
                <span aria-hidden data-slot="stepper-connector" className={cn(styles.connector, classNames?.connector)}>
                  <span
                    className={cn(styles.fill, classNames?.fill)}
                    data-slot="stepper-fill"
                    data-filled={i < current ? "" : undefined}
                  />
                </span>
              )}
              <Tag
                {...(onStepSelect ? { type: "button" as const, onClick: () => onStepSelect(i) } : {})}
                className={cn(styles.target, classNames?.target)}
                data-slot="stepper-target"
              >
                <span
                  data-slot="stepper-mark"
                  className={cn(styles.mark, state === "done" && !flag && "m-solid", classNames?.mark)}
                >
                  {flag === "failed" ? (
                    <X strokeWidth={2.5} />
                  ) : flag === "blocked" ? (
                    <Pause strokeWidth={2.5} />
                  ) : state === "done" ? (
                    <Check strokeWidth={2.5} />
                  ) : (
                    i18n.number(i + 1)
                  )}
                  <span className="sr-only">
                    {flag
                      ? i18n(state === "current" ? "currentStatus" : "status", { status: i18n(flag) })
                      : state === "done"
                        ? i18n("done")
                        : state === "current"
                          ? i18n("currentStep")
                          : ""}
                  </span>
                </span>
                <span className={cn(styles.text, classNames?.text)} data-slot="stepper-text">
                  <span data-slot="stepper-label" className={cn(styles.label, classNames?.label)}>
                    {step.label}
                  </span>
                  {step.meta != null && (
                    <span data-slot="stepper-meta" className={cn(styles.meta, classNames?.meta)}>
                      {step.meta}
                    </span>
                  )}
                  {showDetail &&
                    (details === "current" ? (
                      // only the current step says more: it grows in, so the steps after it glide down instead of
                      // jumping a line
                      <span className="enter-grow">
                        <span
                          data-slot="stepper-description"
                          className={cn(styles.description, classNames?.description)}
                        >
                          {step.description}
                        </span>
                      </span>
                    ) : (
                      <span data-slot="stepper-description" className={cn(styles.description, classNames?.description)}>
                        {step.description}
                      </span>
                    ))}
                </span>
              </Tag>
            </li>
          );
        })}
      </ol>
      {!complete && now && (
        <p
          key={current}
          aria-hidden
          data-slot="stepper-caption"
          data-changed={moved ? "" : undefined}
          className={cn(styles.caption, classNames?.caption)}
        >
          <span className={cn(styles.count, classNames?.count)} data-slot="stepper-count">
            {current + 1}/{steps.length}
          </span>
          <span className={cn(styles.label, classNames?.label)}>{now.label}</span>
          {now.description && !compact && (
            <span className={cn(styles.description, classNames?.description)}>{now.description}</span>
          )}
        </p>
      )}
      <p
        role="status"
        data-slot="stepper-status"
        data-complete={complete ? "" : undefined}
        className={cn(styles.status, !complete && "sr-only", classNames?.status)}
      >
        {complete ? (
          <>
            <Check />
            {completeLabel}
          </>
        ) : (
          i18n(now?.status ? "stepOfStatus" : "stepOf", {
            value: current + 1,
            length: steps.length,
            value2: now?.label ?? "",
            status: now?.status ? i18n(now.status) : "",
          })
        )}
      </p>
    </div>
  );
}

export default Stepper;
