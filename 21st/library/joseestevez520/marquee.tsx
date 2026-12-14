"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/* Context: shares the band's size with every MarqueeItem inside it. */
type MarqueeSize = "sm" | "md" | "lg";

interface MarqueeContextValue {
  size: MarqueeSize;
}

const MarqueeContext = React.createContext<MarqueeContextValue>({ size: "md" });

function useMarqueeContext() {
  return React.useContext(MarqueeContext);
}

/*
 * An item's type and icon, by the band's size. One quiet style for the whole entry, in the icon's
 * grey and the reading weight: text passing by gives no time to read a hierarchy of colours and
 * sizes inside a line, so an entry is one thing, and a band that moves already draws the eye
 * without shouting too.
 */
const marqueeItemVariants = cva(
  "flex shrink-0 items-center whitespace-nowrap pe-[var(--marquee-gap,3rem)] text-fg-muted",
  {
    variants: {
      size: {
        sm: "gap-2 text-ui",
        md: "gap-2.5 text-copy",
        lg: "gap-3 text-title font-normal",
      },
    },
    defaultVariants: { size: "md" },
  },
);

const marqueeIconVariants = cva("shrink-0", {
  variants: {
    size: { sm: "size-4", md: "size-4.5", lg: "size-5" },
  },
  defaultVariants: { size: "md" },
});

export interface MarqueeItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  /** Shown before the text, in a thin stroke, in the text's grey. */
  icon?: React.ElementType;
}

/**
 * One entry of a Marquee: an optional icon and its text, in one style. Keep it to a few words; a
 * date or a place goes in the same line ("Winner · Regional hackathon 2026"), not beside it.
 */
export function MarqueeItem({
  icon: Icon,
  className,
  children,
  ...props
}: MarqueeItemProps) {
  const { size } = useMarqueeContext();
  return (
    <li className={cn(marqueeItemVariants({ size }), className)} {...props}>
      {Icon ? (
        <Icon
          strokeWidth={1.5}
          aria-hidden="true"
          className={cn(marqueeIconVariants({ size }))}
        />
      ) : null}
      {children}
    </li>
  );
}

function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* Both ends fade over `--marquee-fade`, so a word is never cut off at the column's edge. */
const fadedEnds =
  "linear-gradient(to right, transparent, #000 var(--marquee-fade, 3rem), #000 calc(100% - var(--marquee-fade, 3rem)), transparent)";

export interface MarqueeProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** What the entries are, for screen readers: the list's name. */
  label: string;
  /** In pixels a second. */
  speed?: number;
  size?: MarqueeSize;
  children?: React.ReactNode;
}

/**
 * A band of short entries passing by in a loop, slowly, inside its column: results, clients, a
 * stack. For a few things worth seeing that a still row would undersell; what has to be read
 * carefully stays still.
 *
 * It moves at a steady speed whatever it holds: its duration is worked out from its length, so a
 * longer band is not a faster one. It repeats its entries until they span its width, so a short
 * list never leaves a gap, and its ends fade rather than cut a word off at the column's edge.
 *
 * Pointing at it stops it, and so does leaving the view. Screen readers hear the entries once, as
 * a list, not the band's repetitions; with reduced motion it is that list, still and wrapping.
 */
export default function Marquee({
  label,
  speed = 40,
  size = "md",
  className,
  children,
  ...props
}: MarqueeProps) {
  const [still, setStill] = React.useState(false);
  const [inView, setInView] = React.useState(true);
  const [repeats, setRepeats] = React.useState(1);
  const [roundWidth, setRoundWidth] = React.useState(0);

  const repeatsRef = React.useRef(1);
  repeatsRef.current = repeats;

  const viewportRef = React.useRef<HTMLDivElement>(null);
  const copyRef = React.useRef<HTMLUListElement>(null);

  // How many times the entries repeat inside one copy, and how wide one round of them is.
  const duration = roundWidth
    ? `${(roundWidth * repeats) / speed}s`
    : undefined;

  const measure = React.useCallback(() => {
    const box = viewportRef.current;
    const copy = copyRef.current;
    if (!box || !copy) return;
    const round = copy.getBoundingClientRect().width / repeatsRef.current;
    if (!round) return;
    setRoundWidth(round);
    // Enough rounds that one copy spans the band: the second then follows on without a gap.
    const needed = Math.max(
      1,
      Math.ceil(box.getBoundingClientRect().width / round),
    );
    if (needed !== repeatsRef.current) setRepeats(needed);
  }, []);

  React.useEffect(() => {
    setStill(prefersReducedMotion());
    measure();

    const resizeObserver = new ResizeObserver(measure);
    if (viewportRef.current) resizeObserver.observe(viewportRef.current);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      if (entry) setInView(entry.isIntersecting);
    });
    if (viewportRef.current) intersectionObserver.observe(viewportRef.current);

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setStill(prefersReducedMotion());
    reducedQuery.addEventListener("change", onChange);

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      reducedQuery.removeEventListener("change", onChange);
    };
  }, [measure]);

  const contextValue = React.useMemo<MarqueeContextValue>(
    () => ({ size }),
    [size],
  );

  // Still: the entries once, wrapping, for everyone.
  if (still) {
    return (
      <MarqueeContext.Provider value={contextValue}>
        <ul
          aria-label={label}
          className={cn("flex flex-wrap gap-y-2", className)}
          {...props}
        >
          {children}
        </ul>
      </MarqueeContext.Provider>
    );
  }

  return (
    <MarqueeContext.Provider value={contextValue}>
      <div className={cn("group/marquee relative", className)} {...props}>
        <ul aria-label={label} className="sr-only">
          {children}
        </ul>

        <div
          ref={viewportRef}
          aria-hidden="true"
          className="overflow-hidden"
          style={{ maskImage: fadedEnds }}
        >
          {/* Waits for its length before it moves, so it never starts at a guessed speed. */}
          <div
            style={{ "--marquee-duration": duration } as React.CSSProperties}
            className={cn(
              "flex w-max group-hover/marquee:[animation-play-state:paused]",
              duration && "animate-marquee",
              !inView && "[animation-play-state:paused]",
            )}
          >
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                ref={copy === 0 ? copyRef : undefined}
                className="flex shrink-0"
              >
                {Array.from({ length: repeats }, (_, round) => (
                  <React.Fragment key={round}>{children}</React.Fragment>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </MarqueeContext.Provider>
  );
}
