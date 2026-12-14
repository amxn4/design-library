"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* Liro System · GradientFloor. Composed from the Liro UI source into one file.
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

/* ==================================================== gradient-floor == */

/* ==========================================================================
   Gradient Floor

   A soft colour glow rising from the bottom edge of a section: two blurred
   layers that drift and breathe at different speeds, so the light keeps
   moving without ever looking like a loop. Put a heading, a product shot or
   a chat input on top.

     <GradientFloor className="rounded-3xl">
       <Hero />
     </GradientFloor>

   The decision inside it: it stops when nobody sees it. The drift pauses
   when the floor scrolls out of view or the tab is hidden, and holds still
   under reduced motion, so a decorative glow never costs battery. The
   colours read from theme variables, so it fits dark mode without a second
   set, and in dark it adds light instead of laying down tint.

   CSS only: no canvas, no JavaScript per frame.
   ========================================================================== */

export interface GradientFloorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Three CSS colours, left to right. Default the theme's info blue, a violet and a teal mixed from it. */
  colors?: string[];
  /** How high the glow reaches, 0 to 1 of the box. Default 0.55. */
  height?: number;
  /** How strong the light is, 0 to 1. Default 0.7. */
  intensity?: number;
  /** Seconds for one slow drift. Default 14. */
  speed?: number;
  children?: React.ReactNode;
}

const DEFAULT = [
  "#0ea5e9",
  "color-mix(in oklab, #0ea5e9 50%, var(--color-destructive))",
  "color-mix(in oklab, #0ea5e9 40%, #10b981)",
];

const loop = (name: string, s: number): React.CSSProperties => ({
  animationName: name,
  animationDuration: `${s}s`,
  animationTimingFunction: "ease-in-out",
  animationIterationCount: "infinite",
  animationDirection: "alternate",
});

const mix = (c: string, pct: number) => `color-mix(in oklab, ${c} ${Math.round(pct)}%, transparent)`;

export const GradientFloor = React.forwardRef<HTMLDivElement, GradientFloorProps>(function GradientFloor(
  { colors = DEFAULT, height = 0.55, intensity = 0.7, speed = 14, children, className, style, ...rest },
  ref,
) {
  const host = React.useRef<HTMLDivElement | null>(null);
  const { active, reduced } = useAmbientMotion(host);
  const setRef = (el: HTMLDivElement | null) => {
    host.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };
  const c = (colors.length ? colors : DEFAULT).slice(0, 3);
  while (c.length < 3) c.push(DEFAULT[c.length]);
  const h = Math.max(0.15, Math.min(1, height));
  const a = Math.max(0, Math.min(1, intensity));
  const play = active ? "running" : "paused";

  /* The back layer: a wide bed of all three colours. The front layer: two brighter pools that drift across it. */
  const back = [
    `radial-gradient(60% 90% at 18% 100%, ${mix(c[0], 85)}, transparent 70%)`,
    `radial-gradient(55% 80% at 52% 100%, ${mix(c[1], 75)}, transparent 70%)`,
    `radial-gradient(60% 90% at 86% 100%, ${mix(c[2], 80)}, transparent 70%)`,
  ].join(", ");
  const front = [
    `radial-gradient(40% 70% at 34% 100%, ${mix(c[1], 90)}, transparent 70%)`,
    `radial-gradient(38% 65% at 70% 100%, ${mix(c[0], 85)}, transparent 70%)`,
  ].join(", ");

  return (
    <div ref={setRef} {...rest} style={style} className={cn("relative isolate overflow-hidden", className)}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 [opacity:var(--liro-floor-a)] dark:[opacity:var(--liro-floor-a-dark)]"
        style={{
          height: `${h * 100}%`,
          ["--liro-floor-a" as string]: a,
          ["--liro-floor-a-dark" as string]: Math.min(1, a * 1.25),
          maskImage: "linear-gradient(to top, #000 35%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to top, #000 35%, transparent 100%)",
        }}
      >
        <span
          className="absolute inset-x-[-20%] -bottom-[20%] top-0 block blur-[48px] saturate-[1.4] dark:mix-blend-screen"
          style={{ backgroundImage: back, ...(reduced ? {} : loop("liro-floor-back", speed)), animationPlayState: play }}
        />
        <span
          className="absolute inset-x-[-15%] -bottom-[25%] top-[15%] block blur-[36px] saturate-[1.5] dark:mix-blend-screen"
          style={{ backgroundImage: front, ...(reduced ? {} : loop("liro-floor-front", speed * 0.73)), animationPlayState: play }}
        />
        {/* A bright line where the light meets the edge */}
        <span
          className="absolute inset-x-[10%] bottom-0 block h-px blur-[1px]"
          style={{ backgroundImage: `linear-gradient(90deg, transparent, ${mix(c[0], 80)}, ${mix(c[1], 80)}, ${mix(c[2], 80)}, transparent)` }}
        />
      </div>
      <style>
        {"@keyframes liro-floor-back{from{transform:translateX(-4%) scale(1,1)}to{transform:translateX(4%) scale(1.08,1.15)}}" +
          "@keyframes liro-floor-front{0%{transform:translate(-10%,4%) scale(1)}50%{transform:translate(6%,-2%) scale(1.12,1.2)}100%{transform:translate(12%,3%) scale(.94,1.05)}}"}
      </style>
      {children}
    </div>
  );
});

export { GradientFloor as Component };
export default GradientFloor;
