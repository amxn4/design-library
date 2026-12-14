"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Circle,
  Copy,
  Eye,
  ListChecks,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  SquareCheck,
  Trash2,
  Undo2,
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

export type QuizType = "single" | "multiple" | "truefalse";
export type QuizOption = { id: string; text: string; correct: boolean };
export type QuizQuestion = {
  id: string;
  type: QuizType;
  prompt: string;
  points: number;
  options: QuizOption[];
  explanation: string;
};

export type QuizBuilderProps = React.ComponentProps<"div"> & {
  questions: QuizQuestion[];
  title?: string;
  quizTitle?: string;
  onSave?: (questions: QuizQuestion[]) => void;
};

const TYPE_LABEL: Record<QuizType, string> = {
  single: "Single choice",
  multiple: "Multiple choice",
  truefalse: "True or false",
};

let seed = 0;
function makeOption(text = "", correct = false): QuizOption {
  seed += 1;
  return { id: `opt-${Date.now()}-${seed}`, text, correct };
}

function defaultQuestion(): QuizQuestion {
  return {
    id: `q-${Date.now()}`,
    type: "single",
    prompt: "",
    points: 1,
    options: [makeOption(""), makeOption("")],
    explanation: "",
  };
}

export function QuizBuilder({
  questions,
  title = "Quiz builder",
  quizTitle = "Untitled quiz",
  onSave,
  className,
  ...props
}: QuizBuilderProps) {
  const reduce = useHydratedReducedMotion();
  const [list, setList] = React.useState<QuizQuestion[]>(questions);
  const [selectedId, setSelectedId] = React.useState<string | null>(questions[0]?.id ?? null);
  const [draft, setDraft] = React.useState<QuizQuestion | null>(
    questions[0] ? structuredClone(questions[0]) : null,
  );
  const [isNew, setIsNew] = React.useState(false);
  const [view, setView] = React.useState<"edit" | "preview">("edit");
  const [lastDeleted, setLastDeleted] = React.useState<{ question: QuizQuestion; index: number } | null>(null);
  const [saved, setSaved] = React.useState(false);
  const [previewAnswers, setPreviewAnswers] = React.useState<Record<string, string[]>>({});
  const [previewChecked, setPreviewChecked] = React.useState<Set<string>>(new Set());
  const [announcement, setAnnouncement] = React.useState("");

  const totalPoints = list.reduce((sum, question) => sum + question.points, 0);
  const correctIds = (question: QuizQuestion) => question.options.filter((option) => option.correct).map((option) => option.id);
  const answersMatch = (question: QuizQuestion) => {
    const picked = [...(previewAnswers[question.id] ?? [])].sort();
    const expected = [...correctIds(question)].sort();
    return picked.length === expected.length && picked.every((id, index) => id === expected[index]);
  };

  const validation = React.useMemo(() => {
    if (!draft) return [] as string[];
    const issues: string[] = [];
    if (!draft.prompt.trim()) issues.push("Write a question prompt.");
    if (draft.points < 1) issues.push("Points must be at least one.");
    if (draft.options.length < 2) issues.push("Add at least two options.");
    if (draft.options.some((option) => !option.text.trim())) issues.push("Every option needs a label.");
    const correct = draft.options.filter((option) => option.correct).length;
    if (draft.type === "multiple" && correct < 1) issues.push("Mark at least one correct option.");
    if (draft.type !== "multiple" && correct !== 1) issues.push("Mark exactly one correct option.");
    return issues;
  }, [draft]);

  const previewCorrect = list.filter(
    (question) => previewChecked.has(question.id) && answersMatch(question),
  ).length;
  const previewScore = list.reduce(
    (sum, question) =>
      previewChecked.has(question.id) && answersMatch(question) ? sum + question.points : sum,
    0,
  );
  const typeCounts = (
    ["single", "multiple", "truefalse"] as const
  ).map((type) => ({
    type,
    label: TYPE_LABEL[type],
    count: list.filter((question) => question.type === type).length,
  }));

  const select = (question: QuizQuestion) => {
    setSelectedId(question.id);
    setDraft(structuredClone(question));
    setIsNew(false);
    setSaved(false);
    setView("edit");
  };

  const newQuestion = () => {
    const question = defaultQuestion();
    setDraft(question);
    setSelectedId(null);
    setIsNew(true);
    setView("edit");
    setAnnouncement("New question opened.");
  };

  const saveDraft = () => {
    if (!draft || validation.length > 0) return;
    const next = isNew || !selectedId
      ? [...list, draft]
      : list.map((question) => (question.id === draft.id ? draft : question));
    setList(next);
    setSelectedId(draft.id);
    setIsNew(false);
    setSaved(false);
    setAnnouncement("Question saved.");
  };

  const duplicate = () => {
    if (!draft) return;
    const copy: QuizQuestion = {
      ...structuredClone(draft),
      id: `q-${Date.now()}`,
      options: draft.options.map((option) => ({ ...option, id: `${option.id}-copy-${Date.now()}` })),
    };
    const index = list.findIndex((question) => question.id === draft.id);
    const next = [...list];
    next.splice(index + 1, 0, copy);
    setList(next);
    setDraft(copy);
    setSelectedId(copy.id);
    setIsNew(false);
    setSaved(false);
    setAnnouncement("Question duplicated.");
  };

  const remove = (question: QuizQuestion) => {
    const index = list.findIndex((entry) => entry.id === question.id);
    setList((current) => current.filter((entry) => entry.id !== question.id));
    setLastDeleted({ question, index });
    if (selectedId === question.id) {
      const next = list[index + 1] ?? list[index - 1] ?? null;
      setSelectedId(next?.id ?? null);
      setDraft(next ? structuredClone(next) : null);
      setIsNew(false);
    }
    setSaved(false);
    setAnnouncement("Question deleted.");
  };

  const undoDelete = () => {
    if (!lastDeleted) return;
    setList((current) => {
      const next = [...current];
      next.splice(Math.min(lastDeleted.index, next.length), 0, lastDeleted.question);
      return next;
    });
    setDraft(structuredClone(lastDeleted.question));
    setSelectedId(lastDeleted.question.id);
    setAnnouncement("Question restored.");
    setLastDeleted(null);
  };

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    setList((current) => {
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
    setSaved(false);
    setAnnouncement("Question order changed.");
  };

  const changeType = (type: QuizType) => {
    if (!draft) return;
    let options = draft.options;
    if (type === "truefalse") {
      options = [makeOption("True", true), makeOption("False", false)];
    } else if (type === "single") {
      let kept = false;
      options = draft.options.map((option) => {
        if (option.correct && !kept) {
          kept = true;
          return option;
        }
        return { ...option, correct: false };
      });
      if (!kept && options[0]) options[0] = { ...options[0], correct: true };
    }
    setDraft({ ...draft, type, options });
    setSaved(false);
  };

  const toggleCorrect = (optionId: string) => {
    if (!draft) return;
    setDraft({
      ...draft,
      options: draft.options.map((option) => {
        if (draft.type === "multiple") {
          return option.id === optionId ? { ...option, correct: !option.correct } : option;
        }
        return { ...option, correct: option.id === optionId };
      }),
    });
    setSaved(false);
  };

  const updateOption = (optionId: string, text: string) => {
    if (!draft) return;
    setDraft({
      ...draft,
      options: draft.options.map((option) =>
        option.id === optionId ? { ...option, text } : option,
      ),
    });
  };

  const addOption = () => {
    if (!draft) return;
    setDraft({ ...draft, options: [...draft.options, makeOption(`Option ${draft.options.length + 1}`)] });
  };

  const removeOption = (optionId: string) => {
    if (!draft || draft.options.length <= 2) return;
    setDraft({ ...draft, options: draft.options.filter((option) => option.id !== optionId) });
  };

  const togglePreview = (question: QuizQuestion, optionId: string) => {
    setPreviewAnswers((current) => {
      const picked = current[question.id] ?? [];
      if (question.type === "multiple") {
        return {
          ...current,
          [question.id]: picked.includes(optionId)
            ? picked.filter((id) => id !== optionId)
            : [...picked, optionId],
        };
      }
      return { ...current, [question.id]: [optionId] };
    });
    setPreviewChecked((current) => {
      const next = new Set(current);
      next.delete(question.id);
      return next;
    });
  };

  const saveQuiz = () => {
    setSaved(true);
    setAnnouncement(`${quizTitle} saved with ${list.length} questions and ${totalPoints} points.`);
    onSave?.(list);
  };

  const reset = () => {
    setList(questions);
    setSelectedId(questions[0]?.id ?? null);
    setDraft(questions[0] ? structuredClone(questions[0]) : null);
    setIsNew(false);
    setView("edit");
    setLastDeleted(null);
    setSaved(false);
    setPreviewAnswers({});
    setPreviewChecked(new Set());
    setAnnouncement("Quiz reset.");
  };

  return (
    <div
      data-slot="quiz-builder"
      data-view={view}
      data-questions={list.length}
      data-points={totalPoints}
      data-checked={previewChecked.size}
      data-correct={previewCorrect}
      data-score={previewScore}
      data-selected={selectedId ?? ""}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <ListChecks className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {quizTitle} · {list.length} questions · {totalPoints} points
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex rounded-lg border bg-muted/30 p-0.5 text-[10px] font-medium">
            {(
              [
                ["edit", "Edit", Pencil],
                ["preview", "Preview", Eye],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                aria-pressed={view === id}
                onClick={() => setView(id)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  view === id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                <Icon className="size-3" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={saveQuiz}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Save className="size-3.5" aria-hidden="true" />
            {saved ? "Saved" : "Save quiz"}
          </button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[11rem_1fr]">
        <aside className="flex max-h-[28rem] flex-col gap-1 overflow-y-auto rounded-xl border p-1">
          <div className="flex items-center justify-between gap-1 px-1">
            <span className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">Questions</span>
            <button
              type="button"
              onClick={newQuestion}
              aria-label="Add question"
              className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="size-3" aria-hidden="true" />
            </button>
          </div>
          <AnimatePresence initial={false}>
            {list.map((question, index) => (
              <motion.div
                key={question.id}
                layout={reduce ? false : true}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-stretch gap-0.5"
              >
                <button
                  type="button"
                  onClick={() => select(question)}
                  aria-pressed={selectedId === question.id}
                  className={cn(
                    "flex min-w-0 flex-1 flex-col gap-0.5 rounded-lg border px-1.5 py-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selectedId === question.id
                      ? "border-primary/50 bg-primary/[0.05]"
                      : "border-transparent hover:bg-muted/50",
                  )}
                >
                  <span className="flex items-center gap-1 text-[8px] text-muted-foreground">
                    <span className="font-semibold">Q{index + 1}</span>
                    <span className="rounded bg-muted px-1 py-px font-medium">
                      {TYPE_LABEL[question.type]}
                    </span>
                    <span className="ml-auto">{question.points}p</span>
                  </span>
                  <span className="line-clamp-2 text-[9px] font-medium">
                    {question.prompt || "Untitled question"}
                  </span>
                </button>
                <span className="flex flex-col justify-center">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move question ${index + 1} up`}
                    className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ArrowUp className="size-2.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === list.length - 1}
                    aria-label={`Move question ${index + 1} down`}
                    className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ArrowDown className="size-2.5" aria-hidden="true" />
                  </button>
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
          {list.length === 0 ? (
            <p className="px-2 py-6 text-center text-[9px] text-muted-foreground">No questions yet.</p>
          ) : null}
          <div className="mt-auto flex flex-col gap-1 border-t pt-1">
            <button
              type="button"
              onClick={newQuestion}
              className="inline-flex items-center gap-1 rounded-md border border-dashed px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="size-2.5" aria-hidden="true" />
              Add question
            </button>
            <AnimatePresence>
              {lastDeleted ? (
                <motion.button
                  type="button"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={undoDelete}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-medium text-amber-700 transition-colors hover:bg-amber-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-amber-300"
                >
                  <Undo2 className="size-2.5" aria-hidden="true" />
                  Undo delete
                </motion.button>
              ) : null}
            </AnimatePresence>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-2">
          <AnimatePresence mode="wait" initial={false}>
            {view === "edit" ? (
              <motion.div
                key="edit"
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-2"
              >
                {draft ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
                        {isNew ? "New question" : "Edit question"}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={duplicate}
                          className="inline-flex items-center gap-1 rounded border bg-background px-1.5 py-0.5 text-[9px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Copy className="size-2.5" aria-hidden="true" />
                          Duplicate
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (selectedId) {
                              const question = list.find((entry) => entry.id === selectedId);
                              if (question) remove(question);
                            }
                          }}
                          aria-label="Delete question"
                          className="rounded border p-1 text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
                        >
                          <Trash2 className="size-2.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <label className="flex flex-col gap-1 text-[9px] font-medium text-muted-foreground">
                      Prompt
                      <textarea
                        value={draft.prompt}
                        onChange={(event) => setDraft({ ...draft, prompt: event.target.value })}
                        rows={2}
                        placeholder="Ask a clear question…"
                        className="resize-none rounded-lg border bg-background px-2 py-1.5 text-[11px] leading-5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex flex-col gap-1 text-[9px] font-medium text-muted-foreground">
                        Type
                        <select
                          value={draft.type}
                          onChange={(event) => changeType(event.target.value as QuizType)}
                          className="rounded-lg border bg-background px-2 py-1 text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="single">Single choice</option>
                          <option value="multiple">Multiple choice</option>
                          <option value="truefalse">True or false</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1 text-[9px] font-medium text-muted-foreground">
                        Points
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={draft.points}
                          onChange={(event) => setDraft({ ...draft, points: Math.max(1, Number(event.target.value) || 1) })}
                          className="rounded-lg border bg-background px-2 py-1 text-[10px] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </label>
                    </div>

                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] font-medium text-muted-foreground">Options</span>
                        <span className="text-[8px] text-muted-foreground">
                          {draft.type === "multiple" ? "Check every correct answer" : "Select the correct answer"}
                        </span>
                      </div>
                      <ul className="flex flex-col gap-1">
                        {draft.options.map((option) => (
                          <li key={option.id} className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleCorrect(option.id)}
                              aria-pressed={option.correct}
                              aria-label={`Mark ${option.text || "option"} correct`}
                              className={cn(
                                "grid size-5 shrink-0 place-items-center border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                draft.type === "multiple" ? "rounded" : "rounded-full",
                                option.correct
                                  ? "border-emerald-500 bg-emerald-500 text-white"
                                  : "border-muted-foreground/40 bg-background",
                              )}
                            >
                              {option.correct ? <Check className="size-3" aria-hidden="true" /> : null}
                            </button>
                            <input
                              value={option.text}
                              onChange={(event) => updateOption(option.id, event.target.value)}
                              placeholder="Option label"
                              aria-label="Option label"
                              className="min-w-0 flex-1 rounded-lg border bg-background px-2 py-1 text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                            <button
                              type="button"
                              onClick={() => removeOption(option.id)}
                              disabled={draft.options.length <= 2}
                              aria-label={`Remove option ${option.text || ""}`}
                              className="rounded p-0.5 text-muted-foreground transition-colors hover:text-rose-600 disabled:opacity-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Trash2 className="size-2.5" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                      {draft.type !== "truefalse" ? (
                        <button
                          type="button"
                          onClick={addOption}
                          className="inline-flex w-fit items-center gap-1 rounded border border-dashed px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Plus className="size-2.5" aria-hidden="true" />
                          Add option
                        </button>
                      ) : null}
                    </div>

                    <label className="flex flex-col gap-1 text-[9px] font-medium text-muted-foreground">
                      Explanation (optional)
                      <input
                        value={draft.explanation}
                        onChange={(event) => setDraft({ ...draft, explanation: event.target.value })}
                        placeholder="Shown after the answer is checked."
                        className="rounded-lg border bg-background px-2 py-1 text-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </label>

                    {validation.length > 0 ? (
                      <ul className="flex flex-col gap-0.5 rounded-lg bg-amber-500/10 px-2 py-1 text-[9px] text-amber-800 dark:text-amber-200">
                        {validation.map((issue) => (
                          <li key={issue} className="flex items-center gap-1">
                            <AlertCircle className="size-2.5" aria-hidden="true" />
                            {issue}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <button
                      type="button"
                      onClick={saveDraft}
                      disabled={validation.length > 0}
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[10px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Check className="size-3" aria-hidden="true" />
                      {isNew ? "Add question" : "Save question"}
                    </button>
                  </>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border border-dashed py-12 text-center">
                    <AlertCircle className="size-5 text-muted-foreground" aria-hidden="true" />
                    <p className="text-[11px] font-medium">No question selected</p>
                    <button
                      type="button"
                      onClick={newQuestion}
                      className="text-[10px] font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Create the first question
                    </button>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="preview"
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-2 py-1">
                  <span className="text-[9px] font-medium text-muted-foreground">
                    Preview · {previewCorrect} correct · {previewScore}/{totalPoints} points
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewAnswers({});
                      setPreviewChecked(new Set());
                    }}
                    className="text-[9px] font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Clear answers
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "checked", label: "Checked", count: previewChecked.size, denominator: list.length, bar: "bg-sky-500", tone: "text-sky-700 dark:text-sky-300", frame: "border-sky-500/25 bg-sky-500/[0.04]" },
                      { id: "correct", label: "Right", count: previewCorrect, denominator: previewChecked.size, bar: "bg-emerald-500", tone: "text-emerald-700 dark:text-emerald-300", frame: "border-emerald-500/25 bg-emerald-500/[0.04]" },
                      { id: "points", label: "Points", count: previewScore, denominator: totalPoints, bar: "bg-violet-500", tone: "text-violet-700 dark:text-violet-300", frame: "border-violet-500/25 bg-violet-500/[0.04]" },
                    ] as const
                  ).map((lane) => {
                    const share = Math.round((lane.count / Math.max(lane.denominator, 1)) * 100);
                    return (
                      <div key={lane.id} className={cn("flex flex-col gap-1 rounded-lg border px-2 py-1.5", lane.frame)}>
                        <div className="flex items-center justify-between gap-1 text-[9px] font-semibold">
                          <span className={lane.tone}>{lane.label}</span>
                          <span className="tabular-nums">
                            {lane.count}
                            <span className="text-[8px] font-normal opacity-70">/{lane.denominator}</span>
                          </span>
                        </div>
                        <div className="h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                          <motion.span
                            className={cn("block h-full rounded-full", lane.bar)}
                            initial={reduce ? false : { width: 0 }}
                            animate={{ width: `${share}%` }}
                            transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <ol className="flex max-h-[28rem] flex-col gap-2 overflow-y-auto pr-0.5">
                  {list.map((question, index) => {
                    const picked = previewAnswers[question.id] ?? [];
                    const checked = previewChecked.has(question.id);
                    const correct = answersMatch(question);
                    return (
                      <li key={question.id} className="rounded-xl border bg-background p-2.5">
                        <p className="flex items-start gap-1.5 text-[11px] font-medium">
                          <span className="mt-0.5 rounded bg-muted px-1 text-[8px] font-semibold text-muted-foreground">
                            {index + 1}
                          </span>
                          <span className="flex-1">{question.prompt || "Untitled question"}</span>
                          <span className="shrink-0 text-[8px] text-muted-foreground">{question.points}p</span>
                        </p>
                        <div role="group" aria-label={`Answers for question ${index + 1}`} className="mt-1.5 flex flex-col gap-1">
                          {question.options.map((option) => {
                            const on = picked.includes(option.id);
                            return (
                              <label
                                key={option.id}
                                className={cn(
                                  "flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1 text-[10px] transition-colors",
                                  on ? "border-primary/50 bg-primary/[0.05]" : "hover:bg-muted/50",
                                  checked && option.correct && "border-emerald-500/50 bg-emerald-500/[0.06]",
                                  checked && on && !option.correct && "border-rose-500/50 bg-rose-500/[0.06]",
                                )}
                              >
                                <input
                                  type={question.type === "multiple" ? "checkbox" : "radio"}
                                  name={`preview-${question.id}`}
                                  className="sr-only"
                                  checked={on}
                                  disabled={checked}
                                  onChange={() => togglePreview(question, option.id)}
                                />
                                <span
                                  className={cn(
                                    "grid size-3.5 shrink-0 place-items-center border",
                                    question.type === "multiple" ? "rounded-sm" : "rounded-full",
                                    on ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40",
                                  )}
                                >
                                  {on ? question.type === "multiple" ? (
                                    <SquareCheck className="size-2.5" aria-hidden="true" />
                                  ) : (
                                    <Circle className="size-2.5 fill-current" aria-hidden="true" />
                                  ) : null}
                                </span>
                                <span className="flex-1">{option.text}</span>
                                {checked && option.correct ? (
                                  <Check className="size-3 text-emerald-500" aria-hidden="true" />
                                ) : null}
                              </label>
                            );
                          })}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={picked.length === 0 || checked}
                            onClick={() => setPreviewChecked((current) => new Set(current).add(question.id))}
                            className="rounded border bg-background px-1.5 py-0.5 text-[9px] font-semibold transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Check answer
                          </button>
                          {checked ? (
                            <motion.span
                              initial={reduce ? false : { opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 24 }}
                              className={cn(
                                "rounded-full px-1.5 py-0.5 text-[9px] font-semibold",
                                correct
                                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                  : "bg-rose-500/10 text-rose-700 dark:text-rose-300",
                              )}
                            >
                              {correct ? "Correct" : "Not quite"}
                            </motion.span>
                          ) : null}
                        </div>
                        {checked && question.explanation ? (
                          <motion.p
                            initial={reduce ? false : { opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-1 overflow-hidden rounded bg-muted/40 px-1.5 py-1 text-[9px] leading-4 text-muted-foreground"
                          >
                            {question.explanation}
                          </motion.p>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex h-1.5 w-20 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            {typeCounts.map((entry) => (
              <motion.span
                key={entry.type}
                className={cn(
                  "block h-full",
                  entry.type === "single" ? "bg-sky-500" : entry.type === "multiple" ? "bg-violet-500" : "bg-amber-500",
                )}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: list.length === 0 ? "0%" : `${(entry.count / list.length) * 100}%` }}
                transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
              />
            ))}
          </div>
          <p className="truncate text-[9px] text-muted-foreground">
            {typeCounts.map((entry) => `${entry.count} ${entry.label.toLowerCase()}`).join(" · ")}
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset quiz
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default QuizBuilder;
