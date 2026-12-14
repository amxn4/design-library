"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  type HTMLMotionProps,
  type Transition,
} from "motion/react";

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

function usePageVisible() {
  const [visible, setVisible] = React.useState(true);

  React.useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return visible;
}

let segmenter: Intl.Segmenter | null | undefined;

function splitGraphemes(text: string): string[] {
  if (segmenter === undefined) {
    segmenter =
      typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
        ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
        : null;
  }
  if (!segmenter) return Array.from(text);
  return Array.from(segmenter.segment(text), (entry) => entry.segment);
}

type Letter = { id: string; label: string };

function matchLetters(
  previous: readonly Letter[],
  labels: readonly string[],
  makeId: () => string,
): Letter[] {
  const rows = previous.length;
  const cols = labels.length;
  const common: number[][] = Array.from({ length: rows + 1 }, () =>
    new Array<number>(cols + 1).fill(0),
  );

  for (let i = rows - 1; i >= 0; i--) {
    for (let j = cols - 1; j >= 0; j--) {
      common[i]![j] =
        previous[i]!.label === labels[j]
          ? common[i + 1]![j + 1]! + 1
          : Math.max(common[i + 1]![j]!, common[i]![j + 1]!);
    }
  }

  const kept = new Map<number, Letter>();
  for (let i = 0, j = 0; i < rows && j < cols; ) {
    if (previous[i]!.label === labels[j]) {
      kept.set(j++, previous[i++]!);
    } else if (common[i + 1]![j]! >= common[i]![j + 1]!) {
      i++;
    } else {
      j++;
    }
  }

  return labels.map((label, index) => kept.get(index) ?? { id: makeId(), label });
}

const EXIT_TRANSITION: Transition = {
  duration: 0.16,
  ease: [0.22, 1, 0.36, 1],
};

export interface MorphingTextProps
  extends Omit<HTMLMotionProps<"span">, "children"> {
  /** A single string, or a list of strings to morph between. */
  text: string | readonly string[];
  /** Cycle back to the first string after the last one. @default false */
  loop?: boolean;
  /** How long each string stays on screen, in milliseconds. @default 2400 */
  holdDelay?: number;
  /** Delay before the first transition, in milliseconds. @default 0 */
  delay?: number;
  /** Start cycling only once the text is visible. @default true */
  startOnView?: boolean;
  /** Pause the cycle while the pointer is over the text. @default false */
  pauseOnHover?: boolean;
  /** Motion spring or tween used for letters entering and moving. */
  transition?: Transition;
}

/**
 * Animated text that morphs letter by letter whenever the string changes.
 * Matching letters are reused, so they glide into their new positions while
 * new letters blur in.
 *
 * @requires react, motion/react
 */
export function MorphingText({
  text,
  loop = false,
  holdDelay = 2400,
  delay = 0,
  startOnView = true,
  pauseOnHover = false,
  transition,
  className,
  onPointerEnter,
  onPointerLeave,
  ...props
}: MorphingTextProps) {
  const reduce = useHydratedReducedMotion();
  const pageVisible = usePageVisible();
  const ref = React.useRef<HTMLSpanElement>(null);
  const onScreen = useInView(ref);
  const [hovered, setHovered] = React.useState(false);

  const texts = React.useMemo<string[]>(
    () => (typeof text === "string" ? [text] : [...text]),
    [text],
  );
  const count = texts.length;

  const [index, setIndex] = React.useState(0);
  const [started, setStarted] = React.useState(delay <= 0);
  const safeIndex = count === 0 ? 0 : Math.min(index, count - 1);
  const current = count === 0 ? "" : (texts[safeIndex] ?? "");

  const uid = React.useId();
  const serial = React.useRef(0);
  const makeId = React.useCallback(
    () => `${uid}-${serial.current++}`,
    [uid],
  );

  const [letters, setLetters] = React.useState<Letter[]>(() =>
    splitGraphemes(current).map((label) => ({ id: makeId(), label })),
  );
  const [shown, setShown] = React.useState(current);

  if (shown !== current) {
    setShown(current);
    setLetters((previous) =>
      matchLetters(previous, splitGraphemes(current), makeId),
    );
  }

  const known = React.useRef<Set<string>>(new Set());
  React.useLayoutEffect(() => {
    known.current = new Set(letters.map((letter) => letter.id));
  }, [letters]);

  React.useEffect(() => {
    if (started) return;
    const timer = window.setTimeout(() => setStarted(true), delay);
    return () => window.clearTimeout(timer);
  }, [delay, started]);

  const last = !loop && count > 0 && safeIndex >= count - 1;
  const playing =
    started &&
    count > 1 &&
    !last &&
    (!startOnView || onScreen) &&
    pageVisible &&
    !(pauseOnHover && hovered);

  React.useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setIndex((value) => {
        const next = value + 1;
        if (next >= count) return loop ? 0 : Math.max(0, count - 1);
        return next;
      });
    }, holdDelay);
    return () => window.clearTimeout(timer);
  }, [count, holdDelay, loop, playing]);

  const enterTransition = React.useMemo<Transition>(
    () =>
      transition ?? {
        type: "spring",
        stiffness: 320,
        damping: 30,
        mass: 0.6,
        opacity: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
        filter: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
      },
    [transition],
  );

  let incoming = 0;

  return (
    <motion.span
      {...props}
      ref={ref}
      data-slot="morphing-text"
      className={cn("relative inline-flex max-w-full", className)}
      onPointerEnter={(event) => {
        if (pauseOnHover) setHovered(true);
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        if (pauseOnHover) setHovered(false);
        onPointerLeave?.(event);
      }}
    >
      <span className="sr-only">{current}</span>
      <span aria-hidden="true" className="relative inline-flex max-w-full flex-wrap justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {letters.map((letter) => {
            const isNew = !known.current.has(letter.id);
            const order = isNew ? incoming++ : 0;
            const letterDelay = isNew
              ? Math.min(0.05 + 0.012 * order, 0.35)
              : 0;

            const letterTransition: Transition = reduce
              ? { duration: 0 }
              : letterDelay
                ? {
                    ...enterTransition,
                    delay: letterDelay,
                    opacity: {
                      duration: 0.26,
                      ease: [0.22, 1, 0.36, 1],
                      delay: letterDelay,
                    },
                    filter: {
                      duration: 0.26,
                      ease: [0.22, 1, 0.36, 1],
                      delay: letterDelay,
                    },
                  }
                : enterTransition;

            return (
              <motion.span
                key={letter.id}
                layout={reduce ? false : "position"}
                initial={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, y: "0.14em", filter: "blur(6px)" }
                }
                animate={
                  reduce
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, filter: "blur(0px)" }
                }
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0 } }
                    : {
                        opacity: 0,
                        filter: "blur(6px)",
                        transition: EXIT_TRANSITION,
                      }
                }
                transition={letterTransition}
                className="inline-block whitespace-pre will-change-transform"
              >
                {letter.label}
              </motion.span>
            );
          })}
        </AnimatePresence>
      </span>
    </motion.span>
  );
}

export default MorphingText;
