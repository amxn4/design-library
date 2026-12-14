"use client";

import * as React from "react";
import { Check } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

interface QuestionnaireChoiceOption {
  value: string;
  label: string;
  description?: string;
}

interface QuestionnaireItemConfig {
  name: string;
  required?: boolean;
  multiple?: boolean;
  choices?: QuestionnaireChoiceOption[];
}

type Answers = Record<string, string | string[]>;
type Errors = Record<string, string>;

interface QuestionnaireContextValue {
  items: QuestionnaireItemConfig[];
  step: number;
  answers: Answers;
  errors: Errors;
  setAnswer: (name: string, value: string | string[]) => void;
  goNext: () => void;
  goPrevious: () => void;
  skip: () => void;
  isFirst: boolean;
  isLast: boolean;
  currentItem: QuestionnaireItemConfig | undefined;
}

const QuestionnaireContext =
  React.createContext<QuestionnaireContextValue | null>(null);

function useQuestionnaire() {
  const ctx = React.useContext(QuestionnaireContext);
  if (!ctx) {
    throw new Error(
      "Questionnaire components must be used within <Questionnaire>",
    );
  }
  return ctx;
}

interface QuestionnaireItemContextValue {
  name: string;
  required?: boolean;
  multiple?: boolean;
}

const QuestionnaireItemContext =
  React.createContext<QuestionnaireItemContextValue | null>(null);

function useQuestionnaireItem() {
  const ctx = React.useContext(QuestionnaireItemContext);
  if (!ctx) {
    throw new Error("This component must be used within <QuestionnaireItem>");
  }
  return ctx;
}

interface QuestionnaireProps extends Omit<
  React.ComponentProps<"form">,
  "onSubmit"
> {
  items: QuestionnaireItemConfig[];
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
  shortcuts?: "numbers";
}

function Questionnaire({
  items,
  onSubmit,
  shortcuts,
  className,
  children,
  ...props
}: QuestionnaireProps) {
  const [step, setStep] = React.useState(0);
  const [answers, setAnswers] = React.useState<Answers>({});
  const [errors, setErrors] = React.useState<Errors>({});

  const currentItem = items[step];
  const isFirst = step === 0;
  const isLast = step === items.length - 1;

  const setAnswer = React.useCallback(
    (name: string, value: string | string[]) => {
      setAnswers((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: "" }));
    },
    [],
  );

  const validate = React.useCallback(
    (item: QuestionnaireItemConfig | undefined) => {
      if (!item?.required) return true;
      const value = answers[item.name];
      const empty = Array.isArray(value) ? value.length === 0 : !value;
      if (empty) {
        setErrors((prev) => ({
          ...prev,
          [item.name]: "This field is required.",
        }));
        return false;
      }
      return true;
    },
    [answers],
  );

  const goNext = React.useCallback(() => {
    if (!validate(currentItem)) return;
    setStep((s) => Math.min(s + 1, items.length - 1));
  }, [validate, currentItem, items.length]);

  const goPrevious = React.useCallback(() => {
    setStep((s) => Math.max(s - 1, 0));
  }, []);

  const skip = React.useCallback(() => {
    setStep((s) => Math.min(s + 1, items.length - 1));
  }, [items.length]);

  React.useEffect(() => {
    if (shortcuts !== "numbers") return;
    function handleKeyDown(event: KeyboardEvent) {
      if (!currentItem?.choices) return;
      const index = Number(event.key);
      if (
        Number.isNaN(index) ||
        index < 1 ||
        index > currentItem.choices.length
      )
        return;
      const choice = currentItem.choices[index - 1];
      if (currentItem.multiple) {
        const existing = Array.isArray(answers[currentItem.name])
          ? (answers[currentItem.name] as string[])
          : [];
        const next = existing.includes(choice.value)
          ? existing.filter((v) => v !== choice.value)
          : [...existing, choice.value];
        setAnswer(currentItem.name, next);
      } else {
        setAnswer(currentItem.name, choice.value);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts, currentItem, answers, setAnswer]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate(currentItem)) return;
    onSubmit?.(event);
  }

  const value: QuestionnaireContextValue = {
    items,
    step,
    answers,
    errors,
    setAnswer,
    goNext,
    goPrevious,
    skip,
    isFirst,
    isLast,
    currentItem,
  };

  return (
    <QuestionnaireContext.Provider value={value}>
      <form onSubmit={handleSubmit} className={className} {...props}>
        {children}
      </form>
    </QuestionnaireContext.Provider>
  );
}

function QuestionnaireItem({
  name,
  required,
  multiple,
  children,
  className,
}: {
  name: string;
  required?: boolean;
  multiple?: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  const { currentItem } = useQuestionnaire();
  if (currentItem?.name !== name) return null;
  return (
    <QuestionnaireItemContext.Provider value={{ name, required, multiple }}>
      <div className={cx("space-y-4", className)}>{children}</div>
    </QuestionnaireItemContext.Provider>
  );
}

function QuestionnaireTitle({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <h3 className={cx("text-base font-semibold text-foreground", className)}>
      {children}
    </h3>
  );
}

function QuestionnaireDescription({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cx("text-sm text-muted-foreground", className)}>{children}</p>
  );
}

function QuestionnaireChoices({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("mt-4 flex flex-col gap-2", className)}>{children}</div>
  );
}

function QuestionnaireChoice({
  value,
  children,
  className,
}: {
  value: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const { answers, setAnswer } = useQuestionnaire();
  const item = useQuestionnaireItem();

  const current = answers[item.name];
  const selected = item.multiple
    ? Array.isArray(current) && current.includes(value)
    : current === value;

  function handleClick() {
    if (item.multiple) {
      const existing = Array.isArray(current) ? current : [];
      const next = existing.includes(value)
        ? existing.filter((v) => v !== value)
        : [...existing, value];
      setAnswer(item.name, next);
    } else {
      setAnswer(item.name, value);
    }
  }

  return (
    <button
      type="button"
      role={item.multiple ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={handleClick}
      className={cx(
        "flex items-center justify-between rounded-md border border-border px-3 py-2 text-left text-sm transition-colors hover:bg-accent",
        selected && "border-primary bg-accent",
        className,
      )}
    >
      {children}
    </button>
  );
}

function QuestionnaireInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  const { answers, setAnswer } = useQuestionnaire();
  const item = useQuestionnaireItem();
  const value =
    typeof answers[item.name] === "string"
      ? (answers[item.name] as string)
      : "";

  return (
    <input
      {...props}
      value={value}
      onChange={(event) => setAnswer(item.name, event.target.value)}
      className={cx(
        "w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring",
        className,
      )}
    />
  );
}

function QuestionnaireError({ className }: { className?: string }) {
  const { errors } = useQuestionnaire();
  const item = useQuestionnaireItem();
  const message = errors[item.name];
  if (!message) return null;
  return (
    <p className={cx("mt-2 text-sm text-destructive", className)}>{message}</p>
  );
}

function QuestionnaireProgress({ className }: { className?: string }) {
  const { step, items } = useQuestionnaire();
  return (
    <span className={cx("text-sm text-muted-foreground", className)}>
      {step + 1} / {items.length}
    </span>
  );
}

function QuestionnaireActions({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx("flex w-full items-center justify-end gap-2", className)}
    >
      {children}
    </div>
  );
}

type ActionButtonProps = React.ComponentProps<typeof Button>;

function QuestionnairePrevious(props: ActionButtonProps) {
  const { isFirst, goPrevious } = useQuestionnaire();
  if (isFirst) return null;
  return (
    <Button type="button" variant="outline" onClick={goPrevious} {...props}>
      {props.children ?? "Previous"}
    </Button>
  );
}

function QuestionnaireSkip(props: ActionButtonProps) {
  const { isLast, skip, currentItem } = useQuestionnaire();
  if (isLast || currentItem?.required) return null;
  return (
    <Button type="button" variant="ghost" onClick={skip} {...props}>
      {props.children ?? "Skip"}
    </Button>
  );
}

function QuestionnaireNext(props: ActionButtonProps) {
  const { isLast, goNext } = useQuestionnaire();
  if (isLast) return null;
  return (
    <Button type="button" onClick={goNext} {...props}>
      {props.children ?? "Next"}
    </Button>
  );
}

function QuestionnaireSubmit(props: ActionButtonProps) {
  const { isLast } = useQuestionnaire();
  if (!isLast) return null;
  return (
    <Button type="submit" {...props}>
      {props.children ?? "Submit"}
    </Button>
  );
}

const RATINGS = [
  { value: "no", label: "Not Useful" },
  { value: "somewhat", label: "Useful" },
  { value: "very", label: "Very Useful" },
];

const ITEMS = [
  { name: "rating", required: true, choices: RATINGS },
  { name: "improve" },
];

export default function SurveyBlock() {
  const [submitted, setSubmitted] = React.useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <section className="flex w-full items-center justify-center bg-background px-4 py-12 text-foreground sm:px-6 sm:py-16">
      <Card className="w-full max-w-sm" size="sm">
        {submitted ? (
          <CardContent className="min-h-56">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Check aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>Thanks For The Feedback</EmptyTitle>
                <EmptyDescription>
                  We read every response and use it to decide which pages to
                  rewrite first.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </CardContent>
        ) : (
          <Questionnaire
            items={ITEMS}
            onSubmit={handleSubmit}
            shortcuts="numbers"
          >
            <CardHeader>
              <CardTitle>Page Feedback</CardTitle>
              <QuestionnaireProgress />
            </CardHeader>
            {/* Floored to the tallest question so the actions row stays put. */}
            <CardContent className="min-h-56">
              <QuestionnaireItem name="rating" required>
                <QuestionnaireTitle>Was This Page Helpful?</QuestionnaireTitle>
                <QuestionnaireDescription>
                  Your answer is anonymous.
                </QuestionnaireDescription>
                <QuestionnaireChoices>
                  {RATINGS.map((rating) => (
                    <QuestionnaireChoice
                      key={rating.value}
                      value={rating.value}
                    >
                      <span className="font-medium">{rating.label}</span>
                    </QuestionnaireChoice>
                  ))}
                </QuestionnaireChoices>
                <QuestionnaireError />
              </QuestionnaireItem>

              <QuestionnaireItem name="improve">
                <QuestionnaireTitle>What Could Be Better?</QuestionnaireTitle>
                <QuestionnaireDescription>
                  Optional, and it goes straight to the docs team.
                </QuestionnaireDescription>
                <QuestionnaireChoices>
                  <QuestionnaireInput
                    aria-label="What could be better"
                    placeholder="A missing example, an unclear step"
                  />
                </QuestionnaireChoices>
                <QuestionnaireError />
              </QuestionnaireItem>
            </CardContent>

            <CardFooter>
              <QuestionnaireActions>
                <QuestionnairePrevious size="sm" />
                <QuestionnaireSkip size="sm" variant="ghost" />
                <QuestionnaireNext size="sm" />
                <QuestionnaireSubmit size="sm">Send</QuestionnaireSubmit>
              </QuestionnaireActions>
            </CardFooter>
          </Questionnaire>
        )}
      </Card>
    </section>
  );
}
