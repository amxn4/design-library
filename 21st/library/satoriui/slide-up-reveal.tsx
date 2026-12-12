"use client";

import { MotionConfigContext, motion } from "motion/react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useContext,
  useSyncExternalStore,
} from "react";

import { cn } from "@/lib/utils";

/**
 * "user" (the default) follows a surrounding <MotionConfig reducedMotion>,
 * then the visitor's "reduce motion" device setting. "always" and "never"
 * force the calm or the full version.
 */
export type ReducedMotion = "user" | "always" | "never";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// The prop wins, then MotionConfig, then the device setting. The device is
// read as "no" while server rendering, so hydration always matches.
function useShouldReduceMotion(mode: ReducedMotion = "user") {
  const device = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  const config = useContext(MotionConfigContext).reducedMotion;
  if (mode !== "user") return mode === "always";
  if (config === "always" || config === "never") return config === "always";
  return device;
}

interface SlideUpRevealProps
  extends Omit<
    React.ComponentProps<"span">,
    "children" | "onAnimationStart" | "onAnimationEnd" | "onDrag" | "onDragStart" | "onDragEnd"
  > {
  /** The text to reveal. Plain text works best: it is split into words, characters or lines. */
  children: React.ReactNode;
  /** What slides up as one piece. "lines" splits on line breaks in the text. */
  split?: "words" | "characters" | "lines";
  /** Seconds to wait before the first piece moves. */
  delay?: number;
  /** Seconds between one piece and the next. */
  stagger?: number;
  /** Seconds each piece takes to slide up. @default 0.5 */
  duration?: number;
  /** Where the stagger starts: the first piece, the last, or the middle outwards. */
  from?: "first" | "last" | "center";
  /** Classes for the wrapper. */
  className?: string;
  /** Classes for each word's mask. Useful to fix clipped descenders with a little padding. */
  wordClassName?: string;
  /** Classes for each character's mask, when split is "characters". */
  charClassName?: string;
  /**
   * Show the text. Set to false to hide it, and to true again to play the reveal, for
   * example after a form is sent. @default true
   */
  trigger?: boolean;
  /** Called each time the reveal begins. */
  onAnimationStart?: () => void;
  /** Called when the last piece has arrived. */
  onAnimationComplete?: () => void;
  /** Wait until the text scrolls into view before revealing it. */
  inView?: boolean;
  /** With inView, reveal only the first time it comes into view. */
  once?: boolean;
  /**
   * "user" follows a surrounding MotionConfig, then the visitor's reduce-motion setting.
   * "always" and "never" force the calm or the full version.
   */
  reducedMotion?: ReducedMotion;
}

interface WordObject {
  characters: string[];
  needsSpace: boolean;
}

/** A soft ease-out: quick to start, long to settle. */
const EASE = [0.625, 0.05, 0, 1] as const;

const SlideUpReveal = ({
  children,
  split = "words",
  delay = 0,
  stagger = 0.1,
  duration = 0.5,
  from = "first",
  className,
  wordClassName,
  charClassName,
  trigger = true,
  onAnimationStart,
  onAnimationComplete,
  inView = false,
  once = true,
  reducedMotion = "user",
  ...props
}: SlideUpRevealProps) => {
  const text = typeof children === "string" ? children : children?.toString() || "";
  // With inView, the pieces wait until the wrapper has scrolled into view.
  const [seen, setSeen] = useState(false);
  const isAnimating = trigger && (!inView || seen);
  // Reduced motion fades the text in where it stands, with no slide and no stagger.
  const reduce = useShouldReduceMotion(reducedMotion);

  const splitIntoCharacters = (text: string): string[] => {
    if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
      const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
      return Array.from(segmenter.segment(text), ({ segment }) => segment);
    }
    return Array.from(text);
  };

  const elements = useMemo(() => {
    const words = text.split(" ");
    if (split === "characters") {
      return words.map((word, i) => ({
        characters: splitIntoCharacters(word),
        needsSpace: i !== words.length - 1,
      }));
    }
    return split === "words" ? text.split(" ") : text.split("\n");
  }, [text, split]);

  const getStaggerDelay = useCallback(
    (index: number) => {
      const total =
        split === "characters"
          ? elements.reduce(
              (acc, word) =>
                acc +
                (typeof word === "string"
                  ? 1
                  : word.characters.length + (word.needsSpace ? 1 : 0)),
              0,
            )
          : elements.length;

      if (from === "first") return index * stagger;
      if (from === "last") return (total - 1 - index) * stagger;
      if (from === "center") {
        const center = Math.floor(total / 2);
        return Math.abs(center - index) * stagger;
      }
      return index * stagger;
    },
    [elements, from, stagger, split],
  );

  // onAnimationStart fires each time the reveal begins, however it started.
  const onStartRef = useRef(onAnimationStart);
  useEffect(() => {
    onStartRef.current = onAnimationStart;
  });
  useEffect(() => {
    if (isAnimating) onStartRef.current?.();
  }, [isAnimating]);

  const variants = reduce
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.3, delay } },
      }
    : {
        hidden: { y: "100%" },
        visible: (i: number) => ({
          y: 0,
          transition: { type: "tween" as const, ease: EASE, duration, delay: delay + getStaggerDelay(i) },
        }),
      };

  return (
    <motion.span
      {...props}
      className={cn(className, "flex flex-wrap whitespace-pre-wrap", split === "lines" && "flex-col")}
      initial="hidden"
      whileInView={inView ? "visible" : undefined}
      viewport={{ once }}
      onViewportEnter={() => setSeen(true)}
      onViewportLeave={() => {
        if (!once) setSeen(false);
      }}
    >
      <span className="sr-only">{text}</span>

      {(split === "characters"
        ? (elements as WordObject[])
        : (elements as string[]).map((el, i, arr) => ({
            characters: [el],
            needsSpace: split === "words" && i !== arr.length - 1,
          }))
      ).map((wordObj, wordIndex, array) => {
        const previousCharsCount = array
          .slice(0, wordIndex)
          .reduce((sum, word) => sum + word.characters.length, 0);

        return (
          <span
            key={wordIndex}
            aria-hidden="true"
            className={cn("inline-flex overflow-hidden", wordClassName)}
          >
            {wordObj.characters.map((char, charIndex) => (
              <span
                className={cn(charClassName, "whitespace-pre-wrap relative overflow-hidden")}
                key={charIndex}
              >
                <motion.span
                  custom={previousCharsCount + charIndex}
                  initial="hidden"
                  animate={isAnimating ? "visible" : "hidden"}
                  variants={variants}
                  onAnimationComplete={
                    isAnimating &&
                    wordIndex === array.length - 1 &&
                    charIndex === wordObj.characters.length - 1
                      ? onAnimationComplete
                      : undefined
                  }
                  className="inline-block"
                >
                  {char}
                </motion.span>
              </span>
            ))}
            {wordObj.needsSpace && (
              <span className="relative overflow-hidden">
                <motion.span
                  custom={previousCharsCount + wordObj.characters.length}
                  initial="hidden"
                  animate={isAnimating ? "visible" : "hidden"}
                  variants={variants}
                  className="inline-block"
                >
                  {" "}
                </motion.span>
              </span>
            )}
          </span>
        );
      })}
    </motion.span>
  );
};

export default SlideUpReveal;
export type { SlideUpRevealProps };
