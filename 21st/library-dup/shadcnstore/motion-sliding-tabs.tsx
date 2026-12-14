"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * @title Sliding tabs
 * @description Segmented tabs whose pill indicator slides to follow the active tab.
 *
 * Adapted from Transitions.dev "Tabs sliding".
 *
 * Measure the active tab's offsetLeft/offsetWidth and tween transform + width. Snap without
 * animating on first paint and on resize, so the pill never drifts away from its tab — a tweened
 * initial position would slide in from the left on every mount.
 */
const DEFAULT_DURATION_MS = 250;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export interface SlidingTabItem<T extends string = string> {
  value: T;
  label: React.ReactNode;
}

const SHAPES = {
  rounded: {
    root: "rounded-lg",
    pill: "rounded-md",
    height: "h-8",
    pillHeight: "h-8",
    top: "top-[3px]",
  },
  pill: {
    root: "rounded-full",
    pill: "rounded-full",
    height: "h-[30px]",
    pillHeight: "h-[30px]",
    top: "top-[3px]",
  },
} as const;

export function SlidingTabs<T extends string>({
  items,
  value,
  onValueChange,
  label,
  shape = "rounded",
  durationMs = DEFAULT_DURATION_MS,
  fill = false,
  className,
  tabClassName,
}: {
  items: ReadonlyArray<SlidingTabItem<T>>;
  value: T;
  onValueChange: (value: T) => void;
  /** Accessible name for the tablist. */
  label: string;
  /** `rounded` is the squared segmented control; `pill` is the fully-round capsule. */
  shape?: keyof typeof SHAPES;
  /** Travel time for the pill. Slow it down for a large, leisurely hero control. */
  durationMs?: number;
  /** Stretch the tabs to fill their container, for a segmented control in a narrow column. */
  fill?: boolean;
  className?: string;
  /** Extra classes for each tab button, for per-block touches like `capitalize`. */
  tabClassName?: string;
}) {
  const style = SHAPES[shape];
  const duration = `${durationMs}ms`;
  const pillRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndexRef = useRef(0);

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.value === value),
  );
  activeIndexRef.current = activeIndex;

  const moveTo = (index: number, animate: boolean) => {
    const tab = tabRefs.current[index];
    const pill = pillRef.current;
    if (!tab || !pill) {
      return;
    }

    if (!animate) {
      const previous = pill.style.transition;
      pill.style.transition = "none";
      pill.style.transform = `translateX(${tab.offsetLeft}px)`;
      pill.style.width = `${tab.offsetWidth}px`;
      void pill.offsetWidth;
      pill.style.transition = previous;
      return;
    }

    pill.style.transform = `translateX(${tab.offsetLeft}px)`;
    pill.style.width = `${tab.offsetWidth}px`;
  };

  const mountedRef = useRef(false);

  /**
   * The pill follows `value`, never the click. A parent that ignores or overrides the change keeps
   * the pill on the tab that is really selected, so no tab can be left unreachable.
   */
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    moveTo(activeIndex, true);
  }, [activeIndex]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() =>
      moveTo(activeIndexRef.current, false),
    );
    const onResize = () => moveTo(activeIndexRef.current, false);
    window.addEventListener("resize", onResize);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "relative items-center gap-[3px] bg-muted p-[3px]",
        style.root,
        fill ? "flex" : "inline-flex",
        className,
      )}
    >
      <span
        ref={pillRef}
        aria-hidden
        className={cn(
          "pointer-events-none absolute left-0 z-0 w-0 bg-background shadow-sm will-change-[transform,width] motion-reduce:transition-none",
          style.top,
          style.pillHeight,
          style.pill,
        )}
        style={{
          transition: `transform ${duration} ${EASE}, width ${duration} ${EASE}`,
        }}
      />
      {items.map((item, index) => {
        const selected = item.value === value;

        return (
          <button
            key={item.value}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => {
              if (selected) {
                return;
              }
              onValueChange(item.value);
            }}
            className={cn(
              "relative z-1 px-3 text-sm font-medium whitespace-nowrap outline-none",
              style.height,
              style.pill,
              fill && "flex-1",
              "text-muted-foreground hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
              "motion-reduce:transition-none",
              selected && "text-foreground",
              tabClassName,
            )}
            style={{ transition: `color ${duration} ${EASE}` }}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export default SlidingTabs;
