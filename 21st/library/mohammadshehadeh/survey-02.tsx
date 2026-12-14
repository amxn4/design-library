// Feedback Survey from Hirael <https://hirael.com/blocks/survey/survey-02>
// MIT · Mohammad Shehadeh · https://github.com/MohammadShehadeh/hirael

"use client";

import * as React from "react";
import { ChevronLeft, RotateCcw, CheckIcon } from "lucide-react";
import { Questionnaire as QuestionnairePrimitive } from "@shadcn/react/questionnaire";

import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";

// --- Inlined questionnaire primitives (moved here to avoid a brittle cross-file import) ---

function Questionnaire({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Root>) {
  return (
    <QuestionnairePrimitive.Root
      data-slot="questionnaire"
      className={cn("flex w-full min-w-0 flex-col gap-6", className)}
      {...props}
    />
  );
}

function QuestionnaireProgress({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Progress>) {
  return (
    <QuestionnairePrimitive.Progress
      data-slot="questionnaire-progress"
      className={cn(
        "min-h-[1lh] w-fit min-w-[14ch] text-xs font-medium text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

function QuestionnaireItem({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Item>) {
  return (
    <QuestionnairePrimitive.Item
      data-slot="questionnaire-item"
      className={cn(
        "flex min-w-0 flex-col gap-5 border-0 p-0 outline-none",
        className,
      )}
      {...props}
    />
  );
}

function QuestionnaireTitle({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Title>) {
  return (
    <QuestionnairePrimitive.Title
      data-slot="questionnaire-title"
      className={cn(
        "text-base font-semibold text-pretty [&:not(:has(~[data-slot=questionnaire-description]))]:mb-5",
        className,
      )}
      {...props}
    />
  );
}

function QuestionnaireDescription({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Description>) {
  return (
    <QuestionnairePrimitive.Description
      data-slot="questionnaire-description"
      className={cn("text-sm text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

function QuestionnaireChoices({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Choices>) {
  return (
    <QuestionnairePrimitive.Choices
      data-slot="questionnaire-choices"
      className={cn(
        "group/questionnaire-choices grid min-w-0 gap-3",
        className,
      )}
      {...props}
    />
  );
}

function QuestionnaireChoice({
  children,
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Choice>) {
  return (
    <QuestionnairePrimitive.Choice
      data-slot="questionnaire-choice"
      className={cn(
        "group/questionnaire-choice relative flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-input bg-transparent px-4 py-3.5 text-start text-sm shadow-xs transition-colors outline-none select-none hover:bg-muted/50 has-[>input:focus-visible]:border-ring has-[>input:focus-visible]:ring-3 has-[>input:focus-visible]:ring-ring/50 data-invalid:border-destructive dark:bg-input/20 data-checked:border-primary/40 data-checked:bg-muted dark:data-checked:bg-muted",
        "data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <QuestionnairePrimitive.ChoiceInput
        data-slot="questionnaire-choice-input"
        className="absolute inset-0 z-10 size-full cursor-pointer opacity-0"
      />
      <span
        aria-hidden="true"
        data-slot="questionnaire-choice-indicator"
        className="pointer-events-none relative flex size-4 shrink-0 translate-y-[--spacing(0.45)] items-center justify-center rounded-[4px] border border-input group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 group-data-[type=radio]/questionnaire-choice:rounded-full group-data-checked/questionnaire-choice:border-primary group-data-checked/questionnaire-choice:bg-primary group-data-checked/questionnaire-choice:text-primary-foreground dark:bg-input/30 dark:group-data-checked/questionnaire-choice:bg-primary"
      >
        <span
          data-slot="questionnaire-choice-indicator-dot"
          className="hidden size-2 rounded-full bg-primary-foreground group-data-[type=checkbox]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block"
        />
        <CheckIcon
          data-slot="questionnaire-choice-indicator-check"
          className="hidden size-3.5 group-data-[type=radio]/questionnaire-choice:hidden group-data-checked/questionnaire-choice:block"
        />
      </span>
      <QuestionnairePrimitive.ChoiceLabel
        data-slot="questionnaire-choice-label"
        className="flex min-w-0 flex-1 flex-col gap-1 leading-snug"
      >
        {children}
      </QuestionnairePrimitive.ChoiceLabel>
      <QuestionnairePrimitive.ChoiceShortcut
        data-slot="questionnaire-choice-shortcut"
        className="pointer-events-none ms-auto hidden size-5 shrink-0 translate-y-[--spacing(0.45)] items-center justify-center rounded-md border border-input bg-background font-mono text-[0.625rem] leading-none font-medium text-muted-foreground shadow-xs group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 group-data-[shortcut]/questionnaire-choice:inline-flex"
      />
    </QuestionnairePrimitive.Choice>
  );
}

function QuestionnaireChoiceDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="questionnaire-choice-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  );
}

function QuestionnaireInput({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Input>) {
  return (
    <div
      data-slot="questionnaire-input-wrapper"
      className="group/questionnaire-input relative w-full min-w-0"
    >
      <QuestionnairePrimitive.Input
        data-slot="questionnaire-input"
        className={cn(
          "h-9 min-h-11 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-1 text-base shadow-xs transition-[color,box-shadow,background-color] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 sm:min-h-0 md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
          "selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground",
          className,
        )}
        {...props}
      />
    </div>
  );
}

function QuestionnaireError({
  className,
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Error>) {
  return (
    <QuestionnairePrimitive.Error
      data-slot="questionnaire-error"
      className={cn("text-sm text-destructive", className)}
      {...props}
    />
  );
}

function QuestionnaireActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="questionnaire-actions"
      className={cn(
        "grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 sm:min-h-9",
        className,
      )}
      {...props}
    />
  );
}

function QuestionnairePrevious({
  children,
  className,
  size = "default",
  variant = "outline",
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Previous> &
  Pick<React.ComponentProps<typeof Button>, "size" | "variant">) {
  return (
    <QuestionnairePrimitive.Previous
      data-slot="questionnaire-previous"
      data-size={size}
      data-variant={variant}
      className={cn(
        buttonVariants({ size, variant }),
        "col-start-1 row-start-1 min-h-11 justify-self-start sm:min-h-0",
        className,
      )}
      {...props}
    >
      {children ?? "Previous"}
    </QuestionnairePrimitive.Previous>
  );
}

function QuestionnaireSkip({
  children,
  className,
  size = "default",
  variant = "outline",
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Skip> &
  Pick<React.ComponentProps<typeof Button>, "size" | "variant">) {
  return (
    <QuestionnairePrimitive.Skip
      data-slot="questionnaire-skip"
      data-size={size}
      data-variant={variant}
      className={cn(
        buttonVariants({ size, variant }),
        "col-start-2 row-start-1 min-h-11 justify-self-end sm:min-h-0",
        className,
      )}
      {...props}
    >
      {children ?? "Skip"}
    </QuestionnairePrimitive.Skip>
  );
}

function QuestionnaireNext({
  children,
  className,
  size = "default",
  variant = "default",
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Next> &
  Pick<React.ComponentProps<typeof Button>, "size" | "variant">) {
  return (
    <QuestionnairePrimitive.Next
      data-slot="questionnaire-next"
      data-size={size}
      data-variant={variant}
      className={cn(
        buttonVariants({ size, variant }),
        "col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0",
        className,
      )}
      {...props}
    >
      {children ?? "Next"}
    </QuestionnairePrimitive.Next>
  );
}

function QuestionnaireSubmit({
  children,
  className,
  size = "default",
  variant = "default",
  ...props
}: React.ComponentProps<typeof QuestionnairePrimitive.Submit> &
  Pick<React.ComponentProps<typeof Button>, "size" | "variant">) {
  return (
    <QuestionnairePrimitive.Submit
      data-slot="questionnaire-submit"
      data-size={size}
      data-variant={variant}
      className={cn(
        buttonVariants({ size, variant }),
        "col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0",
        className,
      )}
      {...props}
    >
      {children ?? "Submit"}
    </QuestionnairePrimitive.Submit>
  );
}

// --- End of inlined questionnaire primitives ---

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const ENTER = `animate-in fade-in slide-in-from-bottom-4 duration-500 ${EASE} fill-mode-both motion-reduce:animate-none`;
const SWAP = `animate-in fade-in duration-300 ${EASE} fill-mode-both motion-reduce:animate-none`;
const ITEM_IN = `data-active:animate-in data-active:fade-in-0 data-active:slide-in-from-bottom-2 data-active:duration-300 ${EASE} motion-reduce:data-active:animate-none`;

type QuestionId = "source" | "features" | "setup" | "notes";

interface Answers {
  source: string;
  features: string[];
  setup: string;
  notes: string;
}

const QUESTIONS: readonly {
  name: QuestionId;
  title: string;
  required: boolean;
}[] = [
  {
    name: "source",
    title: "How did you first hear about Hirael?",
    required: true,
  },
  {
    name: "features",
    title: "Which features does your team use most?",
    required: true,
  },
  {
    name: "setup",
    title: "How easy was it to set up your workspace?",
    required: true,
  },
  { name: "notes", title: "Anything else we should know?", required: false },
];

const LAST_QUESTION = QUESTIONS[QUESTIONS.length - 1].name;

const SOURCES = [
  { value: "colleague", label: "A colleague recommended it" },
  { value: "search", label: "A search engine" },
  { value: "review-site", label: "A review site like G2" },
  { value: "newsletter", label: "A newsletter or blog post" },
  { value: "other", label: "Somewhere else" },
] as const;

const FEATURES = [
  { value: "shared-inbox", label: "Shared inbox" },
  { value: "saved-replies", label: "Saved replies" },
  { value: "assignment", label: "Assignment rules" },
  { value: "comments", label: "Inline comments" },
  { value: "reports", label: "Reports" },
  { value: "integrations", label: "Integrations" },
] as const;

const MAX_FEATURES = 3;

const SETUP_LABELS = [
  "Very hard",
  "Hard",
  "Okay",
  "Easy",
  "Very easy",
] as const;

const EMPTY_ANSWERS: Answers = {
  source: "",
  features: [],
  setup: "",
  notes: "",
};

const formatAnswer = (name: QuestionId, answers: Answers): string | null => {
  switch (name) {
    case "source":
      return (
        SOURCES.find((option) => option.value === answers.source)?.label ?? null
      );
    case "features":
      return answers.features.length
        ? FEATURES.filter((option) => answers.features.includes(option.value))
            .map((option) => option.label)
            .join(", ")
        : null;
    case "setup":
      return answers.setup
        ? `${answers.setup} of 5, ${SETUP_LABELS[Number(answers.setup) - 1]}`
        : null;
    case "notes":
      return answers.notes.trim() || null;
  }
};

// Progress fills by translating left, which starts from the wrong edge in RTL; this track scales from the start edge.
const ProgressTrack = ({ value }: { value: number }) => (
  <span
    data-slot="feedback-survey-track"
    aria-hidden
    className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted"
  >
    <span
      className="block h-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out motion-reduce:transition-none rtl:origin-right"
      style={{ transform: `scaleX(${value})` }}
    />
  </span>
);

const Survey02 = () => {
  const [round, setRound] = React.useState(0);
  const [item, setItem] = React.useState<string>(QUESTIONS[0].name);
  const [features, setFeatures] = React.useState<string[]>([]);
  const [answers, setAnswers] = React.useState<Answers>(EMPTY_ANSWERS);
  const [reviewing, setReviewing] = React.useState(false);
  const [returnToReview, setReturnToReview] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const atFeatureLimit = features.length >= MAX_FEATURES;

  const toggleFeature = (value: string, checked: boolean) =>
    setFeatures((current) =>
      checked
        ? [...current, value].slice(0, MAX_FEATURES)
        : current.filter((feature) => feature !== value),
    );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setAnswers({
      source: String(data.get("source") ?? ""),
      features,
      setup: String(data.get("setup") ?? ""),
      notes: String(data.get("notes") ?? ""),
    });
    setReturnToReview(false);
    setReviewing(true);
  };

  const edit = (name: QuestionId) => {
    setReturnToReview(true);
    setReviewing(false);
    setItem(name);
  };

  const backToQuestions = () => {
    setReviewing(false);
    setItem(LAST_QUESTION);
  };

  // Submitting re-validates every item and lands back on the review step.
  const saveAndReview = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!returnToReview) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  };

  const restart = () => {
    setRound((current) => current + 1);
    setItem(QUESTIONS[0].name);
    setFeatures([]);
    setAnswers(EMPTY_ANSWERS);
    setReviewing(false);
    setReturnToReview(false);
    setSubmitted(false);
  };

  return (
    <section
      data-slot="feedback-survey"
      aria-labelledby="survey-02-heading"
      className="bg-background py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-xl px-6">
        <div
          data-slot="feedback-survey-card"
          className={cn(
            ENTER,
            "overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-xs",
          )}
        >
          {submitted ? (
            <div
              data-slot="feedback-survey-done"
              role="status"
              className={cn(SWAP, "flex flex-col gap-6 p-6 sm:p-8")}
            >
              <div className="flex flex-col gap-2">
                <span className="text-xs text-muted-foreground uppercase">
                  Response sent
                </span>
                <h2
                  id="survey-02-heading"
                  className="text-xl font-semibold tracking-tight"
                >
                  Thanks, your feedback is in
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  We read every response. If we ship something you asked for, we
                  will let you know by email.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-fit"
                onClick={restart}
              >
                <RotateCcw aria-hidden />
                Start over
              </Button>
            </div>
          ) : (
            <Questionnaire
              key={round}
              item={item}
              items={QUESTIONS}
              onItemChange={setItem}
              onSubmit={handleSubmit}
            >
              {/* One child, so the root's gap never splits the card's hairline sections. */}
              <div data-slot="feedback-survey-body" className="flex flex-col">
                <div
                  data-slot="feedback-survey-header"
                  className="flex items-center gap-4 border-b border-border px-6 py-4"
                >
                  <h2
                    id="survey-02-heading"
                    className="shrink-0 text-sm font-medium"
                  >
                    Hirael feedback
                  </h2>
                  <QuestionnaireProgress
                    className="flex-1"
                    render={(props, state) => (
                      <div {...props}>
                        <span className="flex items-center gap-4">
                          <ProgressTrack
                            value={
                              reviewing ? 1 : state.current / (state.total || 1)
                            }
                          />
                          <span className="shrink-0">
                            {reviewing
                              ? "Review"
                              : `Question ${state.current} of ${state.total}`}
                          </span>
                        </span>
                      </div>
                    )}
                  />
                </div>

                <div
                  data-slot="feedback-survey-step"
                  hidden={reviewing}
                  className="min-h-80 px-6 py-6"
                >
                  <QuestionnaireItem name="source" required className={ITEM_IN}>
                    <QuestionnaireTitle>
                      {QUESTIONS[0].title}
                    </QuestionnaireTitle>
                    <QuestionnaireDescription>
                      Pick one.
                    </QuestionnaireDescription>
                    <QuestionnaireChoices>
                      {SOURCES.map((option) => (
                        <QuestionnaireChoice
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </QuestionnaireChoice>
                      ))}
                    </QuestionnaireChoices>
                    <QuestionnaireError>
                      Pick one option to continue.
                    </QuestionnaireError>
                  </QuestionnaireItem>

                  <QuestionnaireItem
                    name="features"
                    multiple
                    required
                    className={ITEM_IN}
                  >
                    <QuestionnaireTitle>
                      {QUESTIONS[1].title}
                    </QuestionnaireTitle>
                    <QuestionnaireDescription aria-live="polite">
                      Pick up to {MAX_FEATURES}.{" "}
                      <span className="tabular-nums">
                        {features.length} of {MAX_FEATURES} picked.
                      </span>
                    </QuestionnaireDescription>
                    <QuestionnaireChoices className="sm:grid-cols-2">
                      {FEATURES.map((option) => {
                        const checked = features.includes(option.value);

                        return (
                          <QuestionnaireChoice
                            key={option.value}
                            value={option.value}
                            checked={checked}
                            disabled={!checked && atFeatureLimit}
                            onChange={(event) =>
                              toggleFeature(option.value, event.target.checked)
                            }
                          >
                            {option.label}
                          </QuestionnaireChoice>
                        );
                      })}
                    </QuestionnaireChoices>
                    <QuestionnaireError>
                      Pick at least one feature.
                    </QuestionnaireError>
                  </QuestionnaireItem>

                  <QuestionnaireItem name="setup" required className={ITEM_IN}>
                    <QuestionnaireTitle>
                      {QUESTIONS[2].title}
                    </QuestionnaireTitle>
                    <QuestionnaireDescription>
                      From 1, very hard, to 5, very easy.
                    </QuestionnaireDescription>
                    <QuestionnaireChoices>
                      {SETUP_LABELS.map((label, index) => (
                        <QuestionnaireChoice
                          key={label}
                          value={String(index + 1)}
                        >
                          <span className="flex items-baseline gap-2">
                            <span className="font-medium tabular-nums">
                              {index + 1}
                            </span>{" "}
                            <QuestionnaireChoiceDescription>
                              {label}
                            </QuestionnaireChoiceDescription>
                          </span>
                        </QuestionnaireChoice>
                      ))}
                    </QuestionnaireChoices>
                    <QuestionnaireError>
                      Pick a rating from 1 to 5.
                    </QuestionnaireError>
                  </QuestionnaireItem>

                  <QuestionnaireItem name="notes" className={ITEM_IN}>
                    <QuestionnaireTitle>
                      {QUESTIONS[3].title}
                    </QuestionnaireTitle>
                    <QuestionnaireDescription>
                      Optional. A bug, an idea, or something that got in your
                      way.
                    </QuestionnaireDescription>
                    <QuestionnaireInput
                      aria-label="Your comment"
                      maxLength={600}
                      placeholder="The Zendesk import skipped our closed tickets."
                    />
                    <QuestionnaireError>
                      Write a comment or skip this question.
                    </QuestionnaireError>
                  </QuestionnaireItem>
                </div>

                {reviewing ? (
                  <div
                    data-slot="feedback-survey-review"
                    className={cn(
                      SWAP,
                      "flex min-h-80 flex-col gap-4 px-6 py-6",
                    )}
                  >
                    <div className="flex flex-col gap-1">
                      <h3 className="text-base font-medium">
                        Check your answers
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Nothing is sent until you submit.
                      </p>
                    </div>
                    <dl className="flex flex-col divide-y divide-border border-y border-border">
                      {QUESTIONS.map((question, index) => {
                        const answer = formatAnswer(question.name, answers);

                        return (
                          <div
                            key={question.name}
                            data-slot="feedback-survey-review-item"
                            className="flex items-start justify-between gap-4 py-3"
                          >
                            <div className="flex min-w-0 flex-col gap-1">
                              <dt className="text-sm text-muted-foreground">
                                {question.title}
                              </dt>
                              <dd
                                className={cn(
                                  "text-sm",
                                  answer
                                    ? "font-medium"
                                    : "text-muted-foreground",
                                )}
                              >
                                {answer ?? "Skipped"}
                              </dd>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              aria-label={`Edit answer to question ${index + 1}`}
                              onClick={() => edit(question.name)}
                            >
                              Edit
                            </Button>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                ) : null}

                <div
                  data-slot="feedback-survey-footer"
                  className="border-t border-border px-6 py-4"
                >
                  {reviewing ? (
                    <div className="flex items-center justify-between gap-3">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={backToQuestions}
                      >
                        <ChevronLeft aria-hidden className="rtl:rotate-180" />
                        Back
                      </Button>
                      <Button type="button" onClick={() => setSubmitted(true)}>
                        Submit
                      </Button>
                    </div>
                  ) : (
                    <QuestionnaireActions>
                      <QuestionnairePrevious />
                      <QuestionnaireSkip />
                      <QuestionnaireNext onClick={saveAndReview}>
                        {returnToReview ? "Save and review" : "Next"}
                      </QuestionnaireNext>
                      <QuestionnaireSubmit>
                        {returnToReview ? "Save and review" : "Review"}
                      </QuestionnaireSubmit>
                    </QuestionnaireActions>
                  )}
                </div>
              </div>
            </Questionnaire>
          )}
        </div>
      </div>
    </section>
  );
};

export default Survey02;
