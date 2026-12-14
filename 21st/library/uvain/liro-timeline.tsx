"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/* Liro System · Timeline. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const FONT_STACK =
  'var(--font-sans, "Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif)';

const TYPE = {
  /** Card and dialog headings. */
  title: 15,
  /** Row titles, button labels, body text. */
  body: 13,
  /** Descriptions under a title. Same size as body, ink 2. */
  sub: 13,
  /** Table cells. */
  dense: 13,
  /** Metadata: timestamps, file sizes, counts. */
  meta: 12,
  /** Chips, pills, column heads, labels. */
  chip: 12,
  /** Uppercase section labels. */
  micro: 11,
  /**
   * The one number a component exists to show: seats used, the total due,
   * the charge a plan change will make. Exactly one per component, never a
   * heading.
   */
  figure: 27,
} as const;

/* ========================================================== timeline == */

/* ==========================================================================
   Timeline

   Dated entries down a line: a changelog, a contract's history, a roadmap.
   With `scrollBeam` the line fills in as you scroll down the page.

     <Timeline items={releases} scrollBeam stickyDates />

   The decisions inside it:

   - It is an ordered list, and each date is a <time>, so the order and the
     dates are there for a screen reader and for search, not just drawn.
   - Each dot carries the entry's tone (done, warning, problem) and the
     tone is also in the icon or the words, never in the colour alone.
   - The beam is tied to scroll position, not to a timer: it is exactly as
     far down as you have read. It is decoration, hidden from screen
     readers, and with reduced motion the line is simply drawn full.
   - `stickyDates` keeps an entry's date beside you while its long content
     scrolls past, so a long changelog never loses which release you are in.
   - `alternate` puts entries either side of a centre line on a wide
     container and falls back to one column below 560px, measured on the
     timeline's own width, not the screen's.
   ========================================================================== */

export interface TimelineItem {
  id: string;
  /** Shown as written ("Oct 2026", "v2.4 · 3 days ago"). */
  date: string;
  /** A machine-readable date for the <time> element, e.g. "2026-10-14". */
  dateTime?: string;
  title: string;
  /** Anything below the title: text, a list, an image. */
  content?: React.ReactNode;
  /** Replaces the dot, e.g. an icon. */
  icon?: React.ReactNode;
  /** The dot's colour. Default "default". */
  tone?: "default" | "success" | "warning" | "danger";
}

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  items: TimelineItem[];
  /** "default" puts dates in a column, "compact" above each title, "alternate" either side of a centre line. Default "default". */
  variant?: "default" | "compact" | "alternate";
  /** Keep each date in view while its content scrolls. Default false. */
  stickyDates?: boolean;
  /** Fill the line as the reader scrolls. Default false. */
  scrollBeam?: boolean;
}

const DOT: Record<NonNullable<TimelineItem["tone"]>, string> = {
  default: "bg-foreground/70",
  success: "bg-emerald-600",
  warning: "bg-amber-500",
  danger: "bg-red-600",
};

const ICON: Record<NonNullable<TimelineItem["tone"]>, string> = {
  default: "text-foreground bg-card",
  success: "text-emerald-700 dark:text-emerald-400 bg-card",
  warning: "text-amber-700 dark:text-amber-300 bg-card",
  danger: "text-red-700 dark:text-red-400 bg-card",
};

export const Timeline = React.forwardRef<HTMLOListElement, TimelineProps>(function Timeline(
  { items, variant = "default", stickyDates = false, scrollBeam = false, className, style, ...rest },
  ref,
) {
  const reduce = useReducedMotion();
  const own = React.useRef<HTMLOListElement | null>(null);
  const { scrollYProgress } = useScroll({ target: own, offset: ["start 75%", "end 55%"] });
  const beam = useSpring(scrollYProgress, { stiffness: 220, damping: 32, mass: 0.4 });

  const setRef = (el: HTMLOListElement | null) => {
    own.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  const alt = variant === "alternate";
  const compact = variant === "compact";
  /* Where the line runs, from the left edge of the list. */
  const rail = alt ? "left-[11px] @min-[560px]:left-1/2 @min-[560px]:-translate-x-1/2" : compact ? "left-[11px]" : "left-[11px] @min-[480px]:left-[139px]";

  const marker = (it: TimelineItem) => {
    const tone = it.tone ?? "default";
    return it.icon ? (
      <span aria-hidden className={cn("grid size-6 place-items-center rounded-full ring-1 ring-border [&_svg]:size-3.5", ICON[tone])}>
        {it.icon}
      </span>
    ) : (
      <span aria-hidden className="grid size-6 place-items-center">
        <span className={cn("size-2.5 rounded-full ring-4 ring-background", DOT[tone])} />
      </span>
    );
  };

  const date = (it: TimelineItem, cls?: string) => (
    <time dateTime={it.dateTime} className={cn("block text-muted-foreground tabular-nums", cls)} style={{ fontSize: TYPE.meta }}>
      {it.date}
    </time>
  );

  const body = (it: TimelineItem) => (
    <>
      <h3 className="leading-snug font-medium text-foreground" style={{ fontSize: TYPE.body + 1 }}>
        {it.title}
      </h3>
      {it.content && (
        <div className="mt-1.5 leading-relaxed text-muted-foreground" style={{ fontSize: TYPE.sub }}>
          {it.content}
        </div>
      )}
    </>
  );

  return (
    <div style={{ fontFamily: FONT_STACK }} className="@container w-full min-w-0">
      <ol ref={setRef} {...rest} style={style} className={cn("relative flex flex-col gap-8", className)}>
        {/* The line, and the beam over it. */}
        <span aria-hidden className={cn("absolute top-3 bottom-3 w-px bg-border", rail)} />
        {scrollBeam && (
          <motion.span
            aria-hidden
            style={{ scaleY: reduce ? 1 : beam }}
            className={cn("absolute top-3 bottom-3 w-px origin-top bg-gradient-to-b from-info via-info to-transparent", rail)}
          />
        )}

        {items.map((it, i) => {
          if (alt) {
            const right = i % 2 === 1;
            return (
              <li key={it.id} className="relative grid grid-cols-[24px_minmax(0,1fr)] gap-x-4 @min-[560px]:grid-cols-[minmax(0,1fr)_24px_minmax(0,1fr)] @min-[560px]:gap-x-6">
                <div className={cn("col-start-2 row-start-1 min-w-0 @min-[560px]:row-start-1", right ? "@min-[560px]:col-start-3" : "@min-[560px]:col-start-1 @min-[560px]:text-right")}>
                  {date(it, "mb-1")}
                  {body(it)}
                </div>
                <div className="col-start-1 row-start-1 pt-[18px] @min-[560px]:col-start-2 @min-[560px]:pt-[18px]">{marker(it)}</div>
              </li>
            );
          }
          if (compact) {
            return (
              <li key={it.id} className="relative grid grid-cols-[24px_minmax(0,1fr)] gap-x-3.5">
                <div className="pt-[18px]">{marker(it)}</div>
                <div className="min-w-0">
                  {date(it, cn("mb-1", stickyDates && "sticky top-4"))}
                  {body(it)}
                </div>
              </li>
            );
          }
          return (
            <li key={it.id} className="relative grid grid-cols-[24px_minmax(0,1fr)] gap-x-3.5 @min-[480px]:grid-cols-[112px_24px_minmax(0,1fr)] @min-[480px]:gap-x-4">
              <div className="col-start-2 row-start-1 @min-[480px]:col-start-1">
                <div className={cn("@min-[480px]:pt-0.5 @min-[480px]:text-right", stickyDates && "@min-[480px]:sticky @min-[480px]:top-6")}>
                  {date(it, "mb-1 @min-[480px]:mb-0")}
                </div>
              </div>
              <div className="col-start-1 row-start-1 row-span-2 @min-[480px]:col-start-2 @min-[480px]:row-span-1">{marker(it)}</div>
              <div className="col-start-2 row-start-2 min-w-0 @min-[480px]:col-start-3 @min-[480px]:row-start-1">{body(it)}</div>
            </li>
          );
        })}
      </ol>
    </div>
  );
});

export { Timeline as Component };
export default Timeline;
