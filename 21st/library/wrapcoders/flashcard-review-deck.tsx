"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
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
 * Single flashcard item rendered inside the spaced-repetition deck.
 */
export interface FlashcardItem {
  /** Unique identifier for the flashcard. */
  id: string;
  /** Cloze-deletion or question prompt shown before revealing the answer. */
  prompt: string;
  /** Answer revealed when the user selects Show answer. */
  answer: string;
  /** Optional study hint toggled by the Get a hint pill. */
  hint: string;
}

/**
 * Review rating outcome for a flashcard.
 */
export type FlashcardReviewRating = "again" | "good";

/**
 * Props for the FlashcardReviewDeck component.
 */
export interface FlashcardReviewDeckProps {
  /** Deck title centered in the top header bar. */
  title?: string;
  /** Array of flashcards in the study queue. */
  cards?: FlashcardItem[];
  /** Initial count displayed in the New cards counter. */
  initialNewCount?: number;
  /** Initial count displayed in the Cards to review again counter. */
  initialReviewCount?: number;
  /** Additional Tailwind classes applied to the outer wrapper. */
  className?: string;
  /** Callback fired when the top-left close button is clicked. */
  onClose?: () => void;
  /** Callback fired when a card is rated Again or Good. */
  onRateCard?: (
    card: FlashcardItem,
    rating: FlashcardReviewRating,
    counts: { newCount: number; reviewCount: number }
  ) => void;
}

const DEFAULT_CARDS: FlashcardItem[] = [
  {
    id: "card-1",
    prompt:
      "The musculoskeletal system weakens with age, increasing the risk of injuries such as ___________.",
    answer: "osteoporosis and fragility fractures",
    hint: "Think about progressive bone density loss and fall-related trauma.",
  },
  {
    id: "card-2",
    prompt:
      "Active cycle of breathing techniques combine breathing control, thoracic expansion, and ___________.",
    answer: "forced expiration (huffing)",
    hint: "This low-pressure maneuver mobilizes secretions without airway collapse.",
  },
  {
    id: "card-3",
    prompt:
      "Postural drainage positions use ___________ to assist mucociliary clearance from targeted lung segments.",
    answer: "gravity",
    hint: "Aligning the bronchus vertically helps secretions move toward central airways.",
  },
  {
    id: "card-4",
    prompt:
      "Positive expiratory pressure (PEP) therapy helps splint open airways and prevent ___________ during exhalation.",
    answer: "premature airway collapse",
    hint: "Back-pressure keeps small bronchioles open long enough for trapped air to escape.",
  },
];

function formatTwoDigits(value: number): string {
  return String(Math.max(0, value)).padStart(2, "0");
}

/**
 * Spaced-repetition flashcard study deck with layered cards, hints, audio toggle, answer reveal, and review counters.
 */
export function FlashcardReviewDeck({
  title = "Chest physiotherapy: spaced repetition",
  cards = DEFAULT_CARDS,
  initialNewCount = 4,
  initialReviewCount = 8,
  className,
  onClose,
  onRateCard,
}: FlashcardReviewDeckProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [showAnswer, setShowAnswer] = React.useState(false);
  const [showHint, setShowHint] = React.useState(false);
  const [audioEnabled, setAudioEnabled] = React.useState(true);
  const [newCount, setNewCount] = React.useState(initialNewCount);
  const [reviewCount, setReviewCount] = React.useState(initialReviewCount);

  React.useEffect(() => {
    setNewCount(initialNewCount);
  }, [initialNewCount]);

  React.useEffect(() => {
    setReviewCount(initialReviewCount);
  }, [initialReviewCount]);

  const safeCards = cards.length > 0 ? cards : DEFAULT_CARDS;
  const currentCard = safeCards[currentIndex % safeCards.length];

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + safeCards.length) % safeCards.length);
    setShowAnswer(false);
    setShowHint(false);
  };

  const handleRate = (rating: FlashcardReviewRating) => {
    const nextNewCount = Math.max(0, newCount - 1);
    const nextReviewCount =
      rating === "again" ? reviewCount + 1 : Math.max(0, reviewCount - 1);

    setNewCount(nextNewCount);
    setReviewCount(nextReviewCount);
    onRateCard?.(currentCard, rating, {
      newCount: nextNewCount,
      reviewCount: nextReviewCount,
    });

    setCurrentIndex((prev) => (prev + 1) % safeCards.length);
    setShowAnswer(false);
    setShowHint(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={title}
        className={cn("w-full px-4 py-10 sm:px-6", className)}
      >
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5">
            <button
              type="button"
              aria-label="Close deck"
              onClick={onClose}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                FOCUS_RING
              )}
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="truncate text-center text-sm font-medium text-foreground">
              {title}
            </h2>

            <span className="min-w-[3rem] text-right text-xs font-medium tabular-nums text-muted-foreground">
              {(currentIndex % safeCards.length) + 1} / {safeCards.length}
            </span>
          </header>

          <div className="relative flex flex-col items-center justify-center gap-6 bg-muted/25 px-6 py-12 sm:flex-row">
            <button
              type="button"
              aria-label="Previous card"
              onClick={goToPrevious}
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-opacity hover:opacity-90",
                FOCUS_RING
              )}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="relative w-full max-w-lg">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-2.5 scale-[0.98] -rotate-2 rounded-2xl border border-border/80 bg-card/75"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 translate-x-2.5 scale-[0.98] rotate-2 rounded-2xl border border-border/80 bg-card/75"
              />

              <div className="relative z-10 flex min-h-[300px] w-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    aria-pressed={showHint}
                    onClick={() => setShowHint((prev) => !prev)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      FOCUS_RING,
                      showHint
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-muted/50 text-foreground hover:bg-muted"
                    )}
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>Get a hint</span>
                  </button>

                  <button
                    type="button"
                    aria-label={audioEnabled ? "Mute audio" : "Enable audio"}
                    aria-pressed={!audioEnabled}
                    onClick={() => setAudioEnabled((prev) => !prev)}
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full border border-border bg-muted/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                      FOCUS_RING
                    )}
                  >
                    {audioEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <div className="my-auto flex flex-col items-center gap-4 py-6 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                    <BookOpen className="h-4 w-4" />
                  </div>

                  <AnimatePresence initial={false} mode="wait">
                    <motion.div
                      key={currentCard.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="space-y-3"
                    >
                      <p className="max-w-md text-base font-medium leading-relaxed text-foreground">
                        {currentCard.prompt}
                      </p>

                      {showHint && (
                        <p className="mx-auto max-w-sm rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
                          Hint: {currentCard.hint}
                        </p>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {!showAnswer ? (
                    <button
                      type="button"
                      onClick={() => setShowAnswer(true)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90",
                        FOCUS_RING
                      )}
                    >
                      <span>Show answer</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <div className="flex flex-col items-center gap-3">
                      <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-2 text-xs font-semibold text-foreground">
                        {currentCard.answer}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleRate("again")}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted",
                            FOCUS_RING
                          )}
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Again</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRate("good")}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90",
                            FOCUS_RING
                          )}
                        >
                          <span>Good</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-3.5 py-2.5">
                    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-foreground" />
                      <span>New cards</span>
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-foreground">
                      {formatTwoDigits(newCount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-3.5 py-2.5">
                    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <ShieldCheck className="h-3.5 w-3.5 text-foreground" />
                      <span>Cards to review again</span>
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-foreground">
                      {formatTwoDigits(reviewCount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default FlashcardReviewDeck;
