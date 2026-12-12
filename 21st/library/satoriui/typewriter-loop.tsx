"use client";

import {
  useEffect,
  useState,
  useContext,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { MotionConfigContext, motion, AnimatePresence } from "motion/react";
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

/** The colours the word cycles through when `color` is not set. */
const DEFAULT_COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#f43f5e", "#d946ef"];

interface TypewriterLoopProps extends Omit<ComponentProps<"div">, "color"> {
  /** Fixed text before the cycling word. Leave it out to show only the word. */
  children?: ReactNode;
  /** The words to cycle through, in order. @default ["Limitless", "Timeless", "Flawless"] */
  words?: string[];
  /**
   * Colour of the word, its highlight and the cursor, as any CSS colour, including a theme
   * variable such as `var(--primary)`. Pass a list to change colour with each word.
   * @default ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#f43f5e", "#d946ef"]
   */
  color?: string | string[];
  /** Seconds each word stays before the next one. @default 4 */
  interval?: number;
  /** Seconds the wipe between two words takes. @default 0.8 */
  duration?: number;
  /** Classes for the cycling word. */
  wordClassName?: string;
  /** Classes for the highlight behind the cycling word. */
  highlightClassName?: string;
  /** Classes for the cursor bar. */
  cursorClassName?: string;
  /**
   * true: the line is only as wide as the current word, so when it sits in a
   * centred layout the lead text slides to stay centred as words wipe in and out.
   * false: the line keeps room for the longest word, so the lead text holds
   * still and only the word animates.
   * @default true
   */
  fluidWidth?: boolean;
  /**
   * "user" follows a surrounding MotionConfig, then the visitor's reduce-motion setting.
   * "always" and "never" force the calm or the full version.
   */
  reducedMotion?: ReducedMotion;
}

const TypewriterLoop = ({
  children,
  words: wordList = ["Limitless", "Timeless", "Flawless"],
  color = DEFAULT_COLORS,
  interval = 4,
  duration = 0.8,
  className,
  style,
  wordClassName,
  highlightClassName,
  cursorClassName,
  fluidWidth = true,
  reducedMotion = "user",
  ...props
}: TypewriterLoopProps) => {
  const words = wordList.length > 0 ? wordList : [""];
  const colors = Array.isArray(color) ? (color.length > 0 ? color : DEFAULT_COLORS) : [color];
  // Reduced motion swaps words with a fade instead of a wipe, and the cursor holds still.
  const reduce = useShouldReduceMotion(reducedMotion);
  const [index, setIndex] = useState(0);
  const [colorIndex, setColorIndex] = useState(0);
  // Modulo, in case either list shrinks while showing a later entry.
  const word = words[index % words.length];
  const current = colors[colorIndex % colors.length];

  useEffect(() => {
    // One word (or none) has nothing to cycle through.
    if (words.length < 2) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, interval * 1000);
    return () => clearInterval(timer);
  }, [words.length, interval]);

  // The colour changes once the old word has wiped out, so a word never
  // switches colour while it is on screen.
  const handleExitComplete = () => {
    if (colors.length > 1) setColorIndex((prev) => (prev + 1) % colors.length);
  };

  return (
    <div
      // Every colour below is mixed from --word, so one CSS colour is enough
      // for the text gradient, the highlight and the cursor. Size, weight and
      // the lead text's colour come from the surrounding text.
      className={cn("flex w-fit flex-wrap items-center gap-x-[0.25em] gap-y-1", className)}
      style={{ ...style, ["--word" as string]: current }}
      {...props}
    >
      {children != null && <span className="whitespace-nowrap">{children}</span>}
      {/* With fluidWidth off, every word is laid out invisibly in one grid
          cell, which sizes the cell to the longest word. The live word sits in
          the same cell, so the line's width never changes as words cycle. */}
      <div className={cn(!fluidWidth && "grid")}>
        {!fluidWidth &&
          words.map((w, i) => (
            <div
              key={`${i}-${w}`}
              aria-hidden
              className="invisible col-start-1 row-start-1 flex items-center whitespace-nowrap"
            >
              <span className={cn("pr-1", wordClassName)}>{w}</span>
              <span className={cn("w-[max(2px,0.06em)] shrink-0", cursorClassName)} />
            </div>
          ))}
        <div
          className={cn(
            "relative flex items-center",
            !fluidWidth && "col-start-1 row-start-1 justify-self-start",
          )}
        >
          <AnimatePresence mode="wait" onExitComplete={handleExitComplete}>
            <motion.div
              key={word}
              initial={reduce ? { opacity: 0 } : { width: 0, opacity: 0 }}
              animate={reduce ? { opacity: 1 } : { width: "auto", opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { width: 0, opacity: 0 }}
              transition={reduce ? { duration: 0.3 } : { duration, ease: "easeInOut" }}
              className="relative overflow-hidden whitespace-nowrap"
            >
              <div
                className={cn(
                  "absolute inset-0 bg-[linear-gradient(to_right,transparent,color-mix(in_oklab,var(--word)_10%,transparent),color-mix(in_oklab,var(--word)_28%,transparent))]",
                  highlightClassName,
                )}
              />
              <span
                className={cn(
                  "relative bg-clip-text pr-1 text-transparent",
                  "bg-[linear-gradient(to_right,color-mix(in_oklab,var(--word),white_25%),color-mix(in_oklab,var(--word),black_30%))]",
                  wordClassName,
                )}
              >
                {word}
              </span>
            </motion.div>
          </AnimatePresence>

          <motion.div
            key={`cursor-${colorIndex}`}
            className={cn(
              // One line tall, exactly the height of the highlight box beside it.
              "h-[1lh] w-[max(2px,0.06em)] shrink-0 bg-(--word)",
              cursorClassName,
            )}
            animate={reduce ? { opacity: 1 } : { opacity: [1, 0.5] }}
            transition={
              reduce
                ? { duration: 0 }
                : {
                    duration: 0.8,
                    repeat: Infinity,
                    repeatType: "reverse",
                  }
            }
          />
        </div>
      </div>
    </div>
  );
};

export default TypewriterLoop;
