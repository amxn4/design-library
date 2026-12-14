"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";

/* Liro System · PointerHighlight. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */


/* ================================================= pointer-highlight == */

/* ==========================================================================
   Pointer Highlight

   Draws attention to a few words the way someone would on a whiteboard: a
   box, an underline or a loose circle drawn round them, with a pointer
   that makes the mark.

     <h2>Get contracts signed in <PointerHighlight>minutes</PointerHighlight>, not days.</h2>
     <PointerHighlight shape="circle" pointer={false}>free</PointerHighlight>

   The decisions inside it:

   - It wraps words inline and never changes their layout: the mark is an
     SVG drawn over the text, sized from the words themselves, and it
     ignores the pointer, so links inside still work.
   - The mark draws once, when the words come into view (or straight away
     with `startOnView={false}`), and then stays. It does not loop.
   - The pointer travels with the pen and rests at the end of the mark,
     a small nod to a cursor, in the same colour.
   - The colour is the theme's info hue by default; it is decoration, so
     it is hidden from screen readers and the words read as normal.
   - Reduced motion shows the finished mark.
   ========================================================================== */

export interface PointerHighlightProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color"> {
  children: React.ReactNode;
  /** The mark's colour. Default the theme's info hue. */
  color?: string;
  /** A small pointer that draws the mark. Default true. */
  pointer?: boolean;
  /** Wait until it scrolls into view. Default true. */
  startOnView?: boolean;
  /** A box, an underline, or a loose circle. Default "box". */
  shape?: "box" | "underline" | "circle";
  /** Seconds to draw. Default 0.9. */
  duration?: number;
}

export const PointerHighlight = React.forwardRef<HTMLSpanElement, PointerHighlightProps>(function PointerHighlight(
  { children, color = "#0ea5e9", pointer = true, startOnView = true, shape = "box", duration = 0.9, className, ...rest },
  ref,
) {
  const reduced = useReducedMotion();
  const host = React.useRef<HTMLSpanElement | null>(null);
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  const [go, setGo] = React.useState(!startOnView);

  React.useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    if (!startOnView) return () => ro.disconnect();
    if (typeof IntersectionObserver === "undefined") {
      setGo(true);
      return () => ro.disconnect();
    }
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setGo(true), io.disconnect()), { threshold: 0.8 });
    io.observe(el);
    return () => (ro.disconnect(), io.disconnect());
  }, [startOnView]);

  const { w, h } = box;
  const pad = 6;
  /* Paths are in pixels around the words, starting top-left and ending bottom-right, where the pointer rests. */
  const d =
    shape === "underline"
      ? `M${-2} ${h + 3} C ${w * 0.3} ${h + 6}, ${w * 0.65} ${h + 1}, ${w + 3} ${h + 4}`
      : shape === "circle"
        ? `M${w * 0.15} ${-pad + 1} C ${w * 0.6} ${-pad - 4}, ${w + pad * 2} ${-pad}, ${w + pad + 2} ${h / 2} S ${w * 0.7} ${h + pad + 4}, ${w / 2} ${h + pad + 2} S ${-pad - 4} ${h * 0.85}, ${-pad} ${h / 2} S ${w * 0.2} ${-pad - 2}, ${w * 0.55} ${-pad}`
        : `M${-pad} ${-pad / 2} H ${w + pad} V ${h + pad / 2} H ${-pad} Z`;
  const end = shape === "underline" ? { x: w + 3, y: h + 4 } : shape === "circle" ? { x: w * 0.55, y: -pad } : { x: w + pad, y: h + pad / 2 };
  const start = shape === "underline" ? { x: -2, y: h + 3 } : shape === "circle" ? { x: w * 0.15, y: -pad } : { x: -pad, y: -pad / 2 };
  const show = go && w > 0;
  const t = reduced ? { duration: 0 } : { duration, ease: [0.65, 0, 0.35, 1] as const };

  return (
    <span
      ref={(el) => {
        host.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      {...rest}
      className={cn("relative isolate inline-block", className)}
    >
      {shape === "box" && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -inset-x-1.5 -inset-y-[3px] -z-10 rounded-[4px]"
          style={{ background: `color-mix(in oklab, ${color} 12%, transparent)` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: show ? 1 : 0 }}
          transition={reduced ? { duration: 0 } : { delay: duration * 0.6, duration: 0.3 }}
        />
      )}
      {children}
      {w > 0 && (
        <svg aria-hidden className="pointer-events-none absolute top-0 left-0 overflow-visible" width={w} height={h}>
          <motion.path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={shape === "box" ? 1.5 : 2}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={show ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            transition={t}
          />
          {pointer && (
            <motion.g
              initial={{ x: start.x, y: start.y, opacity: 0 }}
              animate={show ? { x: end.x, y: end.y, opacity: 1 } : { x: start.x, y: start.y, opacity: 0 }}
              transition={t}
            >
              <path d="M0 0 L0 13 L3.6 9.6 L6 15 L8.4 14 L6 8.7 L11 8.4 Z" fill={color} stroke="var(--color-background)" strokeWidth="1.2" strokeLinejoin="round" />
            </motion.g>
          )}
        </svg>
      )}
    </span>
  );
});

export { PointerHighlight as Component };
export default PointerHighlight;
