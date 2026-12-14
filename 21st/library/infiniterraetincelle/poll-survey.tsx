"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Send,
  Users,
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

export type SurveyOption = {
  id: string;
  label: string;
  description?: string;
};

export type SurveyQuestion = {
  id: string;
  prompt: string;
  description?: string;
  options: SurveyOption[];
};

export type PollSurveyProps = React.ComponentProps<"div"> & {
  questions: SurveyQuestion[];
  title?: string;
  description?: string;
  /** Changes the deterministic result distribution. @default 7 */
  seed?: number;
  /** Called with every answer once the last question is submitted. */
  onComplete?: (answers: Record<string, string>) => void;
  /** Called when the visitor restarts the survey from the results. */
  onRestart?: () => void;
};

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function computeShares(
  question: SurveyQuestion,
  seed: number,
  selectedId?: string,
): number[] {
  if (question.options.length === 0) return [];
  const weights = question.options.map((option) => {
    const base = 1 + (hashString(`${question.id}:${option.id}:${seed}`) % 60) / 10;
    return base + (option.id === selectedId ? 1.5 : 0);
  });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const raw = weights.map((weight) => (total === 0 ? 0 : (weight / total) * 100));
  const floors = raw.map((value) => Math.floor(value));
  let remainder = 100 - floors.reduce((sum, value) => sum + value, 0);
  const order = raw
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((left, right) => right.fraction - left.fraction);
  const result = floors.slice();
  let cursor = 0;
  while (remainder > 0 && order.length > 0) {
    const entry = order[cursor % order.length];
    if (entry) result[entry.index] = (result[entry.index] ?? 0) + 1;
    remainder -= 1;
    cursor += 1;
  }
  return result;
}

/**
 * A multi-step survey with a directional question transition, a progress bar,
 * keyboard-driven radio cards, a validation gate on each step and a results
 * view whose bars grow to a deterministic distribution that includes the
 * visitor's own answers.
 *
 * @requires react, motion/react, lucide-react
 */
export function PollSurvey({
  questions,
  title = "Product survey",
  description = "Four quick questions to shape the next release.",
  seed = 7,
  onComplete,
  onRestart,
  className,
  ...props
}: PollSurveyProps) {
  const reduce = useHydratedReducedMotion();
  const [step, setStep] = React.useState(0);
  const [direction, setDirection] = React.useState(1);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [submitted, setSubmitted] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");
  const optionRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const question = questions[step];
  const selectedId = question ? answers[question.id] : undefined;
  const answeredCount = questions.filter((entry) => answers[entry.id]).length;
  const progress =
    questions.length === 0
      ? 0
      : submitted
        ? 100
        : Math.round((answeredCount / questions.length) * 100);

  const participants = React.useMemo(
    () => 180 + (hashString(`poll:${seed}`) % 420),
    [seed],
  );

  const results = React.useMemo(
    () =>
      questions.map((entry) => ({
        question: entry,
        shares: computeShares(entry, seed, answers[entry.id]),
      })),
    [questions, seed, answers],
  );

  const handleOptionKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentId: string,
    options: SurveyOption[],
  ) => {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "ArrowUp" &&
      event.key !== "ArrowDown"
    ) {
      return;
    }
    event.preventDefault();
    const index = options.findIndex((option) => option.id === currentId);
    const offset =
      event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const next = options[(index + offset + options.length) % options.length];
    if (next && question) {
      setAnswers((current) => ({ ...current, [question.id]: next.id }));
      setAnnouncement(`${next.label} selected.`);
      optionRefs.current.get(next.id)?.focus();
    }
  };

  const goNext = () => {
    if (!question || !selectedId) return;
    if (step >= questions.length - 1) {
      setSubmitted(true);
      setAnnouncement("Answers submitted. Results are ready.");
      onComplete?.(answers);
      return;
    }
    setDirection(1);
    setStep((current) => current + 1);
    setAnnouncement(`Question ${step + 2} of ${questions.length}.`);
  };

  const goBack = () => {
    if (step === 0) return;
    setDirection(-1);
    setStep((current) => current - 1);
    setAnnouncement(`Question ${step} of ${questions.length}.`);
  };

  const restart = () => {
    setSubmitted(false);
    setStep(0);
    setDirection(1);
    setAnswers({});
    setAnnouncement("Survey restarted.");
    onRestart?.();
  };

  return (
    <div
      data-slot="poll-survey"
      data-stage={submitted ? "results" : "questions"}
      className={cn(
        "flex w-full max-w-2xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-md bg-primary/10 text-primary">
            <BarChart3 className="size-3.5" aria-hidden="true" />
          </span>
          <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
        </div>
        <p className="text-sm leading-5 text-muted-foreground">{description}</p>
      </div>

      {questions.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          No questions were provided.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                {submitted ? "Results" : `Question ${step + 1} of ${questions.length}`}
              </span>
              <span className="tabular-nums">{progress}% complete</span>
            </div>
            <div
              role="progressbar"
              aria-label="Survey progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="h-1.5 overflow-hidden rounded-full bg-muted"
            >
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 140, damping: 24 }
                }
              />
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {submitted ? (
              <motion.div
                key="results"
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
                className="flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-border bg-muted/30 p-4">
                  <div className="flex flex-col gap-0.5">
                    <h4 className="flex items-center gap-2 text-base font-semibold">
                      <BarChart3 className="size-4 text-primary" aria-hidden="true" />
                      Thanks for taking part
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Here is how the group answered. Your own picks are marked.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    <Users className="size-3.5" aria-hidden="true" />
                    {participants} responses
                  </span>
                </div>

                {results.map(({ question: entry, shares }) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-border bg-background p-4"
                  >
                    <p className="text-sm font-medium">{entry.prompt}</p>
                    <div className="mt-3 flex flex-col gap-1.5">
                      {entry.options.map((option, index) => {
                        const percent = shares[index] ?? 0;
                        const chosen = answers[entry.id] === option.id;
                        return (
                          <div
                            key={option.id}
                            className={cn(
                              "relative overflow-hidden rounded-lg border",
                              chosen ? "border-primary/40" : "border-border/70",
                            )}
                          >
                            <motion.div
                              className={cn(
                                "absolute inset-y-0 left-0",
                                chosen ? "bg-primary/20" : "bg-muted-foreground/10",
                              )}
                              initial={reduce ? false : { width: 0 }}
                              animate={{ width: `${percent}%` }}
                              transition={{
                                duration: reduce ? 0 : 0.6,
                                delay: reduce ? 0 : index * 0.05,
                                ease: EASE,
                              }}
                              aria-hidden="true"
                            />
                            <div className="relative flex items-center justify-between gap-2 px-3 py-2">
                              <span className="flex min-w-0 items-center gap-1.5">
                                <span className="truncate text-xs font-medium">
                                  {option.label}
                                </span>
                                {chosen ? (
                                  <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-px text-[9px] font-semibold uppercase tracking-wide text-primary">
                                    Your answer
                                  </span>
                                ) : null}
                              </span>
                              <span className="shrink-0 text-xs font-semibold tabular-nums">
                                {percent}%
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={restart}
                  className="inline-flex items-center gap-1.5 self-start rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Take the survey again
                </button>
              </motion.div>
            ) : question ? (
              <motion.div
                key={question.id}
                initial={reduce ? false : { opacity: 0, x: direction * 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, x: direction * -24, transition: { duration: 0.18 } }
                }
                transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
                className="flex flex-col gap-4 rounded-xl border border-border bg-background p-4 sm:p-5"
              >
                <div className="flex flex-col gap-1">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Question {step + 1}
                  </p>
                  <h4
                    id={`survey-prompt-${question.id}`}
                    className="text-base font-semibold leading-6"
                  >
                    {question.prompt}
                  </h4>
                  {question.description ? (
                    <p className="text-xs leading-5 text-muted-foreground">
                      {question.description}
                    </p>
                  ) : null}
                </div>

                <div
                  role="radiogroup"
                  aria-labelledby={`survey-prompt-${question.id}`}
                  className="grid gap-2"
                >
                  {question.options.map((option, index) => {
                    const selected = selectedId === option.id;
                    const tabbable = selected || (!selectedId && index === 0);
                    return (
                      <button
                        key={option.id}
                        ref={(element) => {
                          if (element) optionRefs.current.set(option.id, element);
                          else optionRefs.current.delete(option.id);
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={tabbable ? 0 : -1}
                        onClick={() => {
                          setAnswers((current) => ({
                            ...current,
                            [question.id]: option.id,
                          }));
                          setAnnouncement(`${option.label} selected.`);
                        }}
                        onKeyDown={(event) =>
                          handleOptionKeyDown(event, option.id, question.options)
                        }
                        className={cn(
                          "flex items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          selected
                            ? "border-primary/50 bg-primary/[0.05]"
                            : "border-border bg-background hover:bg-muted/40",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border",
                            selected ? "border-primary" : "border-muted-foreground/40",
                          )}
                          aria-hidden="true"
                        >
                          <AnimatePresence initial={false}>
                            {selected ? (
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
                                className="grid size-3 place-items-center rounded-full bg-primary text-primary-foreground"
                              >
                                <Check className="size-2" strokeWidth={4} aria-hidden="true" />
                              </motion.span>
                            ) : null}
                          </AnimatePresence>
                        </span>
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-sm font-medium">{option.label}</span>
                          {option.description ? (
                            <span className="text-xs leading-5 text-muted-foreground">
                              {option.description}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <button
                    type="button"
                    onClick={goBack}
                    disabled={step === 0}
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ChevronLeft className="size-3.5" aria-hidden="true" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={!selectedId}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {step >= questions.length - 1 ? (
                      <>
                        <Send className="size-3.5" aria-hidden="true" />
                        Submit answers
                      </>
                    ) : (
                      <>
                        Next question
                        <ChevronRight className="size-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </>
      )}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default PollSurvey;

