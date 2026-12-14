"use client";

import { memo, useSyncExternalStore } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type HTMLMotionProps,
  type Variants,
} from "framer-motion";
import { cn } from "@/lib/utils";

type AnimationType = "text" | "word" | "character" | "line";
type AnimationVariant =
  | "fadeIn"
  | "blurIn"
  | "blurInUp"
  | "blurInDown"
  | "slideUp"
  | "slideDown"
  | "slideLeft"
  | "slideRight"
  | "scaleUp"
  | "scaleDown";

const motionElements = {
  article: motion.article,
  div: motion.div,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  h4: motion.h4,
  h5: motion.h5,
  h6: motion.h6,
  p: motion.p,
  section: motion.section,
  span: motion.span,
} as const;

export type TextCharSlideTag = keyof typeof motionElements;
export type TextCharSlideBy = AnimationType;
export type TextCharSlideAnimation = AnimationVariant;

export interface TextCharSlideProps
  extends Omit<HTMLMotionProps<"p">, "children" | "ref"> {
  /** The text content to animate. */
  text: string;
  /** Class name applied to each segment. */
  segmentClassName?: string;
  /** Delay before the animation starts. */
  delay?: number;
  /** Duration used for stagger (`duration / segmentCount`). */
  duration?: number;
  /** Custom motion variants (replaces the animation preset). */
  variants?: Variants;
  /** Element type to render. */
  as?: TextCharSlideTag;
  /** How to split the text. Default: `"character"`. */
  by?: TextCharSlideBy;
  /** Start when the element enters the viewport. Default: false. */
  startOnView?: boolean;
  /** Animate only once when using viewport trigger. Default: true. */
  once?: boolean;
  /** Animation preset. Default: `"slideLeft"`. */
  animation?: TextCharSlideAnimation;
  /** Render an accessible screen-reader label. Default: true. */
  accessible?: boolean;
}

const staggerTimings: Record<AnimationType, number> = {
  text: 0.06,
  word: 0.05,
  character: 0.03,
  line: 0.06,
};

const defaultContainerVariants = {
  hidden: { opacity: 1 },
  show: {
    opacity: 1,
    transition: {
      delayChildren: 0,
      staggerChildren: 0.05,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
};

const defaultItemVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
  },
  exit: {
    opacity: 0,
  },
};

const defaultItemAnimationVariants: Record<
  AnimationVariant,
  { container: Variants; item: Variants }
> = {
  fadeIn: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, y: 20 },
      show: {
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.3,
        },
      },
      exit: {
        opacity: 0,
        y: 20,
        transition: { duration: 0.3 },
      },
    },
  },
  blurIn: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, filter: "blur(10px)" },
      show: {
        opacity: 1,
        filter: "blur(0px)",
        transition: {
          duration: 0.3,
        },
      },
      exit: {
        opacity: 0,
        filter: "blur(10px)",
        transition: { duration: 0.3 },
      },
    },
  },
  blurInUp: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, filter: "blur(10px)", y: 20 },
      show: {
        opacity: 1,
        filter: "blur(0px)",
        y: 0,
        transition: {
          y: { duration: 0.3 },
          opacity: { duration: 0.4 },
          filter: { duration: 0.3 },
        },
      },
      exit: {
        opacity: 0,
        filter: "blur(10px)",
        y: 20,
        transition: {
          y: { duration: 0.3 },
          opacity: { duration: 0.4 },
          filter: { duration: 0.3 },
        },
      },
    },
  },
  blurInDown: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, filter: "blur(10px)", y: -20 },
      show: {
        opacity: 1,
        filter: "blur(0px)",
        y: 0,
        transition: {
          y: { duration: 0.3 },
          opacity: { duration: 0.4 },
          filter: { duration: 0.3 },
        },
      },
    },
  },
  slideUp: {
    container: defaultContainerVariants,
    item: {
      hidden: { y: 20, opacity: 0 },
      show: {
        y: 0,
        opacity: 1,
        transition: {
          duration: 0.3,
        },
      },
      exit: {
        y: -20,
        opacity: 0,
        transition: {
          duration: 0.3,
        },
      },
    },
  },
  slideDown: {
    container: defaultContainerVariants,
    item: {
      hidden: { y: -20, opacity: 0 },
      show: {
        y: 0,
        opacity: 1,
        transition: { duration: 0.3 },
      },
      exit: {
        y: 20,
        opacity: 0,
        transition: { duration: 0.3 },
      },
    },
  },
  slideLeft: {
    container: defaultContainerVariants,
    item: {
      hidden: { x: 20, opacity: 0 },
      show: {
        x: 0,
        opacity: 1,
        transition: { duration: 0.3 },
      },
      exit: {
        x: -20,
        opacity: 0,
        transition: { duration: 0.3 },
      },
    },
  },
  slideRight: {
    container: defaultContainerVariants,
    item: {
      hidden: { x: -20, opacity: 0 },
      show: {
        x: 0,
        opacity: 1,
        transition: { duration: 0.3 },
      },
      exit: {
        x: 20,
        opacity: 0,
        transition: { duration: 0.3 },
      },
    },
  },
  scaleUp: {
    container: defaultContainerVariants,
    item: {
      hidden: { scale: 0.5, opacity: 0 },
      show: {
        scale: 1,
        opacity: 1,
        transition: {
          duration: 0.3,
          scale: {
            type: "spring",
            damping: 15,
            stiffness: 300,
          },
        },
      },
      exit: {
        scale: 0.5,
        opacity: 0,
        transition: { duration: 0.3 },
      },
    },
  },
  scaleDown: {
    container: defaultContainerVariants,
    item: {
      hidden: { scale: 1.5, opacity: 0 },
      show: {
        scale: 1,
        opacity: 1,
        transition: {
          duration: 0.3,
          scale: {
            type: "spring",
            damping: 15,
            stiffness: 300,
          },
        },
      },
      exit: {
        scale: 1.5,
        opacity: 0,
        transition: { duration: 0.3 },
      },
    },
  },
};

/**
 * Reduced-motion preference that is safe to read during render. Framer's
 * `useReducedMotion()` resolves on the first client render, while the server
 * always renders motion-on, so branching on it straight away breaks hydration.
 * This returns false for the server render and the hydration pass, then the
 * real preference right after. Client-only mounts get the real value at once.
 */
const subscribeToNothing = () => () => {};
function useHydratedReducedMotion() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  return hydrated && prefersReducedMotion;
}

function TextCharSlideBase({
  text,
  delay = 0,
  duration = 0.3,
  variants,
  className,
  segmentClassName,
  as: Component = "p",
  startOnView = false,
  once = true,
  by = "character",
  animation = "slideLeft",
  accessible = true,
  ...props
}: TextCharSlideProps) {
  const MotionComponent = motionElements[Component] ?? motion.p;
  // Reduced motion renders the settled "show" state: no stagger, no slide.
  // The preference lands just after hydration, and Framer ignores a changed
  // `initial` once mounted, so the key below remounts the tree to jump
  // straight to "show" instead of animating there.
  const reduceMotion = useHydratedReducedMotion();
  const playOnView = startOnView && !reduceMotion;

  let segments: string[] = [];
  switch (by) {
    case "word":
      segments = text.split(/(\s+)/);
      break;
    case "character":
      segments = text.split("");
      break;
    case "line":
      segments = text.split("\n");
      break;
    case "text":
    default:
      segments = [text];
      break;
  }

  const segmentCount = Math.max(segments.length, 1);

  const finalVariants = variants
    ? {
        container: {
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: {
              opacity: { duration: 0.01, delay },
              delayChildren: delay,
              staggerChildren: duration / segmentCount,
            },
          },
          exit: {
            opacity: 0,
            transition: {
              staggerChildren: duration / segmentCount,
              staggerDirection: -1,
            },
          },
        },
        item: variants,
      }
    : animation
      ? {
          container: {
            ...defaultItemAnimationVariants[animation].container,
            show: {
              ...defaultItemAnimationVariants[animation].container.show,
              transition: {
                delayChildren: delay,
                staggerChildren: duration / segmentCount,
              },
            },
            exit: {
              ...defaultItemAnimationVariants[animation].container.exit,
              transition: {
                staggerChildren: duration / segmentCount,
                staggerDirection: -1,
              },
            },
          },
          item: defaultItemAnimationVariants[animation].item,
        }
      : { container: defaultContainerVariants, item: defaultItemVariants };

  return (
    <AnimatePresence key={reduceMotion ? "reduced" : "motion"} mode="popLayout">
      <MotionComponent
        variants={finalVariants.container as Variants}
        initial={reduceMotion ? false : "hidden"}
        whileInView={playOnView ? "show" : undefined}
        animate={playOnView ? undefined : "show"}
        exit={reduceMotion ? undefined : "exit"}
        className={cn("whitespace-pre-wrap", className)}
        viewport={{ once }}
        aria-label={accessible ? text : undefined}
        {...props}
      >
        {accessible ? <span className="sr-only">{text}</span> : null}
        {segments.map((segment, i) => (
          <motion.span
            key={`${by}-${segment}-${i}`}
            variants={finalVariants.item}
            custom={i * staggerTimings[by]}
            className={cn(
              by === "line" ? "block" : "inline-block whitespace-pre",
              by === "character" && "",
              segmentClassName,
            )}
            aria-hidden={accessible ? true : undefined}
          >
            {segment}
          </motion.span>
        ))}
      </MotionComponent>
    </AnimatePresence>
  );
}

export const TextCharSlide = memo(TextCharSlideBase);
