"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Angry, Check, Frown, Laugh, Loader2, Meh, MessageSquarePlus, Smile, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FeedbackPayload {
  rating: number;
  reasons: string[];
  comment: string;
}

export interface FeedbackRatingCardProps {
  title?: string;
  subtitle?: string;
  productName?: string;
  maxCommentLength?: number;
  onSubmit?: (feedback: FeedbackPayload) => void;
  onDismiss?: () => void;
  className?: string;
}

interface RatingOption {
  value: number;
  label: string;
  icon: LucideIcon;
  active: string;
  ring: string;
}

const RATINGS: RatingOption[] = [
  {
    value: 1,
    label: "Terrible",
    icon: Angry,
    active: "bg-rose-50 text-rose-500 dark:bg-rose-500/10 dark:text-rose-400",
    ring: "border-rose-300 dark:border-rose-500/50",
  },
  {
    value: 2,
    label: "Bad",
    icon: Frown,
    active: "bg-orange-50 text-orange-500 dark:bg-orange-500/10 dark:text-orange-400",
    ring: "border-orange-300 dark:border-orange-500/50",
  },
  {
    value: 3,
    label: "Okay",
    icon: Meh,
    active: "bg-amber-50 text-amber-500 dark:bg-amber-500/10 dark:text-amber-400",
    ring: "border-amber-300 dark:border-amber-500/50",
  },
  {
    value: 4,
    label: "Good",
    icon: Smile,
    active: "bg-lime-50 text-lime-600 dark:bg-lime-500/10 dark:text-lime-400",
    ring: "border-lime-300 dark:border-lime-500/50",
  },
  {
    value: 5,
    label: "Amazing",
    icon: Laugh,
    active: "bg-emerald-50 text-emerald-500 dark:bg-emerald-500/10 dark:text-emerald-400",
    ring: "border-emerald-300 dark:border-emerald-500/50",
  },
];

const REASONS: Record<"low" | "mid" | "high", { prompt: string; chips: string[] }> = {
  low: {
    prompt: "What went wrong?",
    chips: ["Too slow", "Confusing", "Bugs & crashes", "Missing features", "Pricing", "Poor support"],
  },
  mid: {
    prompt: "What could be better?",
    chips: ["Speed", "Navigation", "Documentation", "Integrations", "Onboarding", "Design"],
  },
  high: {
    prompt: "What did you love?",
    chips: ["Easy to use", "Fast", "Beautiful design", "Helpful support", "Great value", "Reliable"],
  },
};

const bucketFor = (r: number) => (r <= 2 ? "low" : r === 3 ? "mid" : "high");

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-zinc-500 dark:focus-visible:ring-offset-zinc-900";

export function FeedbackRatingCard({
  title = "How was your experience?",
  subtitle,
  productName = "Orbit",
  maxCommentLength = 240,
  onSubmit,
  onDismiss,
  className,
}: FeedbackRatingCardProps) {
  const uid = useId();
  const [rating, setRating] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);
  const [commentOpen, setCommentOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [phase, setPhase] = useState<"form" | "sending" | "done">("form");
  const [dismissed, setDismissed] = useState(false);
  const timer = useRef<number>();
  const textRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (commentOpen) textRef.current?.focus();
  }, [commentOpen]);

  const pick = (value: number) => {
    if (rating === null || bucketFor(rating) !== bucketFor(value)) setReasons([]);
    setRating(value);
  };

  const toggleReason = (r: string) =>
    setReasons((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));

  const submit = () => {
    if (rating === null || phase !== "form") return;
    setPhase("sending");
    timer.current = window.setTimeout(() => {
      setPhase("done");
      onSubmit?.({ rating, reasons, comment: comment.trim() });
    }, 900);
  };

  const reset = () => {
    setRating(null);
    setReasons([]);
    setComment("");
    setCommentOpen(false);
    setPhase("form");
  };

  const shown = hover ?? rating;
  const shownOption = RATINGS.find((r) => r.value === shown);
  const bucket = rating !== null ? REASONS[bucketFor(rating)] : null;
  const selectedOption = RATINGS.find((r) => r.value === rating);

  const onGroupKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const current = rating ?? 0;
    let next = current;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = Math.min(current + 1, 5);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = Math.max(current - 1, 1);
    else return;
    e.preventDefault();
    pick(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")[next - 1]?.focus();
  };

  if (dismissed) {
    return (
      <div className={cn("flex w-full max-w-sm justify-center", className)}>
        <button
          type="button"
          onClick={() => setDismissed(false)}
          className={cn(
            "flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-600 shadow-sm transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800",
            focusRing,
          )}
        >
          <MessageSquarePlus className="h-4 w-4" /> Give feedback
        </button>
      </div>
    );
  }

  return (
    <motion.div
      layout
      transition={{ layout: { type: "spring", stiffness: 300, damping: 32 } }}
      className={cn(
        "w-full max-w-sm overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {phase !== "done" ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.2 }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h3>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {subtitle ?? `Your feedback helps us make ${productName} better.`}
                </p>
              </div>
              <button
                type="button"
                aria-label="Dismiss feedback"
                onClick={() => {
                  setDismissed(true);
                  onDismiss?.();
                }}
                className={cn(
                  "grid h-7 w-7 shrink-0 place-items-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200",
                  focusRing,
                )}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Faces */}
            <div
              role="radiogroup"
              aria-label="Rating"
              onKeyDown={onGroupKey}
              onMouseLeave={() => setHover(null)}
              className="mt-4 flex justify-between gap-1.5"
            >
              {RATINGS.map((r) => {
                const Icon = r.icon;
                const selected = rating === r.value;
                const lit = shown === r.value;
                return (
                  <motion.button
                    key={r.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={r.label}
                    tabIndex={selected || (rating === null && r.value === 1) ? 0 : -1}
                    onMouseEnter={() => setHover(r.value)}
                    onClick={() => pick(r.value)}
                    whileHover={{ scale: 1.08, y: -2 }}
                    whileTap={{ scale: 0.92 }}
                    animate={selected ? { scale: [1, 1.15, 1.04] } : { scale: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 18 }}
                    className={cn(
                      "relative grid aspect-square flex-1 place-items-center rounded-2xl border transition-colors duration-200",
                      lit ? r.active : "bg-zinc-50 text-zinc-400 dark:bg-zinc-800/60 dark:text-zinc-500",
                      selected ? r.ring : "border-zinc-200/80 dark:border-zinc-800",
                      focusRing,
                    )}
                  >
                    <Icon className="h-7 w-7" strokeWidth={1.75} />
                    {selected && (
                      <motion.span
                        layoutId={`${uid}-dot`}
                        className="absolute -bottom-1 h-1.5 w-1.5 rounded-full bg-current"
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
            <div className="mt-2 h-5 text-center">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={shownOption?.label ?? "none"}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="text-xs font-medium text-zinc-500 dark:text-zinc-400"
                >
                  {shownOption ? shownOption.label : "Tap a face to rate"}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Reasons */}
            <AnimatePresence initial={false} mode="wait">
              {bucket && (
                <motion.div
                  key={bucket.prompt}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pt-3 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    {bucket.prompt}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5 pb-0.5">
                    {bucket.chips.map((c, i) => {
                      const on = reasons.includes(c);
                      return (
                        <motion.button
                          key={c}
                          type="button"
                          aria-pressed={on}
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.03, type: "spring", stiffness: 500, damping: 28 }}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => toggleReason(c)}
                          className={cn(
                            "flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                            on
                              ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                              : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800",
                            focusRing,
                          )}
                        >
                          <AnimatePresence initial={false}>
                            {on && (
                              <motion.span
                                initial={{ width: 0, opacity: 0 }}
                                animate={{ width: "auto", opacity: 1 }}
                                exit={{ width: 0, opacity: 0 }}
                                className="overflow-hidden"
                              >
                                <Check className="h-3 w-3" strokeWidth={3} />
                              </motion.span>
                            )}
                          </AnimatePresence>
                          {c}
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Comment */}
            <div className="mt-3">
              <AnimatePresence initial={false} mode="wait">
                {commentOpen ? (
                  <motion.div
                    key="area"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <div className="relative">
                      <label htmlFor={`${uid}-comment`} className="sr-only">
                        Comment
                      </label>
                      <textarea
                        id={`${uid}-comment`}
                        ref={textRef}
                        rows={3}
                        value={comment}
                        maxLength={maxCommentLength}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Tell us a bit more (optional)"
                        className="w-full resize-none rounded-2xl border border-zinc-200 bg-zinc-50/60 px-3 py-2 text-sm text-zinc-800 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white dark:border-zinc-700 dark:bg-zinc-950/40 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:bg-zinc-950"
                      />
                      <span className="pointer-events-none absolute bottom-2.5 right-3 text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500">
                        {comment.length}/{maxCommentLength}
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.button
                    key="btn"
                    type="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setCommentOpen(true)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-1 py-0.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100",
                      focusRing,
                    )}
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" /> Add a comment
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Submit */}
            <motion.button
              type="button"
              disabled={rating === null || phase === "sending"}
              whileTap={rating !== null ? { scale: 0.98 } : undefined}
              onClick={submit}
              className={cn(
                "mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition-colors",
                "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200",
                "disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-400 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500",
                phase === "sending" && "disabled:bg-zinc-900 disabled:text-white dark:disabled:bg-zinc-50 dark:disabled:text-zinc-900",
                focusRing,
              )}
            >
              {phase === "sending" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                </>
              ) : (
                "Submit feedback"
              )}
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col items-center py-4 text-center"
            role="status"
          >
            <div className="relative grid h-16 w-16 place-items-center">
              <motion.span
                className="absolute inset-0 rounded-full bg-emerald-100 dark:bg-emerald-500/15"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
              />
              <motion.span
                className="absolute inset-0 rounded-full border-2 border-emerald-300 dark:border-emerald-500/40"
                initial={{ scale: 0.8, opacity: 1 }}
                animate={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 0.9, delay: 0.35, ease: "easeOut" }}
              />
              <svg viewBox="0 0 52 52" className="relative h-10 w-10 text-emerald-500 dark:text-emerald-400" aria-hidden>
                <motion.circle
                  cx="26"
                  cy="26"
                  r="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={139}
                  transform="rotate(-90 26 26)"
                  initial={{ strokeDashoffset: 139 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
                />
                <motion.path
                  d="M16 27 l7 7 l13 -15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={31}
                  initial={{ strokeDashoffset: 31 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut", delay: 0.5 }}
                />
              </svg>
            </div>
            <motion.h3
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="mt-4 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
            >
              Thanks for your feedback!
            </motion.h3>
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.62 }}
              className="mt-1 max-w-[260px] text-xs text-zinc-500 dark:text-zinc-400"
            >
              We read every response. It goes straight to the {productName} team.
            </motion.p>
            {selectedOption && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="mt-4 flex flex-wrap items-center justify-center gap-1.5"
              >
                <span
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                    selectedOption.active,
                  )}
                >
                  <selectedOption.icon className="h-3.5 w-3.5" /> {selectedOption.label}
                </span>
                {reasons.slice(0, 2).map((r) => (
                  <span
                    key={r}
                    className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    {r}
                  </span>
                ))}
                {reasons.length > 2 && (
                  <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                    +{reasons.length - 2}
                  </span>
                )}
              </motion.div>
            )}
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              onClick={reset}
              className={cn(
                "mt-5 rounded-full border border-zinc-200 px-4 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800",
                focusRing,
              )}
            >
              Send another response
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default FeedbackRatingCard;
