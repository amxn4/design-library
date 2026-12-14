"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "framer-motion";

/* Liro System · SplitFlap. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */


/* ======================================================== split-flap == */

/* ==========================================================================
   Split-flap Board

   The old station departures board: every character a little flap that
   clatters through the alphabet to its new letter, the whole board
   settling a moment at a time.

     <SplitFlap rows={["09:41  LISBON    B12  BOARDING"]} />
     <SplitFlapText text="LAUNCHING 4.0" />

   The decisions inside it:

   - Flaps only turn forward, through every character in between, like the
     real mechanism, so changing "A" to "C" turns twice and "C" to "A"
     goes the long way round. Each column starts a beat after the last, so
     the change sweeps across the board instead of happening at once.
   - Screen readers get the words, once, not a stream of letters: each row
     is labelled with its final text and the flaps are hidden from them.
   - With reduced motion the board simply shows the new text.
   - Pure CSS 3D for the flaps; a timer per cell only while it is turning.
   ========================================================================== */

export interface SplitFlapProps extends React.HTMLAttributes<HTMLDivElement> {
  /** One string per row. */
  rows: string[];
  /** Characters per row; shorter rows are padded with spaces. Default: the longest row. */
  width?: number;
  /** Milliseconds per flap. Default 42. */
  speed?: number;
  /** Delay between columns starting, in ms. Default 22. */
  stagger?: number;
  /** The characters a flap can show, in the order it turns. */
  charset?: string;
  /** Size of one cell in pixels (its height). Default 34. */
  size?: number;
  /** Colours for single cells, by "row:col", for status words. */
  tones?: Record<string, string>;
}

export const DEFAULT_CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-/+'&?!";

let injected = false;
const CSS = `
.sf-cell{position:relative;perspective:220px}
.sf-half{position:absolute;left:0;right:0;height:50%;overflow:hidden;display:flex;justify-content:center;background:var(--sf-bg)}
.sf-half span{display:block;line-height:var(--sf-h);height:var(--sf-h)}
.sf-top{top:0;border-radius:var(--sf-r) var(--sf-r) 0 0;align-items:flex-start}
.sf-bot{bottom:0;border-radius:0 0 var(--sf-r) var(--sf-r);align-items:flex-end}
.sf-flap{transform-origin:bottom;backface-visibility:hidden;z-index:2;animation:sf-down var(--sf-t) ease-in forwards;box-shadow:inset 0 -6px 10px -8px rgba(0,0,0,.6)}
.sf-flap2{transform-origin:top;backface-visibility:hidden;z-index:2;transform:rotateX(90deg);animation:sf-up var(--sf-t) ease-out var(--sf-t) forwards}
@keyframes sf-down{to{transform:rotateX(-90deg)}}
@keyframes sf-up{to{transform:rotateX(0deg)}}
`;

function useCss() {
  React.useInsertionEffect(() => {
    if (injected) return;
    injected = true;
    const s = document.createElement("style");
    s.setAttribute("data-liro", "split-flap");
    s.textContent = CSS;
    document.head.appendChild(s);
  }, []);
}

function Cell({ target, delay, speed, charset, color }: { target: string; delay: number; speed: number; charset: string; color?: string }) {
  const reduced = useReducedMotion();
  const norm = charset.includes(target) ? target : " ";
  /* Start blank, so the board flips into its first text too. */
  const [cur, setCur] = React.useState(" ");
  const [prev, setPrev] = React.useState(" ");
  const [tick, setTick] = React.useState(0);
  const curRef = React.useRef(" ");

  React.useEffect(() => {
    if (reduced) {
      curRef.current = norm;
      setPrev(norm);
      setCur(norm);
      return;
    }
    if (curRef.current === norm) return;
    let t: number;
    const step = () => {
      const i = charset.indexOf(curRef.current);
      const next = charset[(i + 1) % charset.length];
      setPrev(curRef.current);
      curRef.current = next;
      setCur(next);
      setTick((n) => n + 1);
      if (next !== norm) t = window.setTimeout(step, speed);
    };
    t = window.setTimeout(step, delay);
    return () => window.clearTimeout(t);
  }, [norm, reduced, speed, delay, charset]);

  const glyph = (c: string) => <span>{c === " " ? " " : c}</span>;
  const turning = prev !== cur;
  return (
    <span className="sf-cell block" style={{ width: "var(--sf-w)", height: "var(--sf-h)", color }}>
      {/* the new character's top half, revealed as the old flap falls */}
      <span className="sf-half sf-top">{glyph(cur)}</span>
      {/* the old character's bottom half, until the new flap covers it */}
      <span className="sf-half sf-bot">{glyph(turning ? prev : cur)}</span>
      {turning && (
        <React.Fragment key={tick}>
          <span className="sf-half sf-top sf-flap">{glyph(prev)}</span>
          <span className="sf-half sf-bot sf-flap2" onAnimationEnd={() => setPrev(cur)}>
            {glyph(cur)}
          </span>
        </React.Fragment>
      )}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 z-[3] h-px -translate-y-1/2 bg-black/55" />
    </span>
  );
}

export const SplitFlap = React.forwardRef<HTMLDivElement, SplitFlapProps>(function SplitFlap(
  { rows, width, speed = 42, stagger = 22, charset = DEFAULT_CHARSET, size = 34, tones, className, style, ...rest },
  ref,
) {
  useCss();
  const w = width ?? Math.max(1, ...rows.map((r) => r.length));
  const cellW = Math.round(size * 0.68);
  return (
    <div
      ref={ref}
      className={cn("inline-flex flex-col gap-[5px] rounded-[16px] bg-[#0d0d0f] p-3 font-mono font-medium text-[#f4f1e8] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_20px_50px_-24px_rgba(0,0,0,0.7)] [corner-shape:squircle]", className)}
      style={{ ["--sf-w" as string]: `${cellW}px`, ["--sf-h" as string]: `${size}px`, ["--sf-r" as string]: "4px", ["--sf-t" as string]: `${Math.round(speed / 2)}ms`, ["--sf-bg" as string]: "#1c1c1f", fontSize: size * 0.62, ...style }}
      {...rest}
    >
      {rows.map((row, r) => {
        const text = row.toUpperCase().padEnd(w, " ").slice(0, w);
        return (
          <div key={r} role="img" aria-label={row.trim() || "Blank row"} className="flex gap-[3px]">
            {text.split("").map((ch, c) => (
              <Cell key={c} target={ch} delay={c * stagger + r * stagger * 2} speed={speed} charset={charset} color={tones?.[`${r}:${c}`]} />
            ))}
          </div>
        );
      })}
    </div>
  );
});

/** One line of split-flap text, sized to the words. */
export function SplitFlapText({ text, ...rest }: Omit<SplitFlapProps, "rows"> & { text: string }) {
  return <SplitFlap rows={[text]} {...rest} />;
}

export { SplitFlap as Component };
export default SplitFlap;
