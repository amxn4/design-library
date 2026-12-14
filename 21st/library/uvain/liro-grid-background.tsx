"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* Liro System · GridBackground. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

/* ==========================================================================
   useAmbientMotion — the gate every Creative component runs behind.

     const { active, reduced, coarse } = useAmbientMotion(ref);

   An effect that animates on its own should only spend frames when someone
   can see it. This answers that once, so no component re-derives it:

     active   on screen, tab visible, and motion allowed — run the loop
     reduced  the reader asked for less motion — draw the calm version
     coarse   the main pointer is a finger — no hover, scale the effect down

   The three are separate on purpose. Reduced motion is not "off": the
   component still draws, it just holds still. Coarse is not "mobile": a
   touchscreen laptop with a mouse is fine.
   ========================================================================== */

interface AmbientMotion {
  /** On screen, tab visible, and motion allowed. */
  active: boolean;
  /** prefers-reduced-motion: reduce. */
  reduced: boolean;
  /** The primary pointer is coarse (a finger). */
  coarse: boolean;
}

function useMedia(query: string): boolean {
  const [match, setMatch] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

function useAmbientMotion(ref: React.RefObject<Element | null>): AmbientMotion {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const coarse = useMedia("(pointer: coarse)");
  const [visible, setVisible] = React.useState(true);
  const [inView, setInView] = React.useState(false);

  React.useEffect(() => {
    const on = () => setVisible(document.visibilityState !== "hidden");
    on();
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  return { active: inView && visible && !reduced, reduced, coarse };
}

/* =================================================== grid-background == */

/* ==========================================================================
   Grid & Dot Background

   A quiet pattern behind a section: lines, dots or small crosses, fading
   out toward the edges so the content on top stays the focus.

     <GridBackground pattern="dots" fade="radial" className="rounded-3xl py-24">
       <Hero />
     </GridBackground>

   The decisions inside it:

   - Pure CSS: a repeating gradient and a mask. No canvas, no images, no
     JavaScript per frame, so it costs nothing to leave on a page.
   - The lines take the theme's border colour by default, so they read in
     light and dark without a second setting, and never compete with text.
   - The fade is part of it ("radial", "bottom", "edges"), because a grid
     that runs hard into the edge of a section looks like a mistake.
   - `drift` moves the pattern one cell every few seconds. It stops off
     screen, in a hidden tab, and with reduced motion.
   - The pattern sits behind the children and ignores the pointer, so
     everything inside works as if it were not there.
   ========================================================================== */

export interface GridBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Lines, dots or small crosses. Default "grid". */
  pattern?: "grid" | "dots" | "cross";
  /** One cell, in pixels. Default 32. */
  size?: number;
  /** Where it fades out. Default "radial". */
  fade?: "none" | "radial" | "bottom" | "edges";
  /** Slow movement, one cell every 6 seconds. Default false. */
  drift?: boolean;
  /** The pattern's colour. Default the theme's border colour. */
  color?: string;
  children?: React.ReactNode;
}

const MASK: Record<NonNullable<GridBackgroundProps["fade"]>, string | undefined> = {
  none: undefined,
  radial: "radial-gradient(ellipse 70% 60% at 50% 45%, #000 30%, transparent 100%)",
  bottom: "linear-gradient(to bottom, #000 30%, transparent 100%)",
  edges: "linear-gradient(to right, transparent, #000 15%, #000 85%, transparent), linear-gradient(to bottom, transparent, #000 15%, #000 85%, transparent)",
};

export const GridBackground = React.forwardRef<HTMLDivElement, GridBackgroundProps>(function GridBackground(
  { pattern = "grid", size = 32, fade = "radial", drift = false, color = "var(--color-border)", children, className, style, ...rest },
  ref,
) {
  const host = React.useRef<HTMLDivElement | null>(null);
  const { active } = useAmbientMotion(host);
  const setRef = (el: HTMLDivElement | null) => {
    host.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  const mask = MASK[fade];
  const half = size / 2;
  /* Crosses are a tiled SVG used as a mask over the colour, so any CSS colour (including a theme variable) works. */
  const cross = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><path d='M${half - 4} ${half}h8M${half} ${half - 4}v8' stroke='#000' stroke-width='1'/></svg>`,
  )}")`;
  const layer: React.CSSProperties =
    pattern === "cross"
      ? { backgroundColor: color, maskImage: cross, WebkitMaskImage: cross, maskSize: `${size}px ${size}px`, WebkitMaskSize: `${size}px ${size}px` }
      : {
          backgroundImage:
            pattern === "dots"
              ? `radial-gradient(circle at center, ${color} 1.2px, transparent 1.6px)`
              : `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
          backgroundSize: `${size}px ${size}px`,
        };

  return (
    <div ref={setRef} {...rest} style={style} className={cn("relative isolate overflow-hidden", className)}>
      {/* The outer layer carries the fade; the inner one is a cell larger on every side and slides one cell when drifting. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        style={{
          maskImage: mask,
          WebkitMaskImage: mask,
          maskComposite: fade === "edges" ? "intersect" : undefined,
          WebkitMaskComposite: fade === "edges" ? "source-in" : undefined,
        }}
      >
        <div
          className="absolute"
          style={{
            ...layer,
            inset: -size,
            ["--liro-cell" as string]: `${size}px`,
            animation: drift && active ? "liro-grid-drift 6s linear infinite" : undefined,
          }}
        />
      </div>
      {drift && <style>{"@keyframes liro-grid-drift{from{transform:translate(0,0)}to{transform:translate(var(--liro-cell),var(--liro-cell))}}"}</style>}
      {children}
    </div>
  );
});

export { GridBackground as Component };
export default GridBackground;
