"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Layers,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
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

export type FlashcardRating = "again" | "hard" | "good";

export type Flashcard = {
  id: string;
  deck: string;
  front: string;
  back: string;
  hint?: string;
};

export type FlashcardDeckProps = React.ComponentProps<"div"> & {
  cards: Flashcard[];
  title?: string;
  description?: string;
  onRate?: (cardId: string, rating: FlashcardRating) => void;
};

const RATINGS: Array<{
  id: FlashcardRating;
  label: string;
  description: string;
  className: string;
}> = [
  {
    id: "again",
    label: "Again",
    description: "Bring it back soon",
    className:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300",
  },
  {
    id: "hard",
    label: "Hard",
    description: "Needs another pass",
    className:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300",
  },
  {
    id: "good",
    label: "Good",
    description: "I know this one",
    className:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300",
  },
];

function deckOptions(cards: Flashcard[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const card of cards) {
    if (!seen.has(card.deck)) {
      seen.add(card.deck);
      result.push(card.deck);
    }
  }
  return result;
}

export function FlashcardDeck({
  cards,
  title = "Flashcard review",
  description = "Flip the card, rate your recall and let the next one come to you.",
  onRate,
  className,
  ...props
}: FlashcardDeckProps) {
  const reduce = useHydratedReducedMotion();
  const decks = React.useMemo(() => deckOptions(cards), [cards]);
  const [deck, setDeck] = React.useState<string>(decks[0] ?? "all");
  const initialOrder = React.useMemo(
    () => (deck === "all" ? cards : cards.filter((card) => card.deck === deck)),
    [cards, deck],
  );
  const [order, setOrder] = React.useState<Flashcard[]>(initialOrder);
  const [index, setIndex] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const [hintShown, setHintShown] = React.useState(false);
  const [rated, setRated] = React.useState<Record<string, FlashcardRating>>({});
  const [complete, setComplete] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const noticeTimer = React.useRef<number | null>(null);
  const deckRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const current = order[index] ?? null;
  const reviewed = Object.keys(rated).length;
  const progress = order.length === 0 ? 0 : Math.round((reviewed / order.length) * 100);

  React.useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3000);
  };

  const resetSession = (nextOrder: Flashcard[], nextDeck?: string) => {
    setOrder(nextOrder);
    setIndex(0);
    setFlipped(false);
    setHintShown(false);
    setRated({});
    setComplete(false);
    if (nextDeck) setDeck(nextDeck);
    announce(`${nextOrder.length} cards ready.`);
  };

  const chooseDeck = (next: string) => {
    if (next === deck) return;
    const nextOrder = next === "all" ? cards : cards.filter((card) => card.deck === next);
    resetSession(nextOrder, next);
  };

  const onDeckKey = (event: React.KeyboardEvent, index_: number) => {
    const options = ["all", ...decks];
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const last = options.length - 1;
    let next = index_;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else if (event.key === "ArrowRight") next = index_ === last ? 0 : index_ + 1;
    else next = index_ === 0 ? last : index_ - 1;
    const target = options[next];
    if (!target) return;
    chooseDeck(target);
    deckRefs.current.get(target)?.focus();
  };

  const flip = () => {
    if (!current) return;
    setFlipped((value) => !value);
    setHintShown(false);
  };

  const go = (offset: number) => {
    if (order.length === 0) return;
    const next = (index + offset + order.length) % order.length;
    setIndex(next);
    setFlipped(false);
    setHintShown(false);
  };

  const rate = (rating: FlashcardRating) => {
    if (!current || !flipped) return;
    const nextRated = { ...rated, [current.id]: rating };
    setRated(nextRated);
    onRate?.(current.id, rating);
    announce(`Marked ${RATINGS.find((item) => item.id === rating)?.label.toLowerCase() ?? rating}.`);

    const rest = order.findIndex(
      (card, position) => position > index && !nextRated[card.id],
    );
    if (rest !== -1) {
      setIndex(rest);
      setFlipped(false);
      setHintShown(false);
      return;
    }
    const firstOpen = order.findIndex((card) => !nextRated[card.id]);
    if (firstOpen !== -1) {
      setIndex(firstOpen);
      setFlipped(false);
      setHintShown(false);
      return;
    }
    setComplete(true);
  };

  const restart = () => resetSession(order);

  const missed = React.useMemo(
    () => order.filter((card) => rated[card.id] === "again" || rated[card.id] === "hard"),
    [order, rated],
  );

  const reviewMissed = () => {
    if (missed.length === 0) return;
    resetSession(missed);
  };

  const counts = React.useMemo(() => {
    const base: Record<FlashcardRating, number> = { again: 0, hard: 0, good: 0 };
    for (const rating of Object.values(rated)) base[rating] += 1;
    return base;
  }, [rated]);

  const onCardKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (complete) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      flip();
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
      return;
    }
    if (event.key === "1" || event.key === "2" || event.key === "3") {
      event.preventDefault();
      const rating = RATINGS[Number(event.key) - 1]?.id;
      if (rating) rate(rating);
    }
  };

  return (
    <div
      data-slot="flashcard-deck"
      data-deck={deck}
      data-reviewed={reviewed}
      data-progress={progress}
      data-complete={complete ? "true" : "false"}
      className={cn(
        "flex w-full max-w-3xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <BookOpen className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium tabular-nums">
          <Layers className="size-3" aria-hidden="true" />
          {reviewed} / {order.length} reviewed
        </span>
      </div>

      <div role="radiogroup" aria-label="Deck" className="flex flex-wrap items-center gap-1">
        {(["all", ...decks] as string[]).map((option, optionIndex) => {
          const checked = deck === option;
          const label = option === "all" ? "All cards" : option;
          return (
            <button
              key={option}
              ref={(node) => {
                if (node) deckRefs.current.set(option, node);
                else deckRefs.current.delete(option);
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => chooseDeck(option)}
              onKeyDown={(event) => onDeckKey(event, optionIndex)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                checked
                  ? "border-primary/40 bg-primary/10 text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-medium text-muted-foreground">
          <span className="tabular-nums">
            {complete ? "Session complete" : `Card ${index + 1} of ${order.length}`}
          </span>
          <span className="tabular-nums">{progress}%</span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label="Review progress"
        >
          <motion.div
            className="h-full rounded-full bg-primary"
            animate={{ width: `${progress}%` }}
            transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {complete ? (
          <motion.div
            key="complete"
            initial={reduce ? false : { opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
            className="flex flex-col items-center gap-3 rounded-xl border border-border bg-background px-4 py-8 text-center"
          >
            <span className="grid size-12 place-items-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              <Trophy className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h4 className="text-base font-semibold">Session complete</h4>
              <p className="mt-0.5 text-xs text-muted-foreground">
                You reviewed {order.length} {order.length === 1 ? "card" : "cards"}.
              </p>
            </div>
            <div className="grid w-full max-w-sm grid-cols-3 gap-2">
              {(Object.keys(counts) as FlashcardRating[]).map((rating) => (
                <div key={rating} className="rounded-lg border border-border bg-background px-2 py-2">
                  <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    {RATINGS.find((item) => item.id === rating)?.label}
                  </p>
                  <p className="text-lg font-semibold tabular-nums">{counts[rating]}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={reviewMissed}
                disabled={missed.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
                Review missed ({missed.length})
              </button>
              <button
                type="button"
                onClick={restart}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Restart deck
              </button>
            </div>
          </motion.div>
        ) : current ? (
          <motion.div
            key="session"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
            className="space-y-3"
          >
            <div
              role="group"
              aria-label={`Flashcard ${index + 1} of ${order.length}`}
              tabIndex={0}
              onKeyDown={onCardKey}
              className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-muted/50 to-background p-5 text-center outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-8"
              style={{ perspective: 1000 }}
            >
              <div className="pointer-events-none absolute inset-0 opacity-[0.04]" aria-hidden="true">
                <div className="absolute -right-10 -top-10 size-40 rounded-full bg-primary" />
                <div className="absolute -bottom-12 -left-8 size-36 rounded-full bg-primary" />
              </div>
              <div className="relative flex min-h-[190px] flex-col items-center justify-center gap-3">
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {current.deck}
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={flipped ? "back" : "front"}
                    initial={
                      reduce
                        ? false
                        : { opacity: 0, rotateY: flipped ? -80 : 80, scale: 0.98 }
                    }
                    animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                    exit={
                      reduce
                        ? { opacity: 0 }
                        : { opacity: 0, rotateY: flipped ? 80 : -80, scale: 0.98 }
                    }
                    transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      {flipped ? "Answer" : "Question"}
                    </p>
                    <p className="mt-1.5 text-base font-medium leading-6 sm:text-lg">
                      {flipped ? current.back : current.front}
                    </p>
                  </motion.div>
                </AnimatePresence>
                {hintShown && current.hint ? (
                  <motion.p
                    initial={reduce ? false : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-md rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-700 dark:text-amber-300"
                  >
                    {current.hint}
                  </motion.p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous card"
                  className="grid size-8 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next card"
                  className="grid size-8 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={flip}
                  className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  {flipped ? "Show question" : "Flip card"}
                </button>
                {current.hint ? (
                  <button
                    type="button"
                    onClick={() => setHintShown((value) => !value)}
                    aria-pressed={hintShown}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Lightbulb className="size-3.5" aria-hidden="true" />
                    Hint
                  </button>
                ) : null}
              </div>
              <p className="text-[10px] text-muted-foreground">
                Space flips · arrows navigate · 1, 2, 3 rate
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              {RATINGS.map((rating) => (
                <button
                  key={rating.id}
                  type="button"
                  onClick={() => rate(rating.id)}
                  disabled={!flipped}
                  className={cn(
                    "flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    rating.className,
                  )}
                >
                  <span className="inline-flex items-center gap-1 text-xs font-semibold">
                    {rating.id === "good" ? <Check className="size-3.5" aria-hidden="true" /> : null}
                    {rating.label}
                  </span>
                  <span className="text-[10px] opacity-80">{rating.description}</span>
                </button>
              ))}
            </div>
            {!flipped ? (
              <p className="text-center text-[10px] text-muted-foreground">
                Flip the card to unlock the rating buttons.
              </p>
            ) : null}
          </motion.div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-border px-4 py-10 text-center">
            <BookOpen className="size-4 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">This deck is empty</p>
            <p className="text-xs text-muted-foreground">Choose another deck to keep reviewing.</p>
          </div>
        )}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

export default FlashcardDeck;
