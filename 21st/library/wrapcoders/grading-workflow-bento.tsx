"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Check,
  FileCode2,
  FileText,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  SendHorizontal,
  Sparkles,
  Table,
} from "lucide-react";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Grading approach mode supported in cell 3.
 */
export type GradingApproachMode = "Chill" | "Strict" | "Create new";

/**
 * File format supported by the one-click rubric generator.
 */
export type RubricFileFormat = "PDF" | "CSV" | "IMG" | "DOC";

/**
 * Scheduled grading batch item in cell 2.
 */
export interface GradingScheduleItem {
  /** Unique identifier for the scheduled batch. */
  id: string;
  /** Assessment category label. */
  label: string;
  /** Scheduled run time displayed in tabular numerals. */
  time: string;
}

/**
 * Props for the GradingWorkflowBento component.
 */
export interface GradingWorkflowBentoProps {
  /** Small pill badge label above the section heading. */
  eyebrow?: string;
  /** First line of the centered section heading. */
  titleLineOne?: string;
  /** Second line of the centered section heading. */
  titleLineTwo?: string;
  /** Supporting subtitle beneath the main heading. */
  description?: string;
  /** Label for the bottom primary CTA button. */
  ctaLabel?: string;
  /** Scheduled grading batch rows shown in cell 2. */
  scheduledItems?: GradingScheduleItem[];
  /** Initial selected grading approach in cell 3. */
  defaultApproach?: GradingApproachMode;
  /** Essay excerpt shown inside cell 4. */
  essayExcerpt?: string;
  /** Highlighted phrase inside the essay excerpt in cell 4. */
  highlightedPhrase?: string;
  /** Callback fired when the rubric generator runs. */
  onGenerateRubric?: (format: RubricFileFormat) => void;
  /** Callback fired when grading approach mode changes. */
  onApproachChange?: (approach: GradingApproachMode) => void;
  /** Callback fired when the regrade request button is clicked. */
  onRequestRegrade?: (requested: boolean) => void;
  /** Callback fired when the bottom CTA button is clicked. */
  onStartGrading?: () => void;
  /** Additional Tailwind classes applied to the outer section. */
  className?: string;
}

const DEFAULT_SCHEDULE_ITEMS: GradingScheduleItem[] = [
  { id: "short-answer", label: "Short answer questions", time: "09:45 AM" },
  { id: "dbq", label: "Document based questions", time: "11:00 AM" },
];

const FILE_FORMAT_ITEMS: Array<{
  format: RubricFileFormat;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { format: "PDF", icon: FileText },
  { format: "CSV", icon: Table },
  { format: "IMG", icon: ImageIcon },
  { format: "DOC", icon: FileCode2 },
];

const APPROACH_OPTIONS: GradingApproachMode[] = [
  "Chill",
  "Strict",
  "Create new",
];

/**
 * Hairline 2x3 architectural feature grid for AI-assisted grading workflows.
 */
export function GradingWorkflowBento({
  eyebrow = "Features",
  titleLineOne = "Everything needed to",
  titleLineTwo = "grade faster",
  description = "GradeWithAI handles every step of the grading workflow, from handwritten assignments to custom rubrics and LMS syncing.",
  ctaLabel = "Start grading",
  scheduledItems = DEFAULT_SCHEDULE_ITEMS,
  defaultApproach = "Chill",
  essayExcerpt = "During the second industrial period, expanded rail networks lowered freight costs and connected regional workshops to national markets.",
  highlightedPhrase = "lowered freight costs",
  onGenerateRubric,
  onApproachChange,
  onRequestRegrade,
  onStartGrading,
  className,
}: GradingWorkflowBentoProps) {
  const [activeFormat, setActiveFormat] =
    React.useState<RubricFileFormat>("PDF");
  const [scheduledConfirmed, setScheduledConfirmed] = React.useState(false);
  const [approach, setApproach] =
    React.useState<GradingApproachMode>(defaultApproach);
  const [regradeRequested, setRegradeRequested] = React.useState(false);
  const [chatQuestion, setChatQuestion] = React.useState("");
  const [assistantReply, setAssistantReply] = React.useState(
    "Sure. Your top performing students are Maria, Simon, and Tristan with two A+ marks each."
  );
  const [rubricReady, setRubricReady] = React.useState(false);

  React.useEffect(() => {
    setApproach(defaultApproach);
  }, [defaultApproach]);

  const handleCycleFormat = () => {
    const idx = FILE_FORMAT_ITEMS.findIndex((i) => i.format === activeFormat);
    const next =
      FILE_FORMAT_ITEMS[(idx + 1) % FILE_FORMAT_ITEMS.length]?.format ?? "PDF";
    setActiveFormat(next);
    onGenerateRubric?.(next);
  };

  const handleSelectApproach = (next: GradingApproachMode) => {
    setApproach(next);
    onApproachChange?.(next);
  };

  const handleToggleRegrade = () => {
    const next = !regradeRequested;
    setRegradeRequested(next);
    onRequestRegrade?.(next);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatQuestion.trim();
    if (!trimmed) {
      setAssistantReply(
        "Average class mastery is 89% across 24 submissions, with 3 essays flagged for follow-up."
      );
      return;
    }
    setAssistantReply(
      `Summary for "${trimmed}": 22 of 24 submissions meet the exemplary threshold.`
    );
    setChatQuestion("");
  };

  const highlightIndex = essayExcerpt.indexOf(highlightedPhrase);
  const excerptBefore =
    highlightIndex >= 0 ? essayExcerpt.slice(0, highlightIndex) : essayExcerpt;
  const excerptMatch =
    highlightIndex >= 0 ? highlightedPhrase : "";
  const excerptAfter =
    highlightIndex >= 0
      ? essayExcerpt.slice(highlightIndex + highlightedPhrase.length)
      : "";

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Grading workflow features"
        className={cn(
          "mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16",
          className
        )}
      >
        {/* Centered Header */}
        <div className="mx-auto mb-10 max-w-xl text-center">
          <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            {eyebrow}
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            <span className="block">{titleLineOne}</span>
            <span className="block">{titleLineTwo}</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        {/* Hairline 2x3 Feature Grid */}
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-2">
          {/* Cell 1: One-click rubrics */}
          <div className="flex min-h-[296px] flex-col justify-between border-b border-border p-7 md:border-r">
            <div className="flex h-44 flex-col items-center justify-center">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleCycleFormat}
                className={cn(
                  "rounded-lg bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90",
                  FOCUS_RING
                )}
              >
                Generate
              </motion.button>

              {/* Connector Lines */}
              <svg
                viewBox="0 0 240 24"
                aria-hidden="true"
                className="h-6 w-56 text-border"
              >
                <path
                  d="M120 0 V10 M120 10 H24 V24 M120 10 H88 V24 M120 10 H152 V24 M120 10 H216 V24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
              </svg>

              {/* 4 File Type Cards */}
              <div className="grid w-full max-w-[272px] grid-cols-4 gap-2.5">
                {FILE_FORMAT_ITEMS.map(({ format, icon: Icon }) => {
                  const isActive = activeFormat === format;
                  return (
                    <button
                      key={format}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setActiveFormat(format);
                        onGenerateRubric?.(format);
                      }}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-xl border bg-background px-2 py-3 text-[11px] font-medium transition-colors",
                        FOCUS_RING,
                        isActive
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{format}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 text-center">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                One-click rubrics
              </h3>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Need a quick rubric? Generate clear, structured scoring guides
                in seconds.
              </p>
            </div>
          </div>

          {/* Cell 2: Scheduled grading */}
          <div className="flex min-h-[296px] flex-col justify-between border-b border-border p-7">
            <div className="flex h-44 flex-col items-center justify-center">
              <div className="w-full max-w-sm rounded-xl border border-border bg-background p-3.5 shadow-sm">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    Scheduled grading
                  </span>
                  <button
                    type="button"
                    aria-pressed={scheduledConfirmed}
                    onClick={() => setScheduledConfirmed((prev) => !prev)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground transition-colors hover:bg-primary/90",
                      FOCUS_RING
                    )}
                  >
                    {scheduledConfirmed && (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>
                      {scheduledConfirmed ? "Scheduled" : "Schedule grading"}
                    </span>
                  </button>
                </div>

                <div className="space-y-2">
                  {scheduledItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2"
                    >
                      <span className="truncate text-xs font-medium text-foreground">
                        {item.label}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground tabular-nums">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {item.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 text-center">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Scheduled grading
              </h3>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Automate grading runs on a recurring schedule for every class
                assignment batch.
              </p>
            </div>
          </div>

          {/* Cell 3: Custom grading approaches */}
          <div className="flex min-h-[296px] flex-col justify-between border-b border-border p-7 md:border-r">
            <div className="flex h-44 flex-col items-center justify-center">
              <p className="mb-3 text-xs font-medium text-foreground">
                Select grading approach
              </p>
              <div
                role="group"
                aria-label="Grading approach selector"
                className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-border bg-background p-1.5 shadow-sm"
              >
                {APPROACH_OPTIONS.map((option) => {
                  const isActive = approach === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectApproach(option)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                        FOCUS_RING,
                        isActive
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                      )}
                    >
                      {option === "Create new" ? (
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-background">
                          <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                        </span>
                      ) : (
                        <span
                          className={cn(
                            "flex h-4 w-4 items-center justify-center rounded-full transition-colors",
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted-foreground/20 text-transparent"
                          )}
                        >
                          <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        </span>
                      )}
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 text-center">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Custom grading approaches
              </h3>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Create your own grading approach with personalized instructions.
              </p>
            </div>
          </div>

          {/* Cell 4: Easy regrade requests */}
          <div className="flex min-h-[296px] flex-col justify-between border-b border-border p-7">
            <div className="relative flex h-44 flex-col items-center justify-center">
              <div className="relative w-full max-w-sm rounded-xl border border-border/70 bg-background/70 p-4">
                {/* Floating Request Regrade Popover */}
                <div className="mb-2.5 flex justify-center">
                  <button
                    type="button"
                    aria-pressed={regradeRequested}
                    onClick={handleToggleRegrade}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium shadow-sm transition-colors",
                      FOCUS_RING,
                      regradeRequested
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:border-primary/40"
                    )}
                  >
                    {regradeRequested ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {regradeRequested
                        ? "Regrade queued"
                        : "Request regrade"}
                    </span>
                  </button>
                </div>

                {/* Realistic Essay Text with Highlighted Selection */}
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {excerptBefore}
                  {excerptMatch && (
                    <span className="rounded bg-primary/15 px-1 py-0.5 font-medium text-foreground">
                      {excerptMatch}
                    </span>
                  )}
                  {excerptAfter}
                </p>
              </div>
            </div>

            <div className="mt-5 text-center">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Easy regrade requests
              </h3>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Quickly revise scores and written feedback with guided AI
                review.
              </p>
            </div>
          </div>

          {/* Cell 5: AI co-teacher chat */}
          <div className="flex min-h-[296px] flex-col justify-between border-b border-border p-7 md:border-b-0 md:border-r">
            <div className="flex h-44 flex-col justify-between">
              <div className="mx-auto w-full max-w-sm space-y-2">
                <div className="flex justify-end">
                  <div className="max-w-[82%] rounded-xl bg-muted px-3 py-1.5 text-[11px] leading-snug text-foreground">
                    Who are my top performing students over the last 2 weeks?
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    <span>Kleo</span>
                  </div>
                  <div className="rounded-xl border border-border bg-background px-3 py-2 text-[11px] leading-relaxed text-foreground shadow-sm">
                    {assistantReply}
                  </div>
                </div>

                <form
                  onSubmit={handleChatSubmit}
                  className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-1.5"
                >
                  <input
                    type="text"
                    value={chatQuestion}
                    onChange={(e) => setChatQuestion(e.target.value)}
                    placeholder="Ask something..."
                    aria-label="Ask Kleo a grading question"
                    className={cn(
                      "w-full rounded bg-transparent text-xs text-foreground placeholder:text-muted-foreground",
                      FOCUS_RING
                    )}
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className={cn(
                      "rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground",
                      FOCUS_RING
                    )}
                  >
                    <SendHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </div>

            <div className="mt-5 text-center">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                AI co-teacher chat
              </h3>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Kleo analyzes student performance and answers grading questions
                in real time.
              </p>
            </div>
          </div>

          {/* Cell 6: Tailored rubric builder */}
          <div className="flex min-h-[296px] flex-col justify-between p-7">
            <div className="relative flex h-44 flex-col items-center justify-center">
              <div className="relative w-full max-w-sm">
                {/* Floating Generating Rubric Badge */}
                <div className="mb-2 flex justify-end pr-4">
                  <button
                    type="button"
                    aria-pressed={rubricReady}
                    onClick={() => setRubricReady((prev) => !prev)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-[11px] font-medium shadow-sm transition-colors",
                      FOCUS_RING,
                      rubricReady
                        ? "border-primary text-primary"
                        : "border-border text-foreground hover:border-primary/40"
                    )}
                  >
                    <Sparkles
                      className="h-3 w-3 text-primary"
                      aria-hidden="true"
                    />
                    <span>
                      {rubricReady ? "Rubric complete" : "Generating rubric"}
                    </span>
                  </button>
                </div>

                {/* Split Rubric Table */}
                <div className="relative overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                  {/* Vertical Scan Divider */}
                  <motion.div
                    aria-hidden="true"
                    initial={false}
                    animate={{ right: rubricReady ? "1rem" : "25%" }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="pointer-events-none absolute inset-y-0 z-10 w-px bg-primary"
                  />

                  <div className="grid grid-cols-12 border-b border-border bg-muted/40 px-3 py-2 text-[11px] font-semibold text-foreground">
                    <div className="col-span-4">Criteria</div>
                    <div className="col-span-8 flex items-center justify-between">
                      <span>Exemplary</span>
                      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                        25 PTS
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 px-3 py-3 text-[11px] leading-relaxed">
                    <div className="col-span-4 pr-2 font-medium text-foreground">
                      Scientific principles
                    </div>
                    <div
                      className={cn(
                        "col-span-8 text-muted-foreground transition-opacity",
                        rubricReady ? "opacity-100" : "opacity-80"
                      )}
                    >
                      Demonstrates accurate analysis of key concepts and cites
                      supporting evidence clearly.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 text-center">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Tailored rubric builder
              </h3>
              <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Generate a custom rubric based on your assignment materials and
                instructions.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Centered CTA */}
        <div className="mt-8 flex justify-center">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onStartGrading}
            className={cn(
              "inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90",
              FOCUS_RING
            )}
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </div>
      </section>
    </MotionConfig>
  );
}

export default GradingWorkflowBento;
