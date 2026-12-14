"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* Liro System · GradientText. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */


/* ===================================================== gradient-text == */

/* ==========================================================================
   Gradient Text

   Words filled with a gradient: still, flowing slowly, or swept once when
   they come into view.

     <h1>Contracts signed <GradientText>before the meeting ends</GradientText></h1>
     <GradientText animate="flow" colors={["#0ea5e9", "#10b981", "#0ea5e9"]}>Live</GradientText>

   The decisions inside it:

   - It is still text: selectable, searchable, read by screen readers and
     copied as words. The gradient is a background clipped to the letters,
     not an image or a canvas.
   - The default colours come from the theme (its info and success hues,
     deepened toward its ink), so it matches the brand and holds contrast in
     light and dark without a second set of colours.
   - "flow" moves the gradient slowly across the words, and pauses off
     screen. "sweep-once" passes a highlight across once when it scrolls
     into view, then rests, for a headline that should catch the eye once
     and not keep moving while someone reads.
   - Where the browser cannot clip a background to text, the words fall
     back to the first colour, never to invisible text.
   - Reduced motion: still, in both animated modes.
   ========================================================================== */

export interface GradientTextProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  /** Two or more CSS colours. Default the theme's info and success hues. */
  colors?: string[];
  /** "none", "flow" (keeps moving), or "sweep-once" (one pass when it comes into view). Default "none". */
  animate?: "none" | "flow" | "sweep-once";
  /** Seconds for one pass of the gradient. Default 6 for flow, 1.4 for sweep-once. */
  speed?: number;
  /** The element to render. Default "span". */
  as?: React.ElementType;
}

const DEFAULT = [
  "color-mix(in oklab, #0ea5e9 85%, var(--color-foreground))",
  "color-mix(in oklab, #10b981 80%, var(--color-foreground))",
  "color-mix(in oklab, #0ea5e9 85%, var(--color-foreground))",
];

export const GradientText = React.forwardRef<HTMLElement, GradientTextProps>(function GradientText(
  { children, colors = DEFAULT, animate = "none", speed, as: Tag = "span", className, style, ...rest },
  ref,
) {
  const host = React.useRef<HTMLElement | null>(null);
  const [seen, setSeen] = React.useState(false);
  const [onScreen, setOnScreen] = React.useState(true);

  React.useEffect(() => {
    const el = host.current;
    if (animate === "none" || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => {
      setOnScreen(e.isIntersecting);
      if (e.isIntersecting) setSeen(true);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [animate]);

  const setRef = (el: HTMLElement | null) => {
    host.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
  };

  const list = colors.length > 1 ? colors : [colors[0], colors[0]];
  const flow = animate === "flow";
  const sweep = animate === "sweep-once";
  const s = speed ?? (flow ? 6 : 1.4);

  /* Flow repeats the colours so the loop has no seam; sweep lays a light band over the gradient. */
  const image = flow
    ? `linear-gradient(90deg, ${[...list, ...list.slice(1)].join(", ")})`
    : sweep
      ? `linear-gradient(100deg, transparent 0%, transparent 40%, color-mix(in oklab, var(--color-background) 75%, transparent) 50%, transparent 60%, transparent 100%), linear-gradient(90deg, ${list.join(", ")})`
      : `linear-gradient(90deg, ${list.join(", ")})`;

  return (
    <Tag
      ref={setRef}
      {...rest}
      style={{
        color: list[0],
        backgroundImage: image,
        backgroundSize: flow ? "200% 100%" : sweep ? "250% 100%, 100% 100%" : undefined,
        backgroundPosition: sweep ? (seen ? "-50% 0, 0 0" : "150% 0, 0 0") : undefined,
        transition: sweep ? `background-position ${s}s cubic-bezier(.4,0,.2,1)` : undefined,
        animation: flow ? `liro-gradient-flow ${s}s linear infinite` : undefined,
        animationPlayState: flow && !onScreen ? "paused" : undefined,
        ...style,
      }}
      className={cn(
        "bg-clip-text [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]",
        "motion-reduce:![animation:none] motion-reduce:![transition:none]",
        className,
      )}
    >
      {children}
      {flow && <style>{"@keyframes liro-gradient-flow{from{background-position:0% 0}to{background-position:200% 0}}"}</style>}
    </Tag>
  );
});

export { GradientText as Component };
export default GradientText;
