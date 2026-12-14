"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { animate, useInView, useReducedMotion } from "framer-motion";

/* Liro System · InkBleedHeading. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */


/* ================================================= ink-bleed-heading == */

/* ==========================================================================
   Ink Bleed Heading

   A heading that arrives the way ink does on wet paper: each word starts as
   a soft, ragged bloom and draws itself together into crisp type.

     <InkBleedHeading as="h1">Write once, ship everywhere.</InkBleedHeading>

   The decisions inside it:

     The words stay text. The bleed is an SVG displacement filter laid over
     real type, so the heading is selectable, translatable and read by a
     screen reader as one sentence from the first frame. Nothing is drawn
     into a canvas or split into letters for an assistive reader to spell.

     The filter comes off when the ink settles. A displacement filter left
     on a heading costs a repaint on every scroll; once a word is sharp its
     filter is removed, so a finished heading is just a heading.

     It plays when it is read, not when it loads. It starts the first time
     most of it is on screen, so a heading below the fold is not spent
     before anyone scrolls to it. Reduced motion shows it settled.
   ========================================================================== */

type HeadingTag = "h1" | "h2" | "h3" | "p";

export interface InkBleedHeadingProps extends Omit<React.HTMLAttributes<HTMLHeadingElement>, "children"> {
  /** The heading text. */
  children: string;
  /** The element to render. Default `h2`. */
  as?: HeadingTag;
  /** Seconds for one word to settle. Default 1.1. */
  duration?: number;
  /** Seconds between words. Default 0.09. */
  stagger?: number;
  /** How ragged the bloom starts, 0 to 1. Default 0.45. */
  bleed?: number;
  /** Start when it scrolls into view, or as soon as it mounts. Default `view`. */
  trigger?: "view" | "mount";
}

export const InkBleedHeading = React.forwardRef<HTMLHeadingElement, InkBleedHeadingProps>(function InkBleedHeading(
  { children, as = "h2", duration = 1.1, stagger = 0.09, bleed = 0.45, trigger = "view", className, ...rest },
  forwarded,
) {
  const local = React.useRef<HTMLHeadingElement | null>(null);
  const setRef = React.useCallback(
    (el: HTMLHeadingElement | null) => {
      local.current = el;
      if (typeof forwarded === "function") forwarded(el);
      else if (forwarded) forwarded.current = el;
    },
    [forwarded],
  );
  const reduced = useReducedMotion();
  const seen = useInView(local, { once: true, amount: 0.6 });
  const go = trigger === "mount" || seen;
  const uid = React.useId().replace(/:/g, "");
  const words = React.useMemo(() => children.split(/(\s+)/), [children]);

  const disp = React.useRef<Array<SVGFEDisplacementMapElement | null>>([]);
  const blur = React.useRef<Array<SVGFEGaussianBlurElement | null>>([]);
  const spans = React.useRef<Array<HTMLSpanElement | null>>([]);
  const [settled, setSettled] = React.useState(false);

  React.useEffect(() => {
    if (reduced || !go) return;
    const scale = 20 + bleed * 90;
    const controls = spans.current.map((span, i) => {
      if (!span) return null;
      return animate(0, 1, {
        duration,
        delay: Math.floor(i / 2) * stagger,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (t) => {
          disp.current[i]?.setAttribute("scale", String(scale * (1 - t)));
          blur.current[i]?.setAttribute("stdDeviation", String(6 * (1 - t) ** 1.5));
          span.style.opacity = String(Math.min(1, t * 1.6));
        },
      });
    });
    const total = (duration + (words.length / 2) * stagger) * 1000;
    const done = setTimeout(() => setSettled(true), total + 60);
    return () => {
      controls.forEach((c) => c?.stop());
      clearTimeout(done);
    };
  }, [go, reduced, duration, stagger, bleed, words.length]);

  const Tag = as;
  const still = reduced || settled;

  return (
    <Tag ref={setRef} data-ink-bleed-heading="" className={cn("text-balance", className)} {...rest}>
      {words.map((w, i) =>
        /^\s+$/.test(w) ? (
          w
        ) : (
          <span
            key={i}
            ref={(el) => {
              spans.current[i] = el;
            }}
            className="inline-block"
            style={still ? undefined : { filter: `url(#${uid}-${i})`, opacity: 0 }}
          >
            {w}
          </span>
        ),
      )}
      {!still && (
        <svg aria-hidden width="0" height="0" className="absolute">
          <defs>
            {words.map((w, i) =>
              /^\s+$/.test(w) ? null : (
                <filter key={i} id={`${uid}-${i}`} x="-30%" y="-60%" width="160%" height="220%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed={i + 3} result="n" />
                  <feDisplacementMap
                    ref={(el) => {
                      disp.current[i] = el;
                    }}
                    in="SourceGraphic"
                    in2="n"
                    scale={20 + bleed * 90}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="d"
                  />
                  <feGaussianBlur
                    ref={(el) => {
                      blur.current[i] = el;
                    }}
                    in="d"
                    stdDeviation="6"
                  />
                </filter>
              ),
            )}
          </defs>
        </svg>
      )}
    </Tag>
  );
});

export { InkBleedHeading as Component };
export default InkBleedHeading;
